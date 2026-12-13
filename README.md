# İngilizce Koçum — YDS / YÖKDİL

**ENG-001:** Tek öğrencilik, mobil öncelikli öğrenme platformunun ilk çalışan iskeleti.

## Başlatma
```bash
npm install
npm run dev
npm run check
```

## Yayınlama
Firebase Hosting projesi `ingilizce-07`. PR üzerinde CI yalnızca test eder. `main` üzerinde başarılı doğrulamadan sonra Hosting yayını yapılır. GitHub Actions repository variable `GCP_WIF_PROVIDER` mevcut `zumrenet-657e1` GitHub OIDC provider'ının tam kaynak adını içermelidir. `ingilizce-hosting-deployer@zumrenet-657e1.iam.gserviceaccount.com` servis hesabına yalnızca bu repo için `roles/iam.workloadIdentityUser`, hedef `ingilizce-07` projesinde gerekli Hosting yetkileri verilmelidir. JSON servis hesabı anahtarı kullanılmaz. Cloud Functions ve Scheduler bu workflow tarafından dağıtılmaz; ZümreNet repo ayrı bildirim workflow'u kullanır.
```bash
npm run build
firebase deploy --only hosting --project ingilizce-07
```
Yayınlama için Firebase CLI kimlik doğrulaması gerekir. Yetki kurulmadan canlı yayın iddia edilmez.

## ENG-001 sınırları
- Authentication ve Firestore okuma/yazma yoktur.
- Günlük görev tamamlama tarayıcı localStorage'ında kayıtlıdır; gün değişince sıfırlanır, cihazlar arasında eşitlenmez.
- Sorular ve kelimeler öğretim amacıyla üretilmiş özgün örneklerdir; ÖSYM soru metinleri çoğaltılmamıştır.
- Henüz adaptif plan, kelime kartları veya gerçek denemeler yoktur.
- Firebase SDK, kullanılacağı fazda bağlanacaktır.
- Kamuya açık repoya servis hesap anahtarı veya kişisel öğrenci bilgisi eklenmemelidir.

## ENG-INFRA-002 PWA ve bildirimler
HTTPS Hosting'de manifest, PNG ikonlar ve push service worker. Çevrimdışı ders erişimi bu fazda yoktur. iOS 16.4+ Safari ana ekrana ekleme, Android Chrome desteklenir. Bugün > Çalışma hatırlatmaları > Bildirimleri etkinleştir > Deneme gönder. Hesap veya eşleştirme kodu gerekmez; tarayıcı otomatik cihaz sırrı oluşturur. Her cihaz kendi aboneliğini yönetir. Her gün 19:00 Türkiye saati. Öğrenme verileri cihazda kalır. Push sağlayıcısının kabulü fiziksel teslimat garantisi değildir. Gerçek cihaz testi gerekir.

## ENG-002B — İçerik modeli ve kalite kapısı
- `src/content/archive.ts`: 12 Aralık 2026 tarihli özel Drive dosya adı envanteri. 14 oturum, 472 PNG; 5 oturumda 1–80 numaraları, 9 oturumda sekiz numara. 2019/1 ve 2025/2 mevcut değil. PDF'ler/görseller tek tek doğrulanmış değildir.
- `src/content/model.ts`: sürümlü soru şeması, kaynak kimliği, tür, seviye, konu, beş seçenek, doğru cevap, seçenek açıklamaları, çeviri, kelime ailesi, mini ders, strateji, inceleme kanıtı.
- `src/content/questions.ts`: yalnızca özgün örnek; insan incelemesi yapılmadığı için taslak. Otomatik testler yapısal tutarlılığı denetler; dilbilgisel doğruluk, pedagojik kalite veya telif izni garantilemez.
- Kamuya açık katalog doğrulayıcısı arşiv kaynaklı soru içeriğini reddeder. Özel katalog modu yalnızca ileride izinli/özel erişim için veri modelidir; erişim kontrolü değildir. ÖSYM metinleri, görselleri, cevap anahtarları ve özel Drive bağlantıları repoya alınmamıştır. Gerçek arşiv kullanımı ayrı izin/erişim tasarımı gerektirir.
- Sorular ekranı özgün örneğin ayrıntılı çözümünü ve arşiv sayımını gösterir. Henüz 472 çözümlü soru yoktur. Mevcut ilerleme ve push kodu korunmuştur.
- Yeni özgün sorular eklenirken `npm run check` çalıştırılır. Katalogdaki her kayıt için doğrulama testi zorunludur.

## ENG-002C — Mobil soru atölyesi
11 özgün alıştırma, cevap onayı, isteğe bağlı ipucu, Türkçe çözüm, açılır seçenek/kelime/mini ders kartları, tür ve oturum filtresi, cihazda saklanan cevaplar. Özel arşiv JSON paketi dosya seçiciyle tarayıcıya aktarılır, sunucuya gönderilmez; giriş gerekmez. Paket biçimi: {version:1,title,questions,answerKey:{questionId:optionId}}. Yapısal kontrol ve anahtar eşleşmesi, kaynak doğruluğunu bağımsız olarak kanıtlamaz. 2 MB paket sınırı, en çok 472 kayıt, aynı kimlikte çakışan içerik reddedilir. Yerel depolama temizlenirse paket ve cevaplar silinir; cihazlar arasında eşitlenmez. ÖSYM soru metinleri veya özel Drive bağlantıları bu repoda yoktur. İçerikler insan incelemesi bekleyen öğretim taslaklarıdır.


## 84 günlük çalışma alanı

Önceki bölümler sürüm geçmişidir. Özel sınav içeriği dağıtılan dosyalarda bulunmaz. Yetkili bir cihaz açıldığında eşitleme kendiliğinden başlar. Bulut simgesinden ilk yönetici kurulumu veya beş dakika geçerli tek kullanımlık davet oluşturma yapılabilir. Bağlantıyı güvenilir alıcıya özel olarak iletin. Yeni davet öncekinin yerini alır. Cihaz erişimleri ana sır değiştirilince geçersiz olur. Bağlantıyı kesmek yerel içeriği kaldırmaz.

İlk yükleme gerekiyorsa Sorular bölümünde Çıkmış sorular sekmesinden özel JSON dosyasını seçin. Geçiş, doğrulanmış arşivi IndexedDB'ye taşır. Aynı kimlikli farklı sorular çakışma olarak raporlanır. Geçiş başarısızsa site verilerini silmeyin. Arşiv, yedek ve kimlik bilgilerini depoya eklemeyin.

Plan aktif çalışma günlerini sayar. Kart aralıkları önceki başarıyla değişir. Gelişimde süre, görünür sayfadaki yakın etkileşimden hesaplanan yaklaşık etkin süredir. Önceki günlük görevler ayrı gösterilir. Bildirim saati İstanbul saatidir. Eşitlenmeyen aboneliklerde varsayılan saat 19.00'dur.

Doğrulama için npm run check ve npm run test:ui kullanın. Özel arşivi test verisi olarak depoya eklemeyin. Denetim kaydı DEVELOPMENT_PROGRESS.md dosyasındadır.
