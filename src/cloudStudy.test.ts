import { describe,it,expect } from 'vitest';
import { buildRequest, changedAnswers, changedDays, validKey } from './cloudStudy';
import type { Attempts } from './content/study';
describe('cloud sync requests',()=>{
 it('requires a 256-bit hex key',()=>{expect(validKey('a'.repeat(64))).toBe(true);expect(validKey('1234')).toBe(false);});
 it('first migration seeds instead of overwriting',()=>{
  const local={pack:null,attempts:{'original-test':'A'} as Attempts,days:{'2026-12-12':['words']}};
  expect(buildRequest(null,local,false)).toEqual({revision:-1,seedAttempts:local.attempts,changes:{},seedDays:local.days,days:{}});
 });
 it('only sends changed answers and explicit daily edits',()=>{
  const meta={revision:1,attempts:{'original-test':'A','original-other':'B'} as Attempts,days:{'2026-12-12':['words']}};
  const local={pack:null,attempts:{'original-test':'C','original-other':'B'} as Attempts,days:{'2026-12-12':[]}};
  expect(buildRequest(meta,local,false)).toMatchObject({seedAttempts:{},changes:{'original-test':'C'},days:{'2026-12-12':[]}});
 });
 it('does not send deletions or reorder-only changes',()=>{
  expect(changedAnswers({'original-test':'A'},{})).toEqual({});
  expect(changedDays({'2026-12-12':['words','review']},{'2026-12-12':['review','words']})).toEqual({});
 });
});
