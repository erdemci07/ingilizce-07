import {test,expect} from '@playwright/test'
import {archiveSessions} from '../src/content/archive'
import {questions} from '../src/content/questions'
import type {Question} from '../src/content/model'
const publicUrl=/\/ingilizceStudyApi\?catalog=1/
test.beforeEach(async({page})=>{await page.route(publicUrl,r=>r.fulfill({status:503,headers:{'Access-Control-Allow-Origin':'*'},json:{}}))})
test('responsive learning loop and private local progress',async({page})=>{
 await page.goto('/')
 const nav=(name:string)=>page.locator('.bottom-nav:visible,.sidebar:visible .sidebar-links').getByRole('button',{name,exact:true}).click()
 for(const width of [320,360,390,430,768,1280]){
 await page.setViewportSize({width,height:844})
 for(const label of ['Bugün','Kelimeler','Sorular','Dersler','Gelişim']){
 await nav(label)
 if(label==='Kelimeler')await expect(page.locator('.face')).toBeVisible()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy()
 }
 }
 await nav('Kelimeler')
 await page.locator('.face').click()
 await page.getByText('Deftere ekle',{exact:true}).first().click()
 await page.getByText('Biliyorum',{exact:true}).click()
 await nav('Dersler')
 await page.getByText('Dersi bitir ve ilerle').click()
 await nav('Sorular')
 await page.locator('.study-choices button').first().click()
 await page.getByText('Cevabımı kontrol et').click()
 await page.locator('.study-card .bar button').first().click()
 await nav('Gelişim')
 await expect(page.locator('.numbers')).toContainText('1/20')
 await expect(page.locator('.rows button')).toHaveCount(1)
 await page.getByLabel('Tema değiştir').click()
 await page.reload()
 await nav('Kelimeler')
 await page.getByRole('button',{name:'Defter',exact:true}).click()
 await expect(page.locator('.rows button')).toHaveCount(1)
 await expect(page.locator('html')).toHaveAttribute('data-theme','dark')
})
test('invalid migration never removes old storage',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('english-private-pack-v1','{broken'))
 await page.goto('/')
 await expect(page.getByText(/Arşiv açılamadı/)).toBeVisible()
 expect(await page.evaluate(()=>localStorage.getItem('english-private-pack-v1'))).toBe('{broken')
})
test('invite leaves the address bar and uses a device credential on restart',async({page})=>{
 const code='b'.repeat(64),token='c'.repeat(128)
 let used=0,synced=0
 await page.route('**/ingilizceStudyApi',async route=>{
 const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Allow-Methods':'POST, OPTIONS'}
 if(route.request().method()==='OPTIONS')return route.fulfill({status:204,headers})
 const data=route.request().postDataJSON()
 if(data.op==='redeem'&&data.code===code){used++;return route.fulfill({headers,json:{credential:token}})}
 if(route.request().headers().authorization!=='Bearer '+token)return route.fulfill({headers,status:401,json:{}})
 synced++
 return route.fulfill({headers,json:{revision:0,attempts:{},days:{},pack:null,events:[],cursor:0}})
 })
 await page.goto('/#invite='+code)
 await expect.poll(()=>synced).toBeGreaterThan(0)
 expect(page.url()).not.toContain(code)
 await page.reload()
 await expect.poll(()=>synced).toBeGreaterThan(1)
 expect(used).toBe(1)
 await expect(page.getByLabel('Erişim anahtarı')).not.toBeVisible()
})
test('offline review and notebook reach the second device on reconnect',async({browser})=>{
 const entries:string[][]=[]
 const a=await browser.newContext(),b=await browser.newContext()
 try{
 for(const ctx of [a,b]){
 await ctx.route(publicUrl,r=>r.fulfill({status:503,headers:{'Access-Control-Allow-Origin':'*'},json:{}}))
 await ctx.addInitScript(()=>localStorage.setItem('english-study-access-v1','a'.repeat(64)))
 await ctx.route('**/ingilizceStudyApi',async route=>{
 const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Allow-Methods':'POST, OPTIONS'}
 if(route.request().method()==='OPTIONS')return route.fulfill({status:204,headers})
 const body=route.request().postDataJSON()
 const events=entries.slice(body.cursor)
 entries.push(...body.events)
 return route.fulfill({headers,json:{events,cursor:entries.length,days:{},revision:0,attempts:{},pack:null}})
 })
 }
 const one=await a.newPage()
 await one.goto('/')
 await one.locator('.sidebar-links').getByText('Kelimeler').click()
 await one.locator('.face').click()
 await a.setOffline(true)
 await one.getByText('Deftere ekle',{exact:true}).first().click()
 await one.getByText('Biliyorum',{exact:true}).click()
 await a.setOffline(false)
 await expect.poll(()=>entries.filter(e=>e[2]==='rate'||e[2]==='save').length).toBe(2)
 const two=await b.newPage()
 await two.goto('/')
 await two.locator('.sidebar-links').getByText('Kelimeler').click()
 await two.getByRole('button',{name:'Defter',exact:true}).click()
 await expect(two.locator('.rows button')).toHaveCount(1)
 await expect(two.locator('.rows small')).not.toHaveText('Yeni')
 }finally{await a.close();await b.close()}
})

test('fresh anonymous browser loads 472 questions and keeps personal answers local',async({browser})=>{
 const qs:Question[]=archiveSessions.flatMap(s=>s.numbers.map(number=>({...questions[0],id:s.id+'-'+String(number).padStart(2,'0'),source:{kind:'archive',sessionId:s.id,number},stem:'Fixture '+s.id+' '+number+' _____.',learning:undefined})))
 const pack={version:1,title:'Test catalog',questions:qs,answerKey:Object.fromEntries(qs.map(q=>[q.id,q.answer]))}
 const a=await browser.newContext({viewport:{width:390,height:844}}),b=await browser.newContext({viewport:{width:390,height:844}})
 let privateCalls=0
 try{
 for(const ctx of [a,b]){
 await ctx.route(publicUrl,route=>route.fulfill({headers:{'Access-Control-Allow-Origin':'*'},json:{revision:1,count:472,pack}}))
 await ctx.route('**/ingilizceStudyApi',route=>{privateCalls++;return route.fulfill({status:401,json:{}})})
 }
 const p=await a.newPage();await p.goto('/')
 await expect(p.getByText('Çıkmış sorular hazırlanıyor…')).not.toBeVisible()
 await p.locator('.bottom-nav').getByRole('button',{name:'Sorular',exact:true}).click()
 await expect(p.getByText('0/472 çözüldü')).toBeVisible()
 await expect(p.getByLabel('Eşitleme durumu')).toHaveCount(0)
 await expect(p.getByText('Çalışma paketi ekle')).toHaveCount(0)
 await expect(p.getByText('Yönetici erişimi')).toHaveCount(0)
 await p.locator('.study-choices button').first().click()
 await p.getByText('Cevabımı kontrol et').click()
 await p.reload()
 await p.locator('.bottom-nav').getByRole('button',{name:'Sorular',exact:true}).click()
 await expect(p.getByText('1/472 çözüldü')).toBeVisible()
 const fresh=await b.newPage();await fresh.goto('/')
 await fresh.locator('.bottom-nav').getByRole('button',{name:'Sorular',exact:true}).click()
 await expect(fresh.getByText('0/472 çözüldü')).toBeVisible()
 expect(privateCalls).toBe(0)
 }finally{await a.close();await b.close()}
})

test('anonymous notification summary updates silently without study authorization',async({browser})=>{
 const qs:Question[]=archiveSessions.flatMap(s=>s.numbers.map(number=>({...questions[0],id:s.id+'-'+String(number).padStart(2,'0'),source:{kind:'archive',sessionId:s.id,number},stem:'Fixture '+s.id+' '+number+' _____.',vocabulary:[...questions[0].vocabulary,{...questions[0].vocabulary[0],word:'fixture '+String.fromCharCode(97+number%26)+String.fromCharCode(97+Math.floor(number/26))}],learning:undefined})))
 const pack={version:1,title:'Test catalog',questions:qs,answerKey:Object.fromEntries(qs.map(q=>[q.id,q.answer]))}
 const ctx=await browser.newContext({permissions:['notifications']})
 const summaries:Record<string,unknown>[]=[]
 let privateCalls=0
 try{
 await ctx.addInitScript(()=>{
 localStorage.setItem('english-push-device-v1','a'.repeat(64))
 // The network is mocked; simulate an already granted browser notification permission.
 if(typeof Notification==='undefined')Object.defineProperty(window,'Notification',{value:class {static permission='granted'}})
 else Object.defineProperty(Notification,'permission',{get:()=> 'granted',configurable:true})
 })
 await ctx.route(publicUrl,r=>r.fulfill({headers:{'Access-Control-Allow-Origin':'*'},json:{revision:1,count:472,pack}}))
 await ctx.route('**/ingilizceStudyApi',r=>{privateCalls++;return r.fulfill({status:401,json:{}})})
 await ctx.route('**/ingilizcePushApi',async r=>{
 const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Methods':'POST, OPTIONS'}
 if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers})
 const b=r.request().postDataJSON()
 if(b.action==='summary'){
 expect(b.deviceSecret).toBe('a'.repeat(64))
 expect(Object.keys(b).sort()).toEqual(['action','deviceSecret','summary'])
 expect(Object.keys(b.summary).sort()).toEqual(['day','done','due','hour','left','weak'])
 summaries.push(b.summary)
 }
 return r.fulfill({headers,json:{ok:true}})
 })
 const p=await ctx.newPage();await p.goto('/')
 await expect(p.getByText('Çıkmış sorular hazırlanıyor…')).not.toBeVisible()
 await expect.poll(()=>summaries.at(-1)?.hour,{timeout:15000}).toBe(19)
 await p.getByText('84 günlük yol haritan ve hedeflerin').click()
 await p.getByLabel('Hatırlatma saati (Türkiye)').selectOption('9')
 await expect.poll(()=>summaries.at(-1)?.hour).toBe(9)
 await p.getByLabel('Günlük yeni kart').selectOption('15')
 await expect.poll(()=>summaries.at(-1)?.left).toBe(15)
 expect(privateCalls).toBe(0)
 await expect(p.getByText('Yönetici erişimi')).toHaveCount(0)
 }finally{await ctx.close()}
})
