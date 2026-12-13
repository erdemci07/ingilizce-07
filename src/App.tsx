import {starters} from './primer'
import CardsWorker from './cards.worker?worker&inline'
import {useEffect,useMemo,useState} from 'react'
import {CalendarDays,ChartNoAxesCombined,Check,ChevronRight,CircleHelp,Clock3,GraduationCap,Languages,Leaf,LibraryBig,Menu,X,Sun,Moon,BookOpen,RotateCcw} from 'lucide-react'
import CloudSettings from './CloudSettings'
import {refreshPublicCatalog} from './publicCatalog'
import {CLOUD_UPDATED,provideSummary} from './cloudStudy'
import PushSettings from './PushSettings'
import {useReminderSync} from './useReminderSync'
import QuestionPractice from './QuestionPractice'
import Stats from './Stats'
import Words from './Words'
import Lessons from './Lessons'
import {archive,historyLog,record,today} from './vault'
import {plan,phases} from './coach'
import {questions} from './content/questions'
import {ATTEMPT_KEY,readAttempts} from './content/study'
import {clean,deck,type Card} from './cards'
import {lessons} from './course'
type Page = 'today' | 'words' | 'questions' | 'lessons' | 'progress';
const pages = [
  { id:'today', label:'Bugün', icon:CalendarDays },
  { id:'words', label:'Kelimeler', icon:Languages },
  { id:'questions', label:'Sorular', icon:CircleHelp },
  { id:'lessons', label:'Dersler', icon:LibraryBig },
  { id:'progress', label:'Gelişim', icon:ChartNoAxesCombined }
] as const;

export default function App(){
 const admin=location.pathname.replace(/\/$/,'')==='/admin'
 const [catalogError,setCatalogError]=useState(false)
 useEffect(()=>{
 if(admin)return
 const refresh=()=>{if(document.visibilityState==='visible')void refreshPublicCatalog().then(()=>setCatalogError(false)).catch(()=>setCatalogError(true))}
 refresh()
 const interval=setInterval(refresh,60000)
 window.addEventListener('online',refresh);window.addEventListener('focus',refresh)
 document.addEventListener('visibilitychange',refresh)
 return()=>{clearInterval(interval);window.removeEventListener('online',refresh);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh)}
 },[admin])
 const [page,setPage]=useState<Page>('today'),[menu,setMenu]=useState(false),[start,select]=useState('')
 const [dark,theme]=useState(()=>localStorage.getItem('coach-theme')==='dark')
 const [tick,update]=useState(0),[error,fail]=useState('')
 const [cards,setCards]=useState<Card[]>([])
 const pack=archive(),qs=pack?.questions??questions,log=historyLog(),day=today()
 useEffect(()=>{
 const worker=new CardsWorker()
 worker.onmessage=e=>setCards(e.data)
 worker.onerror=()=>setCards(deck(qs))
 worker.postMessage(qs)
 return()=>worker.terminate()
 },[qs])
 const attempts=useMemo(()=>{void tick;return readAttempts(localStorage.getItem(ATTEMPT_KEY))},[tick])
 const notebook=useMemo(()=>{
 const saved=new Set<string>()
 for(const e of log)if(e[2]==='save'){if(e[4]==='1')saved.add(e[3]);else saved.delete(e[3])}
 const map=new Map(cards.map(c=>[c.id,c]))
 for(const id of saved)if(!map.has(id)){
 for(const q of [...qs,...starters]){
 const item=q.learning?.segments.find(s=>clean(s.en)===id)
 if(item){map.set(id,{id,word:item.en,meaningTr:item.tr,partOfSpeech:'Bağlam içinde',refs:[q.id],family:[],exampleEn:q.learning!.segments.map(s=>s.en).join(' '),exampleTr:q.translationTr,rank:0,phrase:true});break}
 }
 }
 return [...map.values()]
 },[cards,log,qs])
 const p=useMemo(()=>plan(log,day,notebook,qs,attempts),[log,day,notebook,qs,attempts])
 useEffect(()=>{provideSummary(()=>cards.length?p.summary:undefined)},[cards,p])
 useReminderSync(cards.length&&pack?.questions.length===472?p.summary:undefined)
 useEffect(()=>{
 document.documentElement.dataset.theme=dark?'dark':'light'
 localStorage.setItem('coach-theme',dark?'dark':'light')
 },[dark])
 useEffect(()=>{
 const refresh=()=>update(x=>x+1)
 const warn=()=>fail('Kayıt tamamlanamadı. Cihazda boş alanı kontrol et.')
 let last=Date.now(),seconds=0
 const touch=()=>{last=Date.now()}
 const flush=()=>{if(seconds){record('minutes','active',String(seconds));seconds=0}}
 const timer=setInterval(()=>{
 if(document.visibilityState==='visible'&&Date.now()-last<90000)seconds+=5
 if(seconds>=60)flush()
 if(today()!==day)refresh()
 },5000)
 for(const event of ['pointerdown','scroll','keydown'])window.addEventListener(event,touch)
 for(const event of ['coach-data',CLOUD_UPDATED,'storage','online','offline'])window.addEventListener(event,refresh)
 window.addEventListener('coach-error',warn)
 document.addEventListener('visibilitychange',flush)
 return()=>{clearInterval(timer);for(const event of ['pointerdown','scroll','keydown'])window.removeEventListener(event,touch)
 for(const event of ['coach-data',CLOUD_UPDATED,'storage','online','offline'])window.removeEventListener(event,refresh)
 window.removeEventListener('coach-error',warn);document.removeEventListener('visibilitychange',flush)}
 },[day])
 function navigate(id:Page,focus=''){setPage(id);select(focus);setMenu(false);window.scrollTo(0,0)}
 const open=(id:string)=>navigate('questions',id)
 const title=pages.find(t=>t.id===page)?.label
 const next=lessons.findIndex((_,i)=>!p.lessons.has(String(i)))
 const tasks=[
 {icon:Languages,label:'Yeni kelimeler',detail:p.left+' kart kaldı',go:()=>navigate('words','Yeni')},
 {icon:RotateCcw,label:'Aralıklı tekrar',detail:p.reviewLeft?p.reviewLeft+' kart bekliyor':'Bugün bekleyen kart yok',go:()=>navigate('words','Tekrar')},
 {icon:BookOpen,label:'Dil bilgisi',detail:lessons[p.linkWeak?12:next<0?(p.number-1)%lessons.length:next][0],go:()=>navigate('lessons','Dil bilgisi')},
 {icon:CircleHelp,label:'Rehberli soru',detail:Math.min(p.count,p.target)+' / '+p.target+' soru',go:()=>open(p.next?.id??'')},
 {icon:LibraryBig,label:'Okuma ve çeviri',detail:'Bir metni adım adım çöz',go:()=>navigate('lessons','Okuma')}
 ]
  return <div className="layout">
    <aside className={'sidebar '+(menu?'open':'')}>
      <div className="brand"><span className="brand-icon"><GraduationCap size={24}/></span><span><strong>İngilizce Koçum</strong><small>YDS · YÖKDİL</small></span><button className="close-menu" aria-label="Menüyü kapat" onClick={()=>setMenu(false)}><X size={20}/></button></div>
      <span className="aside-kicker">ÇALIŞMA ALANI</span>
      <nav className="sidebar-links">{pages.map(p=><button className={page===p.id?'selected':''} key={p.id} onClick={()=>navigate(p.id)}><p.icon size={19}/>{p.label}{page===p.id&&<ChevronRight className="push-right" size={15}/>}</button>)}</nav>
      <div className="motivation"><Leaf size={22}/><strong>Küçük adımlarla ilerle.</strong><span>Bugün öğrendiğin bir kelime, yarın çözdüğün bir soru olabilir.</span></div><p className="aside-footer">YÖKDİL Fen · 84 gün</p>
    </aside>
    {menu&&<button className="overlay" aria-label="Menüyü kapat" onClick={()=>setMenu(false)}/>}

 <div className="body"><header className="topbar"><button className="menu-toggle" aria-label="Menüyü aç" onClick={()=>setMenu(true)}><Menu size={21}/></button><b>{title}</b><span className="push-right"/><button className="chip" aria-label="Tema değiştir" onClick={()=>theme(!dark)}>{dark?<Sun size={19}/>:<Moon size={19}/>}</button><CloudSettings visible={admin}/></header>
 <main className="content">
 {error&&<p role="alert">{error}</p>}
 {!navigator.onLine&&<p className="tip">Çevrimdışısın. Cihazındaki kayıtlarla çalışabilirsin.</p>}
 {page==='today'?<>
 <section className="hero journey"><small>YÖKDİL FEN · 60–70 PUAN HEDEFİ</small><h1>Gün {p.number} <span>/ 84</span></h1><p>{phases[p.phase]}</p><div className="track"><div style={{width:p.number/84*100+'%'}}/></div>
 <div className="bar">{[30,60,90,120].map(n=><button className="chip" key={n} aria-pressed={p.duration===n} onClick={()=>record('duration','',String(n))}>{n} dk</button>)}</div></section>
 {!admin&&(!pack||pack.questions.length<472)&&<p className="tip" role="status">{catalogError?'Soru arşivi şu anda yüklenemedi. Bağlantı geldiğinde yeniden denenecek.':'Çıkmış sorular hazırlanıyor…'}</p>}
 <div className="section-heading"><h2>Bugünün planı</h2><span className="count">{p.done.length}/5</span></div>
 <div className="tasks">{tasks.map((t,i)=>{const done=p.done.includes(['words','review','grammar','questions','reading'][i]);return <button key={t.label} className={'task '+(done?'done':'')} onClick={t.go}><span className="task-icon"><t.icon size={20}/></span><span className="task-info"><strong>{t.label}</strong><small>{t.detail}</small></span><span className="task-time"><Clock3 size={14}/> {p.times[i]} dk</span>{done?<Check size={18}/>:<ChevronRight size={18}/>}</button>})}</div>
 <details><summary>84 günlük yol haritan ve hedeflerin</summary><p>Çalışmadığın günler sıranı değiştirmez. Bir etkinliği bitirince plan güncellenir. Tekrarı gelen kart yoksa süreyi kelimelere ayır.</p>
 {phases.map((x,i)=><p key={x}>{i===p.phase?'● ':''}{i*14+1}–{i*14+14} · {x}</p>)}
 <label>Günlük yeni kart <select value={p.goal} onChange={e=>record('goal','',e.target.value)}>{[5,10,15,20,25,30].map(n=><option key={n}>{n}</option>)}</select></label>
 <label> Hatırlatma saati (Türkiye) <select value={p.hour} onChange={e=>record('hour','',e.target.value)}>{Array.from({length:24},(_,i)=><option key={i} value={i}>{String(i).padStart(2,'0')}.00</option>)}</select></label></details><PushSettings/>
 </>:<><h1>{page==='questions'?'Soru atölyesi':title}</h1>
 {page==='questions'&&<QuestionPractice start={start} admin={admin}/>}
 {page==='words'&&(cards.length?<Words initial={start||'Yeni'} cards={notebook} p={p} open={open}/>:<p>Kartlar hazırlanıyor…</p>)}
 {page==='lessons'&&<Lessons qs={qs} cards={cards} p={p} open={open} initial={start}/>}
 {page==='progress'&&<Stats p={p} qs={qs} attempts={attempts} open={open}/>}</>}
    </main></div>
    <nav className="bottom-nav" aria-label="Mobil menü">{pages.map(p=><button className={page===p.id?'selected':''} key={p.id} onClick={()=>navigate(p.id)}><p.icon size={20}/><span>{p.label}</span></button>)}</nav>
  </div>;
}
