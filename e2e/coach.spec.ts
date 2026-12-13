import {test,expect} from '@playwright/test'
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
