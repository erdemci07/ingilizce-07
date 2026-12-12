import type { Question } from './model';
import { starterQuestions } from './starter';

// Original practice example; not an ÖSYM question or a human-reviewed item.
export const questions: readonly Question[] = [{
  schemaVersion: 1,
  id: 'original-grammar-0001',
  source: { kind: 'original' },
  type: 'grammar',
  difficulty: 'foundation',
  topics: ['contrast','prepositions','conjunctions'],
  stem: '_____ the high cost of the treatment, many patients prefer it.',
  options: [
    { id:'A', text:'Although', explanationTr:'Although sonrasında özne ve çekimli fiil içeren bir yan cümle beklenir; burada isim grubu var.' },
    { id:'B', text:'Because', explanationTr:'Because bir yan cümleyle kullanılır. İsim grubundan önce because of gerekir; ayrıca burada neden değil zıtlık anlatılıyor.' },
    { id:'C', text:'Despite', explanationTr:'Despite bir isim grubuyla kullanılabilir ve beklenen zıtlık anlamını verir.' },
    { id:'D', text:'Even though', explanationTr:'Even though bir yan cümle gerektirir. Boşluktan sonra çekimli fiil yok.' },
    { id:'E', text:'Whereas', explanationTr:'Whereas iki durumu yan cümlelerle karşılaştırır; bu isim grubuna uygun değildir.' }
  ],
  answer:'C',
  explanationTr:'The high cost of the treatment bir isim grubudur. Tedavinin pahalı olmasına rağmen tercih edilmesi zıtlık ifade eder. Bu nedenle despite doğru seçenektir.',
  translationTr:'Tedavinin yüksek maliyetine rağmen birçok hasta onu tercih ediyor.',
  vocabulary:[
    { word:'treatment', partOfSpeech:'isim', meaningTr:'tedavi', family:['treat','treatable'], exampleEn:'Early treatment can improve recovery.', exampleTr:'Erken tedavi iyileşmeyi destekleyebilir.' },
    { word:'prefer', partOfSpeech:'fiil', meaningTr:'tercih etmek', family:['preference','preferable'], exampleEn:'Some patients prefer oral medication.', exampleTr:'Bazı hastalar ağızdan alınan ilaçları tercih eder.' },
    { word:'cost', partOfSpeech:'isim / fiil', meaningTr:'maliyet; mal olmak', family:['costly'], exampleEn:'The cost of energy is rising.', exampleTr:'Enerjinin maliyeti artıyor.' }
  ],
  miniLessonTr:'Despite + isim / V-ing; although ve even though + özne + çekimli fiil. Örnek: Despite the rain, we walked. Although it was raining, we walked.',
  strategyTr:'Önce boşluktan sonraki yapıya bak: isim grubu mu, yan cümle mi? Ardından anlam ilişkisini belirle.',
  hintTr:'Boşluktan sonra çekimli fiil mi, isim grubu mu var?',
  review:{ status:'draft' }
}, ...starterQuestions];
