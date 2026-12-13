import {API} from './cloudStudy'
import {archive,saveArchive} from './vault'
import {mergePack,parsePack} from './content/study'
const CHECK='english-public-catalog-check-v1'
let running:Promise<void>|undefined
let lastAttempt=0
async function download(){
 const local=archive()
 let meta:{revision:number;at:number}|null=null
 try{meta=JSON.parse(localStorage.getItem(CHECK)??'null')}catch{/* local archive still works */}
 if(local?.questions.length===472&&meta&&Date.now()-meta.at<3600000)return
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),15000)
 try{
 const url=API+'?catalog=1'
 const fetchData=async(suffix='')=>{
 const response=await fetch(url+suffix,{credentials:'omit',signal:controller.signal})
 if(!response.ok)throw Error('Arşiv henüz hazır değil.')
 return response.json()
 }
 if(local?.questions.length===472&&meta){
 const data=await fetchData('&meta=1')
 if(data.count===472&&data.revision===meta.revision){
 localStorage.setItem(CHECK,JSON.stringify({revision:meta.revision,at:Date.now()}))
 return
 }
 }
 const data=await fetchData()
 if(data.count!==472||!Number.isSafeInteger(data.revision)||data.revision<0)throw Error('Arşiv doğrulanamadı.')
 const pack=parsePack(JSON.stringify(data.pack))
 if(pack.questions.length!==472)throw Error('Arşiv eksik.')
 await saveArchive(mergePack(archive(),pack))
 localStorage.setItem(CHECK,JSON.stringify({revision:data.revision,at:Date.now()}))
 }finally{clearTimeout(timer)}
}
export function refreshPublicCatalog(){
 if(running)return running
 if(!navigator.onLine||Date.now()-lastAttempt<15000)return Promise.resolve()
 lastAttempt=Date.now()
 const run=()=>download()
 running=(navigator.locks?navigator.locks.request('english-study-sync',run):run()).finally(()=>{running=undefined})
 return running
}
