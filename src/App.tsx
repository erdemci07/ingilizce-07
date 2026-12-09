import { useEffect, useState } from 'react';
import PushSettings from './PushSettings';
import { BookOpen, CalendarDays, ChartNoAxesCombined, Check, ChevronRight, CircleHelp, Clock3, GraduationCap, Languages, Leaf, LibraryBig, Menu, RotateCcw, Sparkles, Target, X } from 'lucide-react';
import { dateKey, emptyProgress, readProgress, STORAGE_KEY, toggle, type Progress } from './progress';
type Page = 'today' | 'words' | 'questions' | 'lessons' | 'progress';
const pages = [
  { id:'today', label:'Bugün', icon:CalendarDays },
  { id:'words', label:'Kelimeler', icon:Languages },
  { id:'questions', label:'Sorular', icon:CircleHelp },
  { id:'lessons', label:'Dersler', icon:LibraryBig },
  { id:'progress', label:'Gelişim', icon:ChartNoAxesCombined }
] as const;
const tasks = [
  {id:'words', label:'10 akademik kelime', detail:'Kelime ailesi ve örnek cümleler', time:10, icon:Languages},
  {id:'review', label:'Kelime tekrarı', detail:'Öğrenilenleri hatırla', time:5, icon:RotateCcw},
  {id:'grammar', label:'Although / Despite', detail:'Kısa konu anlatımı', time:7, icon:BookOpen},
  {id:'questions', label:'10 sınav tarzı soru', detail:'Açıklamalı soru pratiği', time:15, icon:CircleHelp},
  {id:'reading', label:'Akademik paragraf', detail:'Ana fikir ve detay çalışması', time:10, icon:LibraryBig}
];
const words = [
  ['significant','sıfat','önemli, kayda değer','significance, significantly'],
  ['reduce','fiil','azaltmak','reduction, reduced'],
  ['increase','fiil / isim','artmak, artış','increasing, increasingly'],
  ['prevent','fiil','önlemek','prevention, preventive'],
  ['require','fiil','gerektirmek','requirement, required'],
  ['improve','fiil','geliştirmek','improvement, improved'],
  ['however','bağlaç zarfı','ancak','contrast connector'],
  ['therefore','bağlaç zarfı','bu nedenle','result connector'],
  ['although','bağlaç','-e rağmen','although + clause'],
  ['despite','edat','-e rağmen','despite + noun / V-ing']
];
function loadProgress(): Progress {const day=dateKey(new Date()); try {return readProgress(localStorage.getItem(STORAGE_KEY),day);} catch {return emptyProgress(day);}}
export default function App(){
  const [page,setPage]=useState<Page>('today');
  const [menu,setMenu]=useState(false);
  const [progress,setProgress]=useState<Progress>(loadProgress);
  const [answer,setAnswer]=useState<number|null>(null);
  const day=dateKey(new Date());
  const current=progress.date===day?progress:emptyProgress(day);
  const pct=current.done.length*20;
  useEffect(()=>{try{localStorage.setItem(STORAGE_KEY,JSON.stringify(progress));}catch{/* storage may be disabled */}},[progress]);
  function navigate(id:Page){setPage(id);setMenu(false); window.scrollTo({top:0,behavior:'smooth'});}
  const title=pages.find(p=>p.id===page)?.label;
  return <div className="layout">
    <aside className={'sidebar '+(menu?'open':'')}>
      <div className="brand"><span className="brand-icon"><GraduationCap size={24}/></span><span><strong>İngilizce Koçum</strong><small>YDS · YÖKDİL</small></span><button className="close-menu" aria-label="Menüyü kapat" onClick={()=>setMenu(false)}><X size={20}/></button></div>
      <span className="aside-kicker">ÇALIŞMA ALANI</span>
      <nav className="sidebar-links">{pages.map(p=><button className={page===p.id?'selected':''} key={p.id} onClick={()=>navigate(p.id)}><p.icon size={19}/>{p.label}{page===p.id&&<ChevronRight className="push-right" size={15}/>}</button>)}</nav>
      <div className="motivation"><Leaf size={22}/><strong>Küçük adımlarla ilerle.</strong><span>Bugün öğrendiğin bir kelime, yarın çözdüğün bir soru olabilir.</span></div><p className="aside-footer">ENG-001 · İlk sürüm</p>
    </aside>
    {menu&&<button className="overlay" aria-label="Menüyü kapat" onClick={()=>setMenu(false)}/>}
    <div className="body"><header className="topbar"><button className="menu-toggle" aria-label="Menüyü aç" onClick={()=>setMenu(true)}><Menu size={21}/></button><span>Öğrenme alanı <span className="muted">/</span> <b>{title}</b></span><span className="push-right">{new Intl.DateTimeFormat('tr-TR',{day:'numeric',month:'long',year:'numeric'}).format(new Date())}</span></header>
    <main className="content">
      {page==='today'&&<><div className="heading"><p className="kicker">SANA ÖZEL ÇALIŞMA ALANI</p><h1>Bugün güzel bir gün <span>✳</span></h1><p>Kısa tekrarlar, doğru stratejiler ve düzenli pratikle hedefine yaklaş.</p></div>
      <div className="hero"><span className="hero-kicker"><Target size={17}/> 12 HAFTALIK YOLCULUĞUN</span><div className="hero-score"><strong>65</strong><div>hedef puanın <small>/ 100</small></div></div><p>Akademik İngilizceyi adım adım birlikte geliştirelim.</p><BookOpen className="hero-watermark" size={130} strokeWidth={.9}/><div className="hero-foot"><span>Bugünkü çalışmaların</span><span>%{pct} tamamlandı</span><div className="track"><div style={{width:pct+'%'}}/></div></div></div>
      <div className="section-heading"><div><span className="kicker">GÜNLÜK PLAN</span><h2>Sıradaki adımların</h2></div><span className="count"><Check size={15}/>{current.done.length} / 5 tamamlandı</span></div>
      <div className="tasks">{tasks.map(t=><button key={t.id} className={'task '+(current.done.includes(t.id)?'done':'')} aria-pressed={current.done.includes(t.id)} onClick={()=>setProgress(old=>toggle(old.date===day?old:emptyProgress(day),t.id))}><span className="task-icon"><t.icon size={22}/></span><span className="task-info"><strong>{t.label}</strong><small>{t.detail}</small></span><span className="task-time"><Clock3 size={14}/> {t.time} dk</span><span className="circle-check">{current.done.includes(t.id)&&<Check size={15}/>}</span></button>)}</div>
      <PushSettings/><div className="tip"><Sparkles size={18}/>{pct===100?'Harika! Bugünkü örnek planı tamamladın.':'Görevleri bitirdikçe dokunarak tamamlandı olarak işaretleyebilirsin.'}</div></>}
      {page==='words'&&<><div className="heading"><p className="kicker">KELİME LABORATUVARI</p><h1>Bugünün kelimeleri</h1><p>Kelime türünü, anlamını ve aynı aileden gelen kelimeleri birlikte öğren.</p></div><div className="tip"><Languages size={20}/>10 akademik kelime · İlk sürüm örnek içerik. Akıllı kartlar sonraki fazda.</div><div className="word-list">{words.map((w,i)=><div className="word" key={w[0]}><span>{String(i+1).padStart(2,'0')}</span><div><strong>{w[0]}</strong><small>{w[1]}</small></div><div><strong>{w[2]}</strong><small>{w[3]}</small></div></div>)}</div></>}
      {page==='questions'&&<><div className="heading"><p className="kicker">SORU ATÖLYESİ</p><h1>Bir sorudan fazlası</h1><p>Cevap ezberlemek yerine çözüm mantığını öğren.</p></div><div className="panel"><p className="kicker">ÖZGÜN ÖRNEK · BAĞLAÇLAR</p><h2>_____ the high cost of the treatment, many patients prefer it.</h2><div className="choices">{['Although','Because','Despite','Even though','Whereas'].map((o,i)=><button key={o} onClick={()=>setAnswer(i)} className={(answer===i?'selected ':'')+(answer!==null&&i===2?'correct':'')}><b>{String.fromCharCode(65+i)}</b>{o}</button>)}</div>{answer!==null&&<div className="explanation"><strong>{answer===2?'Doğru cevap!':'Doğru cevap: C) Despite'}</strong><p>Despite + isim grubu kullanılır. Although ve even though sonrasında özne + fiil içeren yan cümle gerekir. Burada zıtlık ilişkisi vardır.</p><button onClick={()=>setAnswer(null)}>Yeniden çöz <RotateCcw size={15}/></button></div>}</div></>}
      {page==='lessons'&&<><div className="heading"><p className="kicker">MİKRO DERSLER</p><h1>Kuralları mantığıyla öğren</h1><p>Önce cümle yapısı, ardından sınav stratejisi.</p></div><div className="panel lesson"><span className="kicker">DERS 01</span><h2>İngilizce cümlenin anatomisi</h2><p>Önce çekimli fiili, sonra özneyi bul. Yan cümleleri ayrı incele.</p><div className="sample"><span>Regular exercise</span> <b>improves</b> <span>health.</span></div><small>Özne · Fiil · Nesne</small></div><div className="panel lesson"><span className="kicker">DERS 02</span><h2>Although ve Despite</h2><p>Her ikisi de zıtlık ilişkisi kurar; ancak ardından farklı gramer yapıları gelir.</p><div className="rules"><span>Although + <b>özne + fiil</b></span><span>Despite + <b>isim / V-ing</b></span></div></div></>}
      {page==='progress'&&<><div className="heading"><p className="kicker">GELİŞİM ALANI</p><h1>İlerlemeni gör</h1><p>Günlük küçük adımlar, uzun vadede büyük fark yaratır.</p></div><div className="metrics"><div><small>Günlük görev</small><strong>{current.done.length}/5</strong><span>Tamamlanan</span></div><div><small>Tamamlanan süre</small><strong>{tasks.filter(t=>current.done.includes(t.id)).reduce((sum,t)=>sum+t.time,0)} <em>dk</em></strong><span>Görev süreleri toplamı</span></div><div><small>Hedef puan</small><strong>65 <em>/100</em></strong><span>YDS / YÖKDİL</span></div></div><div className="tip"><ChartNoAxesCombined size={19}/>İlk sürümde ilerleme yalnız bu tarayıcıda saklanır. Deneme grafikleri ve tekrar sistemi sonraki fazda eklenecek.</div></>}
    </main></div>
    <nav className="bottom-nav" aria-label="Mobil menü">{pages.map(p=><button className={page===p.id?'selected':''} key={p.id} onClick={()=>navigate(p.id)}><p.icon size={20}/><span>{p.label}</span></button>)}</nav>
  </div>;
}
