import { hasArchiveQuestion } from './archive';

export const optionIds = ['A','B','C','D','E'] as const;
export type OptionId = typeof optionIds[number];
export const questionTypes = ['vocabulary','grammar','cloze','sentence-completion','translation-en-tr','translation-tr-en','paragraph-completion','irrelevant-sentence','reading'] as const;
export type QuestionType = typeof questionTypes[number];
export type Source = { kind: 'original' } | { kind: 'archive'; sessionId: string; number: number };
export type Vocabulary = {
  word: string; partOfSpeech: string; meaningTr: string; family: string[];
  exampleEn: string; exampleTr: string;
};
export type LearningGuide = {
  segments: { en: string; tr: string }[];
  steps: { title: string; text: string }[];
};
export type Question = {
  schemaVersion: 1;
  id: string;
  source: Source;
  type: QuestionType;
  difficulty: 'foundation' | 'intermediate' | 'advanced';
  topics: string[];
  stem: string;
  passage?: string;
  options: { id: OptionId; text: string; explanationTr: string }[];
  answer: OptionId;
  explanationTr: string;
  translationTr: string;
  vocabulary: Vocabulary[];
  miniLessonTr: string;
  strategyTr: string;
  hintTr?: string;
  learning?: LearningGuide;
  review: { status: 'draft' } | { status: 'reviewed'; reviewer: string; date: string; evidence: string };
};
const record = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const nonempty = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const normalize = (v: string) => v.trim().replace(/\s+/g,' ').toLowerCase();
const strings = (v: unknown): v is string[] => Array.isArray(v) && v.length > 0 && v.every(nonempty);
const member = (v: unknown, values: readonly string[]) => typeof v === 'string' && values.includes(v);

// Structural checks only: cannot establish linguistic correctness, rights, or a real human review.
export function validateQuestion(value: unknown, scope: 'public' | 'private' = 'public'): string[] {
  if (!record(value)) return ['question must be an object'];
  const q = value;
  const errors: string[] = [];
  if (q.schemaVersion !== 1) errors.push('schemaVersion');
  if (!nonempty(q.id) || !/^[a-z0-9][a-z0-9-]*$/.test(q.id)) errors.push('id');
  if (!record(q.source)) errors.push('source');
  else if (q.source.kind === 'archive') {
    if (scope === 'public') errors.push('archive content cannot enter public catalog');
    if (!nonempty(q.source.sessionId) || typeof q.source.number !== 'number' ||
        !hasArchiveQuestion(q.source.sessionId,q.source.number)) errors.push('archive reference');
  } else if (q.source.kind !== 'original') errors.push('source kind');
  if (!member(q.type,questionTypes)) errors.push('type');
  if (!member(q.difficulty,['foundation','intermediate','advanced'])) errors.push('difficulty');
  if (!strings(q.topics) || new Set(q.topics.map(normalize)).size !== q.topics.length) errors.push('topics');
  for (const key of ['stem','explanationTr','translationTr','miniLessonTr','strategyTr']) {
    if (!nonempty(q[key])) errors.push(key);
  }
  if (member(q.type,['reading','cloze','paragraph-completion','irrelevant-sentence']) && !nonempty(q.passage)) errors.push('passage required');
  if (q.hintTr !== undefined && !nonempty(q.hintTr)) errors.push('hintTr');
  if (q.passage !== undefined && !nonempty(q.passage)) errors.push('passage');
  if (!Array.isArray(q.options) || q.options.length !== 5) errors.push('five options required');
  else {
    const texts = new Set<string>();
    q.options.forEach((o: unknown,i: number) => {
      if (!record(o) || o.id !== optionIds[i] || !nonempty(o.text) || !nonempty(o.explanationTr)) {
        errors.push(`option ${optionIds[i]}`);
      } else {
        const key = normalize(o.text);
        if (texts.has(key)) errors.push('duplicate option text');
        texts.add(key);
      }
    });
  }
  if (!member(q.answer,optionIds)) errors.push('answer');
  if (!Array.isArray(q.vocabulary) || q.vocabulary.length === 0) errors.push('vocabulary');
  else {
    const seen = new Set<string>();
    q.vocabulary.forEach((v: unknown,i: number) => {
      if (!record(v) || !nonempty(v.word) || !nonempty(v.partOfSpeech) || !nonempty(v.meaningTr) ||
          !Array.isArray(v.family) || !v.family.every(nonempty) || !nonempty(v.exampleEn) || !nonempty(v.exampleTr)) {
        errors.push(`vocabulary ${i+1}`);
      } else {
        const key = normalize(v.word);
        if (seen.has(key)) errors.push('duplicate vocabulary');
        seen.add(key);
      }
    });
  }
  if (q.learning !== undefined) {
    const l = q.learning;
    if (!record(l) || !Array.isArray(l.segments) || l.segments.length < 2 || l.segments.length > 120 ||
        l.segments.some(s => !record(s) || !nonempty(s.en) || !nonempty(s.tr)) ||
        !Array.isArray(l.steps) || l.steps.length !== 3 ||
        l.steps.some(s => !record(s) || !nonempty(s.title) || !nonempty(s.text))) errors.push('learning guide');
    else if (nonempty(q.stem) && Array.isArray(q.options) && (q.type === 'grammar' || q.type === 'vocabulary')) {
      const correct = q.options.find(o => record(o) && o.id === q.answer);
      if (record(correct) && nonempty(correct.text)) {
        const blanks = q.stem.match(/_{3,}|-{4,}/g) ?? [];
        const answers = blanks.length === 1 ? [correct.text] : correct.text.split(/\s*\/\s*/);
        if (blanks.length > 0 && blanks.length === answers.length) {
          let i = 0;
          const filled = q.stem.replace(/_{3,}|-{4,}/g, () => answers[i++]);
          const reconstructed = l.segments.map(s => s.en).join(' ');
          if (normalize(filled) !== normalize(reconstructed)) errors.push('learning segments do not match completed stem');
        }
      }
    }
  }
  if (!record(q.review) || !member(q.review.status,['draft','reviewed'])) errors.push('review');
  else if (q.review.status === 'reviewed') {
    if (!nonempty(q.review.reviewer) || !nonempty(q.review.evidence) || !nonempty(q.review.date) ||
        !/^\d{4}-\d{2}-\d{2}$/.test(q.review.date)) errors.push('review evidence');
    else {
      const date = new Date(q.review.date + 'T00:00:00Z');
      if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0,10) !== q.review.date) errors.push('review date');
    }
  }
  return errors;
}
export function validateCatalog(value: unknown, scope: 'public' | 'private' = 'public'): string[] {
  if (!Array.isArray(value) || value.length === 0) return ['catalog must be a nonempty array'];
  const errors: string[] = [];
  const ids = new Set<string>(), stems = new Set<string>(), refs = new Set<string>();
  value.forEach((q: unknown,i: number) => {
    errors.push(...validateQuestion(q,scope).map(e=>`question ${i+1}: ${e}`));
    if (!record(q)) return;
    if (nonempty(q.id)) {
      if (ids.has(q.id)) errors.push(`duplicate id: ${q.id}`);
      ids.add(q.id);
    }
    if (nonempty(q.stem)) {
      const key = normalize((nonempty(q.passage) ? q.passage + ' ' : '') + q.stem);
      if (stems.has(key)) errors.push('duplicate question text');
      stems.add(key);
    }
    if (record(q.source) && q.source.kind === 'archive') {
      const key = `${q.source.sessionId}:${q.source.number}`;
      if (refs.has(key)) errors.push('duplicate archive reference');
      refs.add(key);
    }
  });
  return errors;
}
