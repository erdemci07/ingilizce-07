import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { archiveSessions, archiveSummary } from './content/archive';
import { questions } from './content/questions';
import type { OptionId } from './content/model';

export default function QuestionPractice() {
  const q = questions[0];
  const [answer,setAnswer] = useState<OptionId|null>(null);
  const summary = archiveSummary(archiveSessions);
  return <>
    <div className="panel question-practice">
      <p className="kicker">ÖZGÜN ÖRNEK · BAĞLAÇLAR</p>
      <p className="question-meta">Temel düzey · Öğretim taslağı</p>
      <h2 lang="en">{q.stem}</h2>
      <div className="choices">{q.options.map(o=><button key={o.id} onClick={()=>setAnswer(o.id)} disabled={answer!==null} aria-pressed={answer===o.id} className={(answer===o.id?'selected ':'')+(answer!==null&&o.id===q.answer?'correct':'')}><b>{o.id}</b><span lang="en">{o.text}</span></button>)}</div>
      {answer!==null&&<div className="explanation" aria-live="polite">
        <strong>{answer===q.answer?'Doğru cevap!':'Doğru cevap: '+q.answer+') '+q.options.find(o=>o.id===q.answer)?.text}</strong>
        <p>{q.explanationTr}</p>
        <h3>Türkçe çeviri</h3><p>{q.translationTr}</p>
        <h3>Seçeneklerin analizi</h3>
        <div className="option-analysis">{q.options.map(o=><div key={o.id}><strong>{o.id}) {o.text} — {o.id===q.answer?'Doğru':'Yanlış'}</strong><p>{o.explanationTr}</p></div>)}</div>
        <h3>Sorudan öğrenilecek kelimeler</h3>
        <div className="question-vocab">{q.vocabulary.map(v=><div key={v.word}><strong lang="en">{v.word}</strong> · {v.partOfSpeech} · {v.meaningTr}<p>Kelime ailesi: {v.family.join(', ')}</p><p lang="en">{v.exampleEn}</p><p>{v.exampleTr}</p></div>)}</div>
        <h3>Mini konu anlatımı</h3><p>{q.miniLessonTr}</p>
        <h3>Sınav stratejisi</h3><p>{q.strategyTr}</p>
        <button onClick={()=>setAnswer(null)}>Yeniden çöz <RotateCcw size={15}/></button>
      </div>}
    </div>
    <div className="panel archive-panel">
      <p className="kicker">YÖKDİL FEN BİLİMLERİ · 2019–2026</p>
      <h2>Çıkmış soru arşivi</h2>
      <p>{summary.images} soru görseli envanterde · {summary.sessions} oturum · {summary.full} tam numara dizisi</p>
      <details><summary>Yıl ve oturum dağılımı</summary>
        <div className="archive-sessions">{archiveSessions.map(s=><div key={s.id}><span>{s.year} / {s.term}</span><strong>{s.numbers.length} görsel</strong></div>)}</div>
      </details>
      <p className="question-meta">Bu yalnızca dosya envanteridir. Gerçek soru içerikleri ve cevapları henüz uygulamada yayımlanmamıştır; tek tek doğrulama bekliyor.</p>
    </div>
  </>;
}
