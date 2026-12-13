import {Save} from './Words'
import {archive as loadPack,saveArchive,record,historyLog} from './vault'
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronDown, Lightbulb, RotateCcw, Upload, X } from 'lucide-react';
import { CLOUD_UPDATED, localChanged, storedKey } from './cloudStudy';
import { LearningTranslation, LearningStrategy } from './LearningGuide';
import { archiveSessions } from './content/archive';
import { questions } from './content/questions';
import type { OptionId, Question, QuestionType } from './content/model';
import { ATTEMPT_KEY, MAX_PACK_BYTES, mergePack, parsePack, readAttempts, tally, type Attempts } from './content/study';

const labels:Record<QuestionType,string>={vocabulary:'Kelime bilgisi',grammar:'Dilbilgisi',cloze:'Paragrafta boşluk', 'sentence-completion':'Cümle tamamlama','translation-en-tr':'İngilizce → Türkçe','translation-tr-en':'Türkçe → İngilizce','paragraph-completion':'Paragraf tamamlama','irrelevant-sentence':'Anlamı bozan cümle',reading:'Okuma'};
function loadAttempts():Attempts {try{return readAttempts(localStorage.getItem(ATTEMPT_KEY));}catch{return {};}}
function sourceLabel(q:Question){
  if(q.source.kind==='original')return 'Özgün alıştırma';
  const source=q.source;
  const s=archiveSessions.find(s=>s.id===source.sessionId);
  return s? `${s.year} / ${s.term} · Soru ${source.number}`:'Çıkmış soru';
}
function StudyQuestion({q,initial,onAnswer,onNext,hasNext}:{q:Question;initial:OptionId|null;onAnswer:(a:OptionId)=>void;onNext:()=>void;hasNext:boolean}){
  const [selected,setSelected]=useState<OptionId|null>(initial);
  const [answer,setAnswer]=useState<OptionId|null>(initial);
  const [hint,setHint]=useState(false);
  const feedback=useRef<HTMLDivElement>(null);
  function submit(){if(selected===null||answer!==null)return;setAnswer(selected);onAnswer(selected);requestAnimationFrame(()=>feedback.current?.focus());}
  return <article className="study-card">
    <div className="study-tags"><span>{sourceLabel(q)}</span><span>{labels[q.type]}</span></div>
    <p className="study-instruction">{q.source.kind==='archive'?'YÖKDİL Fen Bilimleri · Çıkmış soru':'Temel düzey · Sınav tarzı alıştırma'}</p>
    {q.passage&&<div className="study-passage" lang="en">{q.passage}</div>}
    <h2 lang={q.type==='translation-tr-en'?'tr':'en'}>{q.stem}</h2>
    <div className="study-choices" role="group" aria-label="Cevap seçenekleri">{q.options.map(o=>{
      const right=answer!==null&&o.id===q.answer,wrong=answer===o.id&&o.id!==q.answer;
      return <button type="button" key={o.id} disabled={answer!==null} aria-pressed={selected===o.id} className={right?'right':wrong?'wrong':selected===o.id?'chosen':''} onClick={()=>setSelected(o.id)}><b>{o.id}</b><span lang={q.type==='translation-en-tr'?'tr':'en'}>{o.text}</span>{right&&<Check size={20} aria-label="Doğru"/>}{wrong&&<X size={20} aria-label="Yanlış"/>}</button>;
    })}</div>
    {answer===null?<><button type="button" className="study-hint" aria-expanded={hint} onClick={()=>setHint(!hint)}><Lightbulb size={19}/> {hint?'İpucunu gizle':'İpucu al'}<ChevronDown size={16}/></button>{hint&&<p className="hint-text">{q.hintTr??'Önce cümlenin ana fiilini ve boşluğun çevresindeki sözcükleri bul.'}</p>}<button type="button" className="study-primary" disabled={selected===null} onClick={submit}>Cevabımı kontrol et <ArrowRight size={18}/></button></>:<>
      <div ref={feedback} tabIndex={-1} className={'study-result '+(answer===q.answer?'right':'wrong')} aria-live="polite"><strong>{answer===q.answer?'Doğru cevap!':'Birlikte öğrenelim'}</strong><p>Doğru cevap: {q.answer}) {q.options.find(o=>o.id===q.answer)?.text}</p></div>
      <div className="bar">{(answer===q.answer?['Tahmin ettim']:['Kelime eksikliği','Dil bilgisi','Çeviri hatası','Dikkatsizlik']).map(reason=><button className="chip" key={reason} aria-pressed={historyLog().filter(e=>e[3]===q.id&&['answer','reason'].includes(e[2])).at(-1)?.[4]===reason} onClick={()=>record('reason',q.id,reason)}>{reason}</button>)}</div>
      <section className="study-explain"><h3>Nasıl çözülür?</h3><p>{q.explanationTr}</p></section>
      <LearningTranslation q={q}/>
      <LearningStrategy q={q}/>
      <details className="study-detail"><summary>5 seçeneğin açıklaması <ChevronDown size={18}/></summary><div className="option-analysis">{q.options.map(o=><div key={o.id}><strong>{o.id}) {o.text} — {o.id===q.answer?'Doğru':'Yanlış'}</strong><p>{o.explanationTr}</p></div>)}</div></details>
      <details className="study-detail"><summary>Öğrenilecek {q.vocabulary.length} kelime <ChevronDown size={18}/></summary><div className="question-vocab">{q.vocabulary.map(v=><div key={v.word}><strong lang="en">{v.word}</strong> <Save word={v.word}/><p>{v.partOfSpeech} · {v.meaningTr}</p>{v.family.length>0&&<p>Kelime ailesi: {v.family.join(', ')}</p>}<p lang="en">{v.exampleEn}</p><p>{v.exampleTr}</p></div>)}</div></details>
      <details className="study-detail"><summary><BookOpen size={18}/> Mini konu anlatımı <ChevronDown size={18}/></summary><p>{q.miniLessonTr}</p></details>
      <div className="study-actions"><button type="button" className="study-secondary" onClick={()=>{setAnswer(null);setSelected(null);setHint(false);window.scrollTo({top:0,behavior:'auto'});}}><RotateCcw size={17}/> Tekrar çöz</button>{hasNext&&<button type="button" className="study-primary" onClick={onNext}>Sonraki soru <ArrowRight size={18}/></button>}</div>
    </>}
  </article>;
}
export default function QuestionPractice({start='',admin=false}:{start?:string;admin?:boolean}){
  const [pack,setPack]=useState(loadPack);
  const [attempts,setAttempts]=useState(loadAttempts);
  const [mode,setMode]=useState<'original'|'archive'>(()=>start.startsWith('original')?'original':loadPack()?'archive':'original');
  const [type,setType]=useState<QuestionType|'all'>('all');
  const [session,setSession]=useState('all');
  const [status,setStatus]=useState<'all'|'wrong'|'new'>('all');
  const [activeId,setActiveId]=useState(start);
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  const fileRef=useRef<HTMLInputElement>(null);
  const [remoteEpoch,setRemoteEpoch]=useState(0);
  const attemptsRef=useRef(attempts);
  useEffect(()=>{attemptsRef.current=attempts;},[attempts]);
  useEffect(()=>{
    const refresh=()=>{
      const nextPack=loadPack(),nextAttempts=loadAttempts();
      setPack(nextPack);
      if(JSON.stringify(attemptsRef.current)!==JSON.stringify(nextAttempts))setRemoteEpoch(n=>n+1);
      setAttempts(nextAttempts);
    };
    const packUpdate=()=>{const next=loadPack();if(!pack&&next&&!start.startsWith('original'))setMode('archive');setPack(next);};window.addEventListener('coach-data',packUpdate);window.addEventListener(CLOUD_UPDATED,refresh);
    return()=>{window.removeEventListener('coach-data',packUpdate);window.removeEventListener(CLOUD_UPDATED,refresh);};
  },[pack,start]);
  const all=mode==='original'?questions:pack?.questions??[];
  const filtered=all.filter(q=>(type==='all'||q.type===type)&&(session==='all'||(q.source.kind==='archive'&&q.source.sessionId===session)));
  const counts=tally(filtered,attempts);
  const eligible=filtered.filter(q=>q.id===activeId||status==='all'||(status==='new'?!Object.hasOwn(attempts,q.id):Object.hasOwn(attempts,q.id)&&attempts[q.id]!==q.answer));
  const q=eligible.find(q=>q.id===activeId)??eligible.find(q=>!Object.hasOwn(attempts,q.id))??eligible[0];
  const index=q?eligible.indexOf(q):-1;
  const sessions=[...new Set((pack?.questions??[]).flatMap(q=>q.source.kind==='archive'?[q.source.sessionId]:[]))];
  function changeMode(m:'original'|'archive'){setMode(m);setType('all');setSession('all');setStatus('all');setActiveId('');setMessage('');}
  function go(i:number){if(eligible[i]){setActiveId(eligible[i].id);window.scrollTo({top:0,behavior:'auto'});}}
  function recordAnswer(a:OptionId){if(!q)return;record('answer',q.id,a===q.answer?'1':'0');setActiveId(q.id);const next={...attempts,[q.id]:a};setAttempts(next);try{localStorage.setItem(ATTEMPT_KEY,JSON.stringify(next));localChanged();}catch{setMessage('Cevap bu oturumda kayıtlı; cihaz depolaması kullanılamıyor.');}}
  async function importFile(file:File){
    setBusy(true);setMessage('');
    try{if(file.size>MAX_PACK_BYTES)throw Error('Paket 4 MB sınırını aşıyor.');const next=mergePack(pack,parsePack(await file.text()));await saveArchive(next);setPack(next);localChanged(true);changeMode('archive');setMessage(storedKey()?`${next.questions.length} soru cihazda hazır; bulut eşitlemesi bekleniyor.`:`${next.questions.length} çıkmış soru bu cihaza kaydedildi.`);}
    catch(e){setMessage(e instanceof Error?e.message:'Paket aktarılamadı.');}
    finally{setBusy(false);if(fileRef.current)fileRef.current.value='';}
  }
  async function removePack(){if(storedKey()){setMessage('Bulut bağlıyken paket kaldırılamaz. Önce bağlantıyı kaldır.');return;}if(!window.confirm('Çıkmış soru paketi ve ona ait cevap kayıtları bu cihazdan kaldırılsın mı?'))return;
    try{const ids=new Set(pack?.questions.map(q=>q.id));const next=Object.fromEntries(Object.entries(attempts).filter(([id])=>!ids.has(id)));localStorage.setItem(ATTEMPT_KEY,JSON.stringify(next));await saveArchive(null);setAttempts(next);setPack(null);setActiveId('');setSession('all');setType('all');setStatus('all');setMessage('Paket kaldırıldı.');}catch{setMessage('Cihaz depolamasına erişilemedi.');}}
  return <div className="study-area">
    <div className="study-tabs" role="group" aria-label="Soru kaynağı"><button aria-pressed={mode==='original'} onClick={()=>changeMode('original')}>Özgün pratik <span>{questions.length}</span></button><button aria-pressed={mode==='archive'} onClick={()=>changeMode('archive')}>Çıkmış sorular <span>{pack?.questions.length??0}</span></button></div>
    {admin&&mode==='archive'&&<div className="study-import"><input ref={fileRef} type="file" accept=".json,application/json" aria-label="Çalışma paketi dosyası" className="study-file" onChange={e=>{const file=e.target.files?.[0];if(file)void importFile(file);}}/><button className="study-secondary" disabled={busy} onClick={()=>fileRef.current?.click()}><Upload size={17}/> {busy?'Aktarılıyor…':'Çalışma paketi ekle'}</button>{pack&&<button className="study-text-button" disabled={busy} onClick={removePack}>Paketi kaldır</button>}<p>Bulut bağlantısı açıkken yeni paketler eşitlenir. Bağlantı yoksa cihazda saklanır.</p></div>}
    {message&&<p className="study-message" role="status">{message}</p>}
    {all.length>0&&<>
      <div className="study-filters"><label>Konu<select value={type} onChange={e=>{setType(e.target.value as QuestionType|'all');setActiveId('');}}><option value="all">Tüm soru türleri</option>{[...new Set(all.map(q=>q.type))].map(t=><option key={t} value={t}>{labels[t]}</option>)}</select></label>{mode==='archive'&&<label>Oturum<select value={session} onChange={e=>{setSession(e.target.value);setActiveId('');}}><option value="all">Tüm oturumlar</option>{sessions.map(id=>{const s=archiveSessions.find(s=>s.id===id);return <option key={id} value={id}>{s?`${s.year} / ${s.term}`:id}</option>;})}</select></label>}</div>
      <div className="study-status-filter" role="group" aria-label="Soru durumu">{([["all","Tümü"],["new","Çözülmeyen"],["wrong","Yanlışlar"]] as const).map(([id,label])=><button key={id} type="button" aria-pressed={status===id} onClick={()=>{setStatus(id);setActiveId('');}}>{label}</button>)}</div>
      <div className="study-progress"><div><strong>{counts.answered}/{counts.total} çözüldü</strong><span>{counts.correct} doğru · {counts.answered-counts.correct} yanlış</span></div><progress max={counts.total||1} value={counts.answered} aria-label="Çözülen sorular"/></div>
      {q?<><div className="study-navigation"><button className="study-secondary" aria-label="Önceki soru" disabled={index===0} onClick={()=>go(index-1)}><ArrowLeft size={18}/></button><label><span className="study-sr">Soru seç</span><select aria-label="Soru seç" value={q.id} onChange={e=>go(eligible.findIndex(q=>q.id===e.target.value))}>{eligible.map((item,i)=><option key={item.id} value={item.id}>{i+1}. soru{Object.hasOwn(attempts,item.id)?' · çözüldü':''}</option>)}</select></label><button className="study-secondary" aria-label="Sonraki soru" disabled={index===eligible.length-1} onClick={()=>go(index+1)}><ArrowRight size={18}/></button></div><StudyQuestion key={q.id+':'+remoteEpoch} q={q} initial={start===q.id?null:Object.hasOwn(attempts,q.id)?attempts[q.id]:null} onAnswer={recordAnswer} onNext={()=>go(index+1)} hasNext={index<eligible.length-1}/></>:<p className="study-message">Bu filtreye uygun soru yok.</p>}
    </>}
    {mode==='archive'&&!pack&&<div className="study-card study-empty"><BookOpen size={30}/><h2>Çıkmış sorular</h2><p>{admin?'Öğretmenin hazırladığı JSON çalışma paketini yukarıdan ekle.':'Sorular hazırlanıyor. İnternet bağlantını kontrol et; hazır olduğunda otomatik açılır.'}</p><button className="study-primary" onClick={()=>changeMode('original')}>Özgün sorularla başla <ArrowRight size={18}/></button></div>}
    <p className="study-footnote">Öğretim içerikleri taslaktır.</p>
  </div>;
}
