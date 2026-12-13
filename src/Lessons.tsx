import {useState} from 'react'
import {lessons,matches,strategies} from './course'
import {note,readings,sentences} from './reading'
import {record} from './vault'
import {Listen,Save} from './Words'
import {clean,type Card} from './cards'
import type {Plan} from './coach'
import type {Question} from './content/model'
function Reader({q,cards,open}:{q:Question,cards:Card[],open:(id:string)=>void}){
 const groups=sentences(q),[i,move]=useState(0),[pick,set]=useState(''),[tr,toggle]=useState(false)
 const group=groups[i]??[],text=group.map(x=>x.en).join(' ')
 const [subject,verb,idea,detail]=note(q)??[]
 const word=cards.find(c=>c.id===pick)
 const connect=text.match(/\b(although|but|while|because|if|since|when|so that|whereas|however|therefore|and|or|yet)\b/gi)
 const links:Record<string,string>={although:'olmasına karşın',but:'ama',while:'iken / oysa',because:'çünkü',if:'eğer',since:'-den beri / çünkü',when:'-dığında','so that':'-mesi için',whereas:'oysa',however:'ancak',therefore:'bu nedenle',and:'ve',or:'veya',yet:'yine de'}
 return <section className="panel"><div className="bar"><strong>Cümle {i+1} / {groups.length}</strong><Listen text={text}/></div>
 <p className="pass"> {group.map((s,j)=><span key={j}>{s.en.split(/\s+/).map((w,k)=><button key={k} onClick={()=>set(clean(w))}>{w}</button>)}{tr&&<small>{s.tr} </small>}</span>)}</p>
 {pick&&<div className="tip"><div><b>{pick}</b> · {word?.meaningTr??group.find(s=>clean(s.en).split(' ').includes(pick))?.tr} {!word&&'(birlikte kullanıldığı grubun anlamı)'}<br/><Listen text={pick}/>{word?<Save word={pick}/>:group.filter(s=>clean(s.en).split(' ').includes(pick)).slice(0,1).map(s=><Save key={s.en} word={s.en}/>)}</div></div>}
 <button className="chip" onClick={()=>toggle(!tr)}>{tr?'Türkçeyi gizle':'Anlam parçalarını göster'}</button>
 <p>{i===0&&subject?'Özne · '+subject+' / Yüklem · '+verb:'Eylemi bul. Kim veya ne bu işi yapıyor? Zamir varsa önceki cümlede yerine koyabileceğin adı ara.'}</p>
 {connect&&<p>{connect.map(c=>c+' → '+links[c.toLowerCase()]).join(' · ')}</p>}
 <details><summary>Ana fikir ve destekleyici ayrıntı</summary><p>{idea??q.explanationTr}</p><p>{detail??q.strategyTr}</p></details>
 <details><summary>Doğal Türkçe çeviri</summary><p>{q.translationTr}</p></details>
 <div className="bar"><button className="chip" disabled={!i} onClick={()=>{move(i-1);set('')}}>Önceki</button>
 {i<groups.length-1?<button className="chip" onClick={()=>{move(i+1);set('');toggle(false)}}>Sonraki cümle</button>:<button className="chip" onClick={()=>{record('read',q.id);open(q.id)}}>Okumayı bitir ve soruya geç</button>}</div></section>
}
export default function Lessons({qs,p,open,initial,cards}:{qs:readonly Question[],p:Plan,open:(id:string)=>void,initial:string,cards:Card[]}){
 const [tab,select]=useState(initial||'Dil bilgisi'),[active,set]=useState(-1)
 const texts=readings(qs),types=Object.keys(strategies)
 const next=lessons.findIndex((_,i)=>!p.lessons.has(String(i)))
 const i=active>=0?active:tab==='Okuma'?Math.max(0,texts.findIndex(q=>!p.reads.has(q.id))):tab==='Strateji'?0:p.linkWeak?12:next>=0?next:(p.number-1)%lessons.length
 const [title,guide,example,tr]=lessons[i%lessons.length]
 const type=types[i],strategy=strategies[type],q=texts[i]
 const questions=tab==='Strateji'?qs.filter(x=>x.type===type):tab==='Dil bilgisi'?matches(i,qs):[]
 const labels=tab==='Dil bilgisi'?lessons.map(x=>x[0]):tab==='Strateji'?Object.values(strategies).map(a=>a[0]):texts.map((x,n)=>(p.reads.has(x.id)?'✓ ':'')+(note(x)?.[0]??'Metin '+(n+1)))
 return <><div className="bar">{['Dil bilgisi','Okuma','Strateji'].map(t=><button className="chip" aria-pressed={t===tab} key={t} onClick={()=>{select(t);set(-1)}}>{t}</button>)}</div>
 {labels.length?<select className="search" aria-label="Ders seç" value={i} onChange={e=>set(+e.target.value)}>{labels.map((x,j)=><option value={j} key={j}>{tab==='Dil bilgisi'&&p.lessons.has(String(j))?'✓ ':''}{j+1}. {x}</option>)}</select>:<p className="panel">Okuma metinleri için Sorular bölümünden özel arşivini ekle.</p>}
 {tab==='Okuma'?q&&<Reader key={q.id} q={q} open={open} cards={cards}/>:<section className="panel lesson">{tab==='Dil bilgisi'?<><h2>{title}</h2><p>{guide}</p>
 <p className="example">{example.split('|').map(x=>x.split('=')[0]).join(' ')} <Listen text={example.split('|').map(x=>x.split('=')[0]).join(' ')}/></p>
 {example.split('|').map(x=><p key={x}>{x.replace('=',' → ')}</p>)}<strong>{tr}</strong>
 <p><button className="study-primary" onClick={()=>{record('lesson',String(i));set((i+1)%lessons.length)}}>Dersi bitir ve ilerle</button></p></>:<><h2>{strategy[0]}</h2>{strategy.slice(1).map((s,j)=><p key={s}><b>{j+1}.</b> {s}</p>)}<button className="chip" onClick={()=>{record('strategy',type);set((i+1)%types.length)}}>Sonraki strateji</button></>}
 <h3>Şimdi uygula</h3>{questions.slice(0,4).map(x=><button className="chip" key={x.id} onClick={()=>open(x.id)}>{x.id.replace('yokdil-fen-','')}</button>)}{!questions.length&&<p>İlgili sorular için özel paketi ekle.</p>}</section>}</>
}
