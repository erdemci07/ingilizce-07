import type {Question,Vocabulary} from './content/model'
import type {Entry} from './vault'
import {dateKey} from './progress'

export type Card=Vocabulary & {id:string;refs:string[];rank:number;phrase:boolean}
export const clean=(s:string)=>s.toLowerCase().replace(/^[^a-z]+|[^a-z]+$/g,'').replace(/\s+/g,' ')
const relations:Record<string,string>={
 increase:'rise|decrease',decrease:'decline|increase',decline:'fall|rise',rise:'increase|fall',reduce:'decrease|increase',important:'significant|unimportant',significant:'important|insignificant',large:'big|small',small:'little|large',common:'widespread|rare',rare:'uncommon|common',rapid:'fast|slow',rapidly:'quickly|slowly',slowly:'gradually|quickly',ancient:'very old|modern',modern:'contemporary|ancient',beneficial:'helpful|harmful',harmful:'damaging|beneficial',similar:'alike|different',different:'distinct|similar',prevent:'stop|allow',allow:'permit|prevent',require:'need|',improve:'get better|worsen',essential:'necessary|optional',cause:'bring about|prevent',effect:'result|',however:'nevertheless|',although:'though|',despite:'in spite of|',therefore:'thus|',evidence:'proof|',discover:'find|',obtain:'get|lose',abundant:'plentiful|scarce',scarce:'limited|abundant',protect:'defend|harm',expand:'grow|shrink',efficient:'productive|inefficient',accurate:'correct|inaccurate',ability:'capacity|inability',appear:'emerge|disappear',survive:'stay alive|die',environment:'surroundings|',method:'way|',likely:'probable|unlikely',result:'outcome|',major:'main|minor',various:'several|',lack:'shortage|abundance',consume:'use up|',contain:'include|',include:'contain|exclude',provide:'supply|',detect:'identify|',avoid:'keep away from|',research:'investigation|',change:'alteration|',growth:'increase|decline',produce:'make|',observation:'examination|',temperature:'|',remain:'stay|',severe:'serious|mild',high:'elevated|low',low:'reduced|high',strong:'powerful|weak',weak:'feeble|strong',natural:'|artificial',artificial:'synthetic|natural',complex:'complicated|simple',simple:'straightforward|complex',difficult:'hard|easy',early:'|late',energy:'|',support:'back|oppose',avoidance:'prevention|',approximately:'about|exactly',nearly:'almost|',mainly:'primarily|',particularly:'especially|',frequently:'often|rarely',usually:'generally|rarely',gradually:'little by little|suddenly',sufficient:'enough|insufficient',depend:'rely|',indicate:'show|',reveal:'show|hide',threat:'danger|',damage:'harm|',loss:'|gain',difficulty:'challenge|ease',solution:'answer|',powerful:'strong|weak'
}
export const related=(id:string)=>(relations[id]||'|').split('|')
export function deck(qs:readonly Question[]){
 const cards=new Map<string,Card>(),index=new Map<string,Set<string>>()
 for(const q of qs){
 const source=[q.passage,q.stem,...q.options.flatMap(o=>[o.text,o.explanationTr]),...q.vocabulary.map(v=>v.word)].join(' ').toLowerCase()
 for(const sentence of source.split(/[.,;!?]/)){
 const tokens=sentence.match(/[a-z]+(?:-[a-z]+)*/g)??[]
 for(let i=0;i<tokens.length;i++)for(let n=1;n<=Math.min(4,tokens.length-i);n++){
 const key=tokens.slice(i,i+n).join(' ')
 if(!index.has(key))index.set(key,new Set())
 index.get(key)!.add(q.id)
 }
 }
 for(const v of q.vocabulary){
 const id=clean(v.word)
 if(id&&!cards.has(id))cards.set(id,{...v,id,refs:[q.id],rank:0,phrase:false})
 }
 }
 for(const q of qs){
 if(!q.learning||!['translation-en-tr','translation-tr-en','sentence-completion','grammar','vocabulary'].includes(q.type))continue
 const exampleEn=q.learning.segments.map(s=>s.en).join(' ')
 if(/___|----/.test(exampleEn)||exampleEn.length>320)continue
 for(const {en,tr} of q.learning.segments){
 const id=clean(en)
 if(cards.has(id)||!/^([a-z-]+ ){1,2}[a-z-]+$/.test(id)||/[0-9()]/.test(en)||tr.length<3||tr.startsWith('-')||/\b(the|of|a|an|and|to|in|or|for|from|by|on|as|that|at|with|which|is|are|than|was|were)$/.test(id))continue
 if(/^(the|a|an) \w+$/.test(id)&&cards.has(id.split(' ')[1]))continue
 const partOfSpeech=/^(the|a|an|most|many|some|these|their|our|its|this|such) /.test(id)?'İsim grubu':/^(on|at|by|in|from|for|with|during|after|before|under|of|through|without|into|over) /.test(id)?'Edat grubu':/^(has|have|had|are|is|be|was|were|can|could|may|would|will|should|must|might|to) /.test(id)?'Fiil grubu':'Sözcük grubu'
 cards.set(id,{id,word:id,partOfSpeech,meaningTr:tr,exampleEn,exampleTr:q.translationTr,family:[],refs:[q.id],rank:0,phrase:true})
 }
 }
 for(const card of cards.values()){
 card.refs=[...new Set([...card.refs,...(index.get(card.id)??[])])]
 card.rank=Math.log2(1+card.refs.length)*3+(card.phrase?0:6)-card.id.length/12
 }
 const sorted=[...cards.values()].sort((a,b)=>b.rank-a.rank||a.id.localeCompare(b.id))
 return sorted.filter((c,i)=>!c.phrase||i<2300)
}
export function advance(day:string,n:number){
 const d=new Date(day+'T12:00:00')
 d.setDate(d.getDate()+n)
 return dateKey(d)
}
export function schedule(log:Entry[]){
 const states=new Map<string,{due:string,ease:number,interval:number,streak:number,first:string,last:string,grade:number}>()
 for(const [,date,kind,key,v] of log){
 if(kind!=='rate')continue
 const prev=states.get(key),grade=Number(v)
 const ease=Math.min(3,Math.max(1.3,(prev?.ease??2.5)+[-.25,-.15,0,.15][grade]))
 const streak=grade<2?0:(prev?.streak??0)+1
 const interval=grade===0?1:grade===1?2:streak===1?grade===3?5:3:Math.min(180,Math.round((prev?.interval??1)*ease))
 states.set(key,{due:advance(date,interval),ease,interval,streak,grade,first:prev?.first??date,last:date})
 }
 return states
}
export function speak(text:string){
 if(!window.speechSynthesis)return
 speechSynthesis.cancel()
 const u=new SpeechSynthesisUtterance(text)
 u.lang='en-US'
 u.rate=.83
 speechSynthesis.speak(u)
}
