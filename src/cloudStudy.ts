import {archive,saveArchive,outbox,accept,type Entry} from './vault'
import {storedSecret} from './push'
import { ATTEMPT_KEY, mergePack, parsePack, readAttempts, type Attempts, type Pack } from './content/study';
import { dateKey, readProgress, STORAGE_KEY, type Progress } from './progress';
export const CLOUD_KEY='english-study-access-v1';
export const CLOUD_META='english-study-cloud-meta-v1';
export const CLOUD_DIRTY='english-study-pack-dirty-v1';
export const CLOUD_EVENT='english-study-local-change';
export const CLOUD_UPDATED='english-study-cloud-updated';
export const API='https://us-central1-zumrenet-657e1.cloudfunctions.net/ingilizceStudyApi';
export const validKey=(s:string)=>/^(?:[a-f0-9]{64}){1,2}$/.test(s);
type Days=Record<string,string[]>;
type Meta={revision:number;attempts:Attempts;days:Days};
type Response=Meta & {events?:Entry[];cursor?:number;more?:boolean;pack?:Pack|null};
const obj=(v:unknown):v is Record<string,unknown>=>typeof v==='object'&&v!==null&&!Array.isArray(v);
export function storedKey(){try{const key=localStorage.getItem(CLOUD_KEY)??'';return validKey(key)?key:'';}catch{return '';}}
export function changedAnswers(base:Attempts,current:Attempts):Attempts {
 return Object.fromEntries(Object.entries(current).filter(([id,a])=>base[id]!==a));
}
export function changedDays(base:Days,current:Days):Days {
 return Object.fromEntries(Object.entries(current).filter(([d,done])=>JSON.stringify([...done].sort())!==JSON.stringify([...(base[d]??[])].sort())||!Object.hasOwn(base,d)));
}
export function localChanged(pack=false){
 if(pack)localStorage.setItem(CLOUD_DIRTY,'1');
 window.dispatchEvent(new Event(CLOUD_EVENT));
}
function readMeta():Meta|null{
 try{
 const x:unknown=JSON.parse(localStorage.getItem(CLOUD_META)??'null');
 if(!obj(x)||typeof x.revision!=='number'||!Number.isInteger(x.revision)||x.revision<0||!obj(x.days))return null;
 return {revision:x.revision,attempts:readAttempts(JSON.stringify(x.attempts)),days:x.days as Days};
 }catch{return null;}
}
function snapshot(day:string){
 const pack=archive(),raw=pack;
 const attempts=readAttempts(localStorage.getItem(ATTEMPT_KEY));
 const progress=readProgress(localStorage.getItem(STORAGE_KEY),day);
 return {raw,pack,attempts,days:{[day]:progress.done} as Days};
}
export function buildRequest(meta:Meta|null,local:{pack:Pack|null;attempts:Attempts;days:Days},dirty:boolean){
 const seedDays=Object.fromEntries(Object.entries(local.days).filter(([d])=>!meta||!Object.hasOwn(meta.days,d)));
 const days=meta?changedDays(meta.days,Object.fromEntries(Object.entries(local.days).filter(([d])=>Object.hasOwn(meta.days,d)))):{};
 return {revision:local.pack?(meta?.revision??-1):-1,seedAttempts:meta?{}:local.attempts,
 changes:meta?changedAnswers(meta.attempts,local.attempts):{},seedDays,days,
 ...((dirty||!meta)&&local.pack?{pack:local.pack}:{})};
}
function parseResponse(x:unknown):Response{
 if(!obj(x)||typeof x.revision!=='number'||!Number.isInteger(x.revision)||x.revision<0||!obj(x.attempts)||!obj(x.days))throw Error('Sunucu yanıtı geçersiz.');
 const attempts=readAttempts(JSON.stringify(x.attempts));
 if(Object.keys(attempts).length!==Object.keys(x.attempts).length)throw Error('Sunucu cevap kayıtları geçersiz.');
 const days:Days={};
 for(const [day,done] of Object.entries(x.days)){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Array.isArray(done))throw Error('Sunucu günlük kayıtları geçersiz.');
 const p=readProgress(JSON.stringify({date:day,done}),day);
 if(p.done.length!==done.length)throw Error('Sunucu günlük kayıtları geçersiz.');
 days[day]=p.done;
 }
 if(Array.isArray(x.delta)&&x.delta.length){
 const pack=archive()
 if(!pack)throw Error('Arşiv eksik.')
 const questions=x.delta
 x.pack=mergePack(pack,parsePack(JSON.stringify({version:1,title:'Güncelleme',questions,answerKey:Object.fromEntries(questions.map(q=>[q.id,q.answer]))})))
 }
 return {events:x.events as Entry[],cursor:x.cursor as number,more:x.more===true,revision:x.revision,attempts,days,...(Object.hasOwn(x,'pack')?{pack:x.pack===null?null:parsePack(JSON.stringify(x.pack))}:{})};
}
export let summaryProvider:(()=>unknown)|undefined;
export function provideSummary(fn:()=>unknown){summaryProvider=fn}
async function performSync(key:string){
 if(!validKey(key))throw Error('64 karakterli erişim anahtarını gir.');
 const day=dateKey(new Date());
 const meta=readMeta(), before=snapshot(day);
 const batch=await outbox()
 const request={...buildRequest(meta,before,localStorage.getItem(CLOUD_DIRTY)==='1'),...batch,partial:true,push:storedSecret(),summary:summaryProvider?.()};
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),45_000);
 let result:Response;
 try{
 const response=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},body:JSON.stringify(request),cache:'no-store',signal:controller.signal});
 const data:unknown=await response.json().catch(()=>null);
 if(!response.ok)throw Error(obj(data)&&typeof data.error==='string'?data.error:'Bulut bağlantısı kurulamadı.');
 result=parseResponse(data);
 }finally{clearTimeout(timer);}
 const current=snapshot(day);
 // Preserve edits made while the network request was in flight.
 const pendingAnswers=changedAnswers(before.attempts,current.attempts);
 const pendingDays=changedDays(before.days,current.days);
 const packChanged=current.raw!==before.raw;
 let pack=result.pack===undefined?current.pack:result.pack;
 if(packChanged&&current.pack)pack=mergePack(pack,current.pack);
 const attempts={...result.attempts,...pendingAnswers};
 const daily:Progress={date:day,done:pendingDays[day]??result.days[day]??current.days[day]??[]};
 // Never report synced until local persistence and the server response have succeeded.
 if(pack&&pack!==current.pack)await saveArchive(current.pack?mergePack(current.pack,pack):pack);
 const more=await accept(batch.events,result);
 localStorage.setItem(ATTEMPT_KEY,JSON.stringify(attempts));
 // Avoid writing yesterday over a new day's progress if midnight passed.
 if(dateKey(new Date())===day)localStorage.setItem(STORAGE_KEY,JSON.stringify(daily));
 localStorage.setItem(CLOUD_META,JSON.stringify({revision:result.revision,attempts:result.attempts,days:result.days}));
 if(!packChanged)localStorage.removeItem(CLOUD_DIRTY);
 localStorage.setItem(CLOUD_KEY,key);
 window.dispatchEvent(new Event(CLOUD_UPDATED));
 return {count:pack?.questions.length??0,pending:more||packChanged||Object.keys(pendingAnswers).length>0||Object.keys(pendingDays).length>0};
}
export async function syncStudy(key:string){
 if(navigator.locks)return navigator.locks.request('english-study-sync',()=>performSync(key));
 return performSync(key);
}

export async function ticket(code?:string){
 const r=await fetch(API,{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json',...(code?{}:{Authorization:'Bearer '+storedKey()})},body:JSON.stringify(code?{op:'redeem',code}:{op:'invite'})})
 const data=await r.json()
 if(!r.ok)throw Error(data.error||'Davet işlemi başarısız.')
 if(code){
 if(!validKey(data.credential)||data.credential.length!==128)throw Error('Cihaz yetkisi geçersiz.')
 localStorage.setItem(CLOUD_KEY,data.credential)
 }else if(!/^[a-f0-9]{64}$/.test(data.code))throw Error('Davet oluşturulamadı.')
 return data.code as string
}
