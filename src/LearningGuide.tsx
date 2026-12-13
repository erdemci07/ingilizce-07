import {Save} from './Words'
import { BookOpen, Languages, Lightbulb, ChevronDown } from 'lucide-react';
import type { Question } from './content/model';

export function LearningTranslation({q}:{q:Question}){
  return <section className="learn-card" aria-label="Çeviri ve kelime öğrenme">
    <div className="learn-heading"><span className="learn-icon"><Languages size={21}/></span><div><h3>İngilizceyi parçalayarak öğren</h3><p>Önce küçük parçalar, sonra bütün cümle.</p></div></div>
    {q.learning&&<details className="learn-segments" open><summary>Kelime kelime / kalıp kalıp <ChevronDown size={17}/></summary><p className="learn-note">Bazı kelimeler birlikte anlam kazanır; bu yüzden kısa kalıpları bir arada gösteriyoruz.</p><div className="learn-grid">{q.learning.segments.map((s,i)=><div className="learn-pair" key={i}><span lang="en">{s.en}</span><span lang="tr">{s.tr}</span>{/[a-z]/i.test(s.en)&&s.en.length<120&&<Save word={s.en}/>}</div>)}</div></details>}
    <div className="learn-translation"><span><BookOpen size={16}/> Cümlenin Türkçesi</span><p>{q.translationTr}</p></div>
  </section>;
}
export function LearningStrategy({q}:{q:Question}){
  return <section className="learn-card learn-strategy" aria-label="Sınav stratejisi"><div className="learn-heading"><span className="learn-icon"><Lightbulb size={21}/></span><div><h3>Sınavda nasıl düşünmeliyim?</h3><p>Her şeyi çevirmeden, doğru ipucunu bul.</p></div></div>
    {q.learning?<ol className="learn-steps">{q.learning.steps.map((s,i)=><li key={i}><span aria-hidden="true">{i+1}</span><div><strong>{s.title}</strong><p>{s.text}</p></div></li>)}</ol>:<p className="learn-note">{q.strategyTr}</p>}
  </section>;
}
