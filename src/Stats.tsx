import {CLOUD_META} from './cloudStudy'
import {STORAGE_KEY} from './progress'
import type {Plan} from './coach'
import type {Question} from './content/model'
import type {Attempts} from './content/study'
import {strategies} from './course'
import {historyLog} from './vault'
function legacy(){
 try{
 const days:Record<string,string[]>=JSON.parse(localStorage.getItem(CLOUD_META)??'{}').days??{}
 const prev=JSON.parse(localStorage.getItem(STORAGE_KEY)??'{}')
 if(prev.date&&Array.isArray(prev.done))days[prev.date]=prev.done
 return Object.entries(days).filter(([,tasks])=>Array.isArray(tasks)&&tasks.length).sort().reverse()
 }catch{return []}
}
export default function Stats({p,qs,attempts,open}:{p:Plan,qs:readonly Question[],attempts:Attempts,open:(id:string)=>void}){
 const old=legacy()
 const solved=qs.filter(q=>attempts[q.id]),ok=solved.length-p.weak.length
 const ratio=(n:number)=>solved.length?Math.round(100*n/solved.length)+'%':'—'
 const metrics=[['Çözülen',solved.length],['Doğru',ok+' · '+ratio(ok)],['Yanlış',p.weak.length+' · '+ratio(p.weak.length)],['Öğrenilen kart',[...p.states.values()].filter(x=>x.streak>=2).length],['Bekleyen tekrar',p.due.length],['Tamamlanan ders',p.lessons.size+'/20'],['Okunan metin',p.reads.size],['Bugün etkin süre',Math.floor(p.week[6].seconds/60)+' dk'],['Program',p.number+'/84']]
 function summary(byType:boolean){
 const map=new Map<string,number[]>()
 for(const q of solved)for(const label of byType?[strategies[q.type][0]]:q.topics){
 const counts=map.get(label)??[0,0]
 counts[1]++
 if(attempts[q.id]===q.answer)counts[0]++
 map.set(label,counts)
 }
 return Array.from(map).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]).map(([label,[n,total]])=><p key={label}>{label} · {n}/{total} doğru · %{Math.round(n*100/total)}</p>)
 }
 const retry=qs.filter(q=>p.flags.has(q.id)||p.weak.includes(q))
 return <><div className="numbers">{metrics.map(([title,x])=><div key={title}><small>{title}</small><strong>{x}</strong></div>)}</div>
 <small>Her sorunun son yanıtı sayılır. Üst üste iki başarılı hatırlama, kartı öğrenilenlere taşır.</small>
  {!!old.length&&<details><summary>Önceki planın kayıtları</summary>{old.map(([date,tasks])=><p key={date}>{date} · {tasks.length}/5 görev</p>)}</details>}
 <h2>Yanlış ve tahmin defteri</h2><div className="rows">{retry.map(q=><button key={q.id} onClick={()=>open(q.id)}>{q.id.replace('yokdil-fen-','')} · {strategies[q.type][0]}<small>{p.flags.get(q.id)??'Tekrar çöz'}</small></button>)}</div>
 {!retry.length&&<p>Yanlışların ve işaretlediğin tahminler burada görünecek.</p>}
 <h2>Son yedi gün</h2><section className="panel">{p.week.map(w=><div key={w.date} className="week"><span>{w.date.slice(5).split('-').reverse().join('.')}</span><progress value={w.seconds} max={Math.max(p.duration*60,w.seconds)}/><small>{Math.floor(w.seconds/60)} dk · {w.correct}/{w.answers} doğru</small></div>)}<small>Etkin kullanım ve tüm denemeler. Önceki tarihsiz yanıtlara süre atanmaz.</small></section>
 <details><summary>Zayıf konulardan güçlüye</summary>{summary(false)}</details><details><summary>Soru türlerine göre başarı</summary>{summary(true)}</details>
 <details><summary>Okuma geçmişin</summary>{historyLog().filter(e=>e[2]==='read').map(e=><p key={e[0]}>{e[1]} · {e[3]}</p>)}</details></>
}
