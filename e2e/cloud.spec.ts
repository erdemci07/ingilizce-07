import { test, expect } from '@playwright/test';
import { questions } from '../src/content/questions';
import type { Pack, Attempts } from '../src/content/study';
test('local migration and second device sync with a mocked private API',async({browser})=>{
 const q={...questions[0],id:'yokdil-fen-2019-2-01',source:{kind:'archive' as const,sessionId:'yokdil-fen-2019-2',number:1}};
 const initial:Pack={version:1,title:'Test',questions:[q],answerKey:{[q.id]:q.answer}};
 let pack:Pack|null=null,attempts:Attempts={},days:Record<string,string[]>={},revision=0;
 const key='a'.repeat(64);
 const first=await browser.newContext({viewport:{width:390,height:844}});
 const second=await browser.newContext({viewport:{width:320,height:844}});
 try{
 for(const context of [first,second])await context.route('**/ingilizceStudyApi',async route=>{
  const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Allow-Methods':'POST, OPTIONS'};
  if(route.request().method()==='OPTIONS'){await route.fulfill({status:204,headers});return;}
  if(route.request().headers()['authorization']!=='Bearer '+key){await route.fulfill({status:401,headers,json:{error:'Erişim anahtarı geçersiz.'}});return;}
  const b=route.request().postDataJSON();
  if(b.pack){pack=b.pack;revision++;}
  attempts={...b.seedAttempts,...attempts,...b.changes};days={...b.seedDays,...days,...b.days};
  await route.fulfill({status:200,headers,json:{revision,attempts,days,...(b.revision!==revision||b.pack?{pack}:{})}});
 });
 const a=await first.newPage();await a.goto('/admin');
 await a.evaluate(({initial,id})=>{localStorage.setItem('english-private-pack-v1',JSON.stringify(initial));localStorage.setItem('english-question-attempts-v1',JSON.stringify({[id]:'B'}));},{initial,id:q.id});
 await a.reload();
 await expect.poll(()=>a.evaluate(()=>localStorage.getItem('english-private-pack-v1'))).toBeNull();
 await a.reload();
 await a.getByLabel('Eşitleme durumu',{exact:true}).click();await a.getByText('Yönetici erişimi',{exact:true}).click();
 await a.getByLabel('Erişim anahtarı').fill(key);
 await a.getByRole('button',{name:'Bağlan ve eşitle'}).click();
 await expect(a.getByText('Bulutla eşitlendi',{exact:true})).toBeVisible();
 expect(pack).not.toBeNull();expect(attempts[q.id]).toBe('B');
 const b=await second.newPage();await b.goto('/admin');
 await b.getByLabel('Eşitleme durumu',{exact:true}).click();await b.getByText('Yönetici erişimi',{exact:true}).click();
 await b.getByLabel('Erişim anahtarı').fill(key);
 await b.getByRole('button',{name:'Bağlan ve eşitle'}).click();
 await expect(b.getByText('Bulutla eşitlendi',{exact:true})).toBeVisible();
 await b.locator('.bottom-nav').getByRole('button',{name:'Sorular',exact:true}).click();
 await expect(b.getByText('2019 / 2 · Soru 1')).toBeVisible();
 await expect(b.getByText('1/1 çözüldü')).toBeVisible();
 expect(await b.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
 }finally{await first.close();await second.close();}
});
