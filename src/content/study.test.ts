import { describe,it,expect } from 'vitest';
import { questions } from './questions';
import { mergePack,parsePack,readAttempts,tally } from './study';
const q={...questions[0],id:'yokdil-fen-2019-2-01',source:{kind:'archive',sessionId:'yokdil-fen-2019-2',number:1}};
const raw=JSON.stringify({version:1,title:'Test fixture',questions:[q],answerKey:{[q.id]:q.answer}});
describe('private study packs',()=>{
 it('accepts structurally valid archive data with matching key',()=>expect(parsePack(raw).questions).toHaveLength(1));
 it('rejects invalid JSON, mismatched keys and public originals',()=>{
  expect(()=>parsePack('bad')).toThrow();
  expect(()=>parsePack(JSON.stringify({...JSON.parse(raw),answerKey:{[q.id]:'A'}}))).toThrow();
  expect(()=>parsePack(JSON.stringify({...JSON.parse(raw),questions:[questions[0]]}))).toThrow();
 });
 it('merges idempotently and refuses conflicting records',()=>{
  const p=parsePack(raw);expect(mergePack(p,p).questions).toHaveLength(1);
  expect(()=>mergePack(p,{...p,questions:[{...p.questions[0],stem:'Different'}]})).toThrow();
 });
 it('rejects duplicate source references even with different IDs',()=>{
  const p=parsePack(raw);expect(()=>mergePack(p,{...p,questions:[{...p.questions[0],id:'other'}]})).toThrow();
 });
 it('counts only visible questions and valid saved answers',()=>{
  const a=readAttempts(JSON.stringify({[questions[0].id]:questions[0].answer,unknown:'A',bad:'F'}));
  expect(tally(questions,a)).toEqual({total:11,answered:1,correct:1});
  expect(readAttempts('broken')).toEqual({});
 });
});

describe('bilingual learning upgrades',()=>{
 it('accepts the first distributed package format and normalizes its identity',()=>{
  const legacy={...q,id:'yokdil-fen-2019-2-q01'};
  expect(parsePack(JSON.stringify({format:'english-coach-archive-v1',title:'Legacy',questions:[legacy]})).questions[0].id).toBe(q.id);
 });
 it('preserves enriched records when importing an older copy',()=>{
  const p=parsePack(raw);
  const learning=questions[0].learning!;
  const older={...p,questions:p.questions.map(item=>{const copy={...item};delete copy.learning;return copy;})};
  const enriched={...older,questions:older.questions.map(item=>({...item,learning}))};
  expect(mergePack(older,enriched).questions[0].learning).toEqual(learning);
  expect(mergePack(enriched,older).questions[0].learning).toEqual(learning);
 });
 it('rejects mismatched segments and incomplete strategies',()=>{
  const p=parsePack(raw);
  const learning=questions[0].learning!;
  for(const invalid of [{...learning,segments:[{en:'wrong',tr:'yanlış'},{en:'text',tr:'metin'}]},{...learning,steps:learning.steps.slice(0,2)}]){
    expect(()=>parsePack(JSON.stringify({...p,questions:[{...p.questions[0],learning:invalid}]}))).toThrow();
  }
 });
});
