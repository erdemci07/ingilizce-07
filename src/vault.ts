import {PACK_KEY,parsePack,mergePack,type Pack} from './content/study'
import {dateKey} from './progress'
export type Entry=[string,string,string,string,string]
let db:IDBDatabase
let pack:Pack|null=null
let log:Entry[]=[]
const pending=new Set<string>()
const changed=()=>window.dispatchEvent(new Event('coach-data'))
const channel=typeof window!=='undefined'&&window.BroadcastChannel?new BroadcastChannel('coach-v2'):null
export const archive=()=>pack
export const historyLog=()=>log
export const today=()=>dateKey(new Date())
function request<T>(r:IDBRequest<T>){return new Promise<T>((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
function write(items:[string,unknown][]){
 const tx=db.transaction('data','readwrite')
 return new Promise<void>((ok,no)=>{
 tx.oncomplete=()=>ok()
 tx.onabort=()=>no(tx.error)
 for(const [k,v] of items)tx.objectStore('data').put(v,k)
 })
}
function read(k:string){return request(db.transaction('data').objectStore('data').get(k))}
export async function saveArchive(next:Pack|null){
 const raw=next?JSON.stringify(next):null
 await write([['pack',raw]])
 if(await read('pack')!==raw)throw Error('Yerel arşiv doğrulanamadı.')
 pack=next
 changed()
 channel?.postMessage('pack')
}
export async function openVault(){
 const r=indexedDB.open('english-study-v2',1)
 r.onupgradeneeded=()=>r.result.createObjectStore('data')
 db=await request(r)
 const raw=await read('pack')
 pack=raw?parsePack(raw):null
 const old=localStorage.getItem(PACK_KEY)
 if(old){
 const merged=mergePack(pack,parsePack(old))
 await saveArchive(merged)
 if(localStorage.getItem(PACK_KEY)===old)localStorage.removeItem(PACK_KEY)
 }
 const rows=await request(db.transaction('data').objectStore('data').getAll(IDBKeyRange.bound('e:','e;')))
 log=rows.map(row=>{if(row.pending)pending.add(row.entry[0]);return row.entry})
 if(channel)channel.onmessage=async({data})=>{
 if(data==='pack'){const raw=await read('pack');pack=raw?parsePack(raw):null}
 else if(Array.isArray(data)){
 const ids=new Set(log.map(e=>e[0]))
 for(const id of data){
 const row=await read('e:'+id)
 if(!row)continue
 if(!ids.has(id))log=[...log,row.entry]
 if(row.pending)pending.add(id);else pending.delete(id)
 }
 log=[...log].sort(order)
 }
 changed()
 }
}
const order=(a:Entry,b:Entry)=>a[0].localeCompare(b[0])
let saving=Promise.resolve()
export function record(kind:string,target:string,value='1'){
 const e:Entry=[Date.now()+'-'+crypto.randomUUID(),today(),kind,target,value]
 log=[...log,e]
 changed()
 saving=saving.then(async()=>{
 await write([['e:'+e[0],{entry:e,pending:true}]])
 pending.add(e[0])
 channel?.postMessage([e[0]])
 window.dispatchEvent(new Event('english-study-local-change'))
 }).catch(()=>{window.dispatchEvent(new Event('coach-error'))})
}
export async function outbox(){
 await saving
 return {cursor:Number(await read('cursor')??0),events:log.filter(e=>pending.has(e[0])).slice(0,200)}
}
export async function accept(sent:Entry[],result:{events?:Entry[],cursor?:number,more?:boolean}){
 if(!Array.isArray(result.events)||!Number.isSafeInteger(result.cursor))return false
 const rows=[...result.events,...(result.more?[]:sent)]
 if(rows.length){
 const map=new Map(log.map(e=>[e[0],e]))
 const updates:[string,unknown][]=[]
 for(const e of rows){
 if(!Array.isArray(e)||e.length!==5||!e.every(x=>typeof x==='string'))throw Error('Geçmiş okunamadı.')
 updates.push(['e:'+e[0],{entry:e,pending:false}])
 }
 await write([...updates,['cursor',result.cursor]])
 for(const e of rows){pending.delete(e[0]);map.set(e[0],e)}
 // Include local writes that completed during the transaction.
 for(const e of log)map.set(e[0],e)
 log=[...map.values()].sort(order)
 channel?.postMessage(rows.map(e=>e[0]))
 changed()
 }
 return !!result.more||result.events.length>0||pending.size>0
}
