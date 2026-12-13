import { test,expect } from '@playwright/test';
import { questions } from '../src/content/questions';
for(const width of [320,390,1280]){
 test(`study at ${width}px`,async({page})=>{
  await page.setViewportSize({width,height:844});
  await page.goto('/admin');
  await page.locator(width<=680?'.bottom-nav':'.sidebar-links').getByRole('button',{name:'Sorular',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Soru atölyesi'})).toBeVisible();
  await expect(page.getByRole('button',{name:'Cevabımı kontrol et'})).toBeDisabled();
  await page.getByRole('button',{name:'İpucu al'}).click();
  await expect(page.getByText('Boşluktan sonra çekimli fiil mi, isim grubu mu var?')).toBeVisible();
  await page.getByRole('button',{name:'C Despite'}).click();
  await page.getByRole('button',{name:'Cevabımı kontrol et'}).click();
  await expect(page.getByText('Doğru cevap!',{exact:true})).toBeVisible();
  await expect(page.getByText('Kelime kelime / kalıp kalıp')).toBeVisible();
  await expect(page.getByText('yüksek maliyet',{exact:true})).toBeVisible();
  await expect(page.getByText('Önce boşluktan sonrasına bak',{exact:true})).toBeVisible();
  await page.getByText('5 seçeneğin açıklaması').click();
  await expect(page.getByText('A) Although — Yanlış')).toBeVisible();
  await page.getByText('Öğrenilecek 3 kelime').click();
  await expect(page.getByText('Early treatment can improve recovery.')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
  await page.getByRole('button',{name:'Sonraki soru',exact:true}).last().click();
  await expect(page.getByRole('heading',{name:/Poor sleep/})).toBeVisible();
  await page.reload();
  await page.locator(width<=680?'.bottom-nav':'.sidebar-links').getByRole('button',{name:'Sorular',exact:true}).click();
  await expect(page.getByText('1/11 çözüldü')).toBeVisible();
  await page.getByRole('button',{name:/Çıkmış sorular/}).click();
  const q={...questions[0],id:'yokdil-fen-2019-2-01',source:{kind:'archive',sessionId:'yokdil-fen-2019-2',number:1}};
  await page.getByLabel('Çalışma paketi dosyası').setInputFiles({name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({version:1,title:'Test',questions:[q],answerKey:{[q.id]:q.answer}}))});
  await expect(page.getByText('1 çıkmış soru bu cihaza kaydedildi.')).toBeVisible();
  await expect(page.getByText('2019 / 2 · Soru 1')).toBeVisible();
  await page.reload();
  await page.locator(width<=680?'.bottom-nav':'.sidebar-links').getByRole('button',{name:'Sorular',exact:true}).click();
  await expect(page.getByText('2019 / 2 · Soru 1')).toBeVisible();
 });
}
