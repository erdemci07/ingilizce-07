import {useState} from 'react'
import {Bookmark,Volume2} from 'lucide-react'
import {clean,related,speak,type Card} from './cards'
import {record,historyLog} from './vault'
import type {Plan} from './coach'
export function Listen({text}:{text:string}){
 return <button className="chip" disabled={!window.speechSynthesis} aria-label="Sesli oku" onClick={()=>speak(text)}><Volume2 size={17}/>{!window.speechSynthesis&&'Ses desteği yok'}</button>
}
export function Save({word}:{word:string}){
 const id=clean(word),saved=historyLog().slice().reverse().find(e=>e[2]==='save'&&e[3]===id)?.[4]==='1'
 return <button className="chip" aria-label={word+' · Defter'} aria-pressed={saved} onClick={()=>record('save',id,saved?'0':'1')}><Bookmark size={16} fill={saved?'currentColor':'none'}/>{saved?'Defterde':'Deftere ekle'}</button>
}
export default function Words({cards,p,open,initial}:{cards:Card[],p:Plan,open:(id:string)=>void,initial:string}){
 const [mode,setMode]=useState(initial),[reverse,setReverse]=useState(false),[query,search]=useState(''),[id,choose]=useState(''),[face,flip]=useState('')
 const list=mode==='Yeni'?p.fresh:mode==='Tekrar'?p.due.slice(0,p.reviewLeft):mode==='Defter'?cards.filter(c=>p.saved.has(c.id)):cards
 const results=query?list.filter(c=>c.id.includes(query.toLowerCase())||c.meaningTr.toLocaleLowerCase('tr').includes(query.toLocaleLowerCase('tr'))):list
 const c=results.find(x=>x.id===id)??results[0]
 const state=p.states.get(c?.id)
 const [syn,ant]=related(c?.id??'')
 const show=!!c&&face===c.id
 const [limit,more]=useState(25)
 return <><div className="bar">{['Yeni','Tekrar','Defter','Tümü'].map(t=><button className="chip" aria-pressed={mode===t} key={t} onClick={()=>{setMode(t);choose('');search('');flip('')}}>{t}</button>)}</div>
 <div className="bar"><input type="search" className="search" placeholder="İngilizce veya Türkçe ara" aria-label="Kart ara" value={query} onChange={e=>{search(e.target.value);choose('');flip('')}}/><button className="chip" onClick={()=>{setReverse(!reverse);flip('')}}>{reverse?'TR → EN':'EN → TR'}</button></div>
 <p>{results.length} kart · Yeni hedefte kalan {p.left} · Bugün tekrar {p.reviewLeft}</p>{mode==='Tekrar'&&p.due.length>p.reviewLeft&&<small>Bekleyen {p.due.length} kartın var. Bugünkü bölümden sonra kalanlar sırada tutulur.</small>}
 {c?<><section className="panel flash"><div className="bar"><small>{c.partOfSpeech} · {c.refs.length} kaynak</small><Listen text={c.word}/><Save word={c.word}/></div>
 <button className="face" aria-expanded={show} onClick={()=>flip(show?'':c.id)}><strong>{reverse?c.meaningTr:c.word}</strong><span>{show?reverse?c.word:c.meaningTr:'Yanıtı görmek için dokun'}</span></button>
 {show&&<><p>{c.family.length>0&&'Ailesi · '+c.family.join(', ')} {syn&&' · Yakın anlam · '+syn} {ant&&' · Karşıt · '+ant}</p>
 <p lang="en">{c.exampleEn}</p><p>{c.exampleTr}</p>
 {c.phrase&&<small>Bu kalıbın Türkçesi örnek cümledeki kullanımına aittir.</small>}
 <div className="grades">{['Bilmiyorum','Zorlandım','Biliyorum','Çok iyi biliyorum'].map((label,i)=><button key={i} onClick={()=>{record('rate',c.id,String(i));flip('');choose(results[(results.indexOf(c)+1)%results.length]?.id??'')}}>{label}</button>)}</div>
 {state&&<p>Sonraki tekrar · {state.due}</p>}<details><summary>Geçmiş ve ilgili sorular</summary>{historyLog().filter(e=>e[2]==='rate'&&e[3]===c.id).map(e=><p key={e[0]}>{e[1]} · {['Bilmiyorum','Zorlandım','Biliyorum','Çok iyi biliyorum'][Number(e[4])]}</p>)}{c.refs.filter(ref=>!ref.startsWith('intro-')).map(ref=><button className="chip" key={ref} onClick={()=>open(ref)}>{ref.replace('yokdil-fen-','')}</button>)}</details></>}
 </section><div className="rows">{results.slice(0,limit).map(x=><button key={x.id} onClick={()=>{choose(x.id);flip('');window.scrollTo(0,0)}}>{reverse?x.meaningTr:x.word}<small>{p.states.get(x.id)?.due??'Yeni'}</small></button>)}</div>
 {results.length>limit&&<button className="chip" onClick={()=>more(limit+25)}>Daha fazla</button>}</>:<p className="panel">{query?'Eşleşme bulunamadı.':mode==='Tekrar'?'Bugün için bekleyen tekrar yok.':mode==='Defter'?'Kartlarda ve soru çözümlerinde Deftere ekle düğmesini kullan.':'Yeni kart kalmadı.'}</p>}</>
}
