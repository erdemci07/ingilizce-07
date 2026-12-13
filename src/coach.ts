import {advance,schedule,type Card} from './cards'
import type {Entry} from './vault'
import type {Question} from './content/model'
import type {Attempts} from './content/study'

export const phases=['İngilizce temelleri','Kelime ve temel dil bilgisi','Çeviri ve cümle analizi','YÖKDİL soru türleri','İleri soru çözümü','Tekrar ve eksikler']
export const units=['words','review','grammar','questions','reading']
export function plan(log:Entry[],day:string,cards:Card[],qs:readonly Question[],attempts:Attempts){
 const latest=(kind:string,fallback:number)=>Number(log.filter(e=>e[2]===kind).at(-1)?.[4]??fallback)
 const duration=latest('duration',60),goal=latest('goal',10),hour=latest('hour',19)
 const states=schedule(log)
 const saved=new Set<string>(),lessons=new Set<string>(),reads=new Set<string>(),flags=new Map<string,string>()
 const attended=new Set<string>(),daily=log.filter(e=>e[1]===day)
 for(const [,d,k,id,v] of log){
 if(k==='save'){if(v==='1')saved.add(id);else saved.delete(id)}
 if(k==='lesson')lessons.add(id)
 if(k==='read')reads.add(id)
 if(k==='reason')flags.set(id,v)
 if(k==='answer'&&v==='1')flags.delete(id)
 if(d<day&&['rate','answer','read','lesson','strategy'].includes(k))attended.add(d)
 }
 const number=Math.min(84,attended.size+1),phase=Math.floor((number-1)/14)
 const fresh=cards.filter(c=>!states.has(c.id)).sort((a,b)=>Number(saved.has(b.id))-Number(saved.has(a.id)))
 const due=cards.filter(c=>(states.get(c.id)?.due??'9999')<=day).sort((a,b)=>states.get(a.id)!.due.localeCompare(states.get(b.id)!.due))
 const studied=[...states.values()]
 const left=Math.min(fresh.length,Math.max(0,goal-studied.filter(s=>s.first===day).length))
 const reviews=studied.filter(s=>s.last===day&&s.first<day).length
 const forgotten=log.filter(e=>e[2]==='rate').slice(-20).filter(e=>e[4]==='0').length
 const reviewLeft=Math.min(due.length,Math.max(0,Math.ceil(duration/3)-reviews))
 const weak=qs.filter(q=>attempts[q.id]&&attempts[q.id]!==q.answer)
 const linkWeak=weak.some(q=>q.topics.some(t=>/bağlaç|zıtlık|neden.sonuç/i.test(t)))
 const weights=[10,10,15,15,10]
 if(forgotten>=4||due.length>20){weights[0]-=5;weights[1]+=5}
 if(linkWeak){weights[3]-=5;weights[2]+=5}
 const times=weights.map(w=>Math.floor(w*duration/60))
 times[3]+=duration-times.reduce((a,b)=>a+b,0)
 const count=new Set(daily.filter(e=>e[2]==='answer').map(e=>e[3])).size
 const target=Math.max(1,Math.round(times[3]/(phase>=4?3:5)))
 const done=units.filter((_,i)=>[!left,!reviewLeft,daily.some(e=>e[2]==='lesson'),count>=target,daily.some(e=>e[2]==='read')][i])
 const priority=(q:Question)=>Number(flags.has(q.id))*32+(attempts[q.id]?attempts[q.id]===q.answer?-20:9:0)+Number(phase<=1?['grammar','vocabulary'].includes(q.type):phase===2?q.type.startsWith('translation'):phase===3||phase===4?q.type==='reading':false)*4+Number(phase<2&&q.difficulty==='foundation')*3
 const next=qs.filter(q=>!daily.some(e=>e[2]==='answer'&&e[3]===q.id)).sort((a,b)=>priority(b)-priority(a))[0]
 const week=Array.from({length:7},(_,i)=>advance(day,i-6)).map(date=>{
 const rows=log.filter(e=>e[1]===date)
 return {date,seconds:rows.filter(e=>e[2]==='minutes').reduce((n,e)=>n+Number(e[4]),0),answers:rows.filter(e=>e[2]==='answer').length,correct:rows.filter(e=>e[2]==='answer'&&e[4]==='1').length}
 })
 return {week,number,phase,left,reviewLeft,fresh,due,goal,hour,duration,states,saved,lessons,reads,flags,weak,linkWeak,times,count,target,done,next,summary:{day,hour,left,due:reviewLeft,done,weak:linkWeak}}
}
export type Plan=ReturnType<typeof plan>
