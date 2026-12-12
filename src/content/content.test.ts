import { describe, expect, it } from 'vitest';
import { archiveSessions, archiveSummary, hasArchiveQuestion, validateArchive } from './archive';
import { validateCatalog, validateQuestion } from './model';
import { questions } from './questions';

describe('archive inventory', () => {
  it('matches the observed 472 images in 14 sessions', () => {
    expect(validateArchive(archiveSessions)).toEqual([]);
    expect(archiveSummary(archiveSessions)).toEqual({images:472,sessions:14,full:5});
  });
  it('does not invent missing questions or sessions', () => {
    expect(hasArchiveQuestion('yokdil-fen-2025-2',1)).toBe(false);
    expect(hasArchiveQuestion('yokdil-fen-2026-1',1)).toBe(false);
    expect(hasArchiveQuestion('yokdil-fen-2026-1',3)).toBe(true);
  });
  it('rejects duplicate sessions and invalid numbering', () => {
    expect(validateArchive([...archiveSessions,archiveSessions[0]])).toContain('yokdil-fen-2019-2: duplicate session');
    expect(validateArchive([{...archiveSessions[0],numbers:[1,1,81]}])).not.toEqual([]);
  });
});
describe('question content quality gate', () => {
  const q = questions[0];
  it('accepts the original example without claiming review', () => {
    expect(validateCatalog(questions)).toEqual([]);
    expect(q.review.status).toBe('draft');
  });
  it('rejects malformed input without throwing', () => {
    expect(validateQuestion(null)).not.toEqual([]);
    expect(validateQuestion({options:[null,1,{},false,'x'],vocabulary:[null]})).not.toEqual([]);
  });
  it('requires a valid answer and five distinct options with explanations', () => {
    expect(validateQuestion({...q,answer:'F'})).toContain('answer');
    expect(validateQuestion({...q,options:q.options.slice(0,4)})).toContain('five options required');
    expect(validateQuestion({...q,options:q.options.map((o,i)=>i===1?{...o,text:q.options[0].text}:o)})).toContain('duplicate option text');
    expect(validateQuestion({...q,options:q.options.map((o,i)=>i===0?{...o,explanationTr:''}:o)})).toContain('option A');
  });
  it('requires explanation, translation, lesson, strategy and vocabulary', () => {
    expect(validateQuestion({...q,explanationTr:'',translationTr:'',miniLessonTr:'',strategyTr:'',vocabulary:[]})).toEqual(expect.arrayContaining(['explanationTr','translationTr','miniLessonTr','strategyTr','vocabulary']));
  });
  it('requires passages for passage-based types', () => {
    expect(validateQuestion({...q,type:'reading'})).toContain('passage required');
  });
  it('requires evidence and a real calendar date for reviewed records', () => {
    expect(validateQuestion({...q,review:{status:'reviewed'}})).toContain('review evidence');
    expect(validateQuestion({...q,review:{status:'reviewed',reviewer:'Example reviewer',evidence:'Example',date:'2026-02-30'}})).toContain('review date');
  });
  it('rejects duplicate questions and IDs', () => {
    expect(validateCatalog([q,q])).toEqual(expect.arrayContaining(['duplicate id: '+q.id,'duplicate question text']));
  });
  it('keeps archive question content out of the public catalog', () => {
    const a={...q,source:{kind:'archive',sessionId:'yokdil-fen-2019-2',number:1}};
    expect(validateQuestion(a)).toContain('archive content cannot enter public catalog');
    expect(validateQuestion(a,'private')).toEqual([]);
    expect(validateQuestion({...a,source:{...a.source,number:81}},'private')).toContain('archive reference');
  });
});
