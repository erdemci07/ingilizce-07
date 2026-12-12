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
HTTPS Hosting'de manifest, PNG ikonlar ve push service worker. Çevrimdışı ders erişimi bu fazda yoktur. iOS 16.4+ Safari ana ekrana ekleme, Android Chrome desteklenir. Bugün ekranında Çalışma hatırlatmaları > eşleştirme kodu > Bildirimleri etkinleştir > Deneme gönder. Tek cihaz; yeni eşleştirme eskisinin yerine geçer. Kod yalnızca yöneticiden güvenli kanalla alınır, GitHub'a veya sohbete eklenmez. Kod Secret Manager'da saklanır; tarayıcıda yalnızca cihaz sırrı yerel olarak tutulur. Her gün 19:00 Türkiye saati. Push sağlayıcısının kabulü fiziksel teslimat garantisi değildir. Gerçek cihaz testi gerekir.
