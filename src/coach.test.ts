import {describe,it,expect} from 'vitest'
import {advance,deck,schedule} from './cards'
import {plan} from './coach'
import type {Entry} from './vault'
import {questions} from './content/questions'
const day='2026-12-31',cards=deck(questions)
const rate=(n:number):Entry=>['1',day,'rate',cards[0].id,String(n)]
describe('Kartlar ve aktif günler',()=>{
 it('birleştirir',()=>expect(deck([...questions,...questions])).toEqual(cards))
 it('yıl değişiminde aralıkları korur',()=>{
 expect(advance(day,1)).toBe('2027-01-01')
 expect([0,1,2,3].map(g=>schedule([rate(g)]).get(cards[0].id)?.interval)).toEqual([1,2,3,5])
 expect(schedule([rate(3),rate(3),rate(0)]).get(cards[0].id)?.streak).toBe(0)
 })
 it('boş günleri atlar ve geciken kartı gösterir',()=>{
 const p=plan([rate(0)],advance(day,12),cards,questions,{})
 expect(p.number).toBe(2)
 expect(p.reviewLeft).toBe(1)
 })
 it('süreyi korur',()=>{
 for(const n of [30,60,90,120])expect(plan([['0',day,'duration','',String(n)]],day,cards,questions,{}).times.reduce((a,b)=>a+b)).toBe(n)
 })
})
import {lessons,strategies} from './course'
import {questionTypes} from './content/model'
it('covers all formats and provides paired examples',()=>{
 expect(Object.keys(strategies)).toEqual([...questionTypes])
 for(const l of lessons)for(const s of l[2].split('|'))expect(s.split('=')).toHaveLength(2)
})
import {starters} from './primer'
import {role,sentences} from './reading'
it('keeps each introductory text paired with its subject and verb',()=>{
 for(const text of starters){
 const rows=sentences(text)
 expect(rows.flat().map(s=>s.en).join(' ')).toBe(text.passage)
 rows.forEach((_,i)=>expect(role(text,i)).toHaveLength(2))
 }
})
