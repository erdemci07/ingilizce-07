import { optionIds, validateCatalog, type Question, type OptionId } from './model';
export const PACK_KEY='english-private-pack-v1';
export const ATTEMPT_KEY='english-question-attempts-v1';
export const MAX_PACK_BYTES=2_000_000;
export type Pack={version:1;title:string;answerKey:Record<string,OptionId>;questions:Question[]};
export type Attempts=Record<string,OptionId>;
const obj=(x:unknown):x is Record<string,unknown>=>typeof x==='object'&&x!==null&&!Array.isArray(x);
export function parsePack(raw:string):Pack {
  if(raw.length>MAX_PACK_BYTES)throw Error('Paket çok büyük.');
  let x:unknown;
  try{x=JSON.parse(raw);}catch{throw Error('Geçerli bir JSON çalışma paketi seç.');}
  if(!obj(x)||x.version!==1||typeof x.title!=='string'||!x.title.trim()||!Array.isArray(x.questions)||!obj(x.answerKey))throw Error('Paket biçimi geçersiz.');
  if(x.questions.length>472||validateCatalog(x.questions,'private').length)throw Error('Soru verileri eksik, yinelenmiş veya geçersiz.');
  const qs=x.questions as Question[], key=x.answerKey;
  if(qs.some(q=>q.source.kind!=='archive'||q.id!==q.source.sessionId+'-'+String(q.source.number).padStart(2,'0')||!Object.hasOwn(key,q.id)||key[q.id]!==q.answer)||Object.keys(key).length!==qs.length)throw Error('Kaynak veya cevap anahtarı uyuşmuyor.');
  return {version:1,title:x.title,questions:qs,answerKey:key as Record<string,OptionId>};
}
export function mergePack(previous:Pack|null,next:Pack):Pack {
  const byId=new Map((previous?.questions??[]).map(q=>[q.id,q]));
  for(const q of next.questions){
    const existing=byId.get(q.id);
    if(existing&&JSON.stringify(existing)!==JSON.stringify(q))throw Error('Aynı kimlikte farklı soru var. Önce mevcut paketi kaldır.');
    byId.set(q.id,q);
  }
  const qs=[...byId.values()];
  return parsePack(JSON.stringify({version:1,title:'Çıkmış soru çalışma paketleri',questions:qs,answerKey:Object.fromEntries(qs.map(q=>[q.id,q.answer]))}));
}
export function readAttempts(raw:string|null):Attempts {
  try{const x:unknown=JSON.parse(raw??'{}');if(!obj(x))return {};return Object.fromEntries(Object.entries(x).filter(([id,v])=>/^[a-z0-9][a-z0-9-]*$/.test(id)&&optionIds.includes(v as OptionId))) as Attempts;}catch{return {};}
}
export function tally(qs:readonly Question[],attempts:Attempts){
  const answered=qs.filter(q=>Object.hasOwn(attempts,q.id));
  return {total:qs.length,answered:answered.length,correct:answered.filter(q=>attempts[q.id]===q.answer).length};
}
