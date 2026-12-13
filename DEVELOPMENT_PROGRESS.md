# İngilizce Koçum • 84 gün
## ENG-002H
src/vault.ts, main.tsx, cloudStudy.ts, CloudSettings.tsx, QuestionPractice.tsx, public/sw.js, index.html ve e2e/cloud.spec.ts. IndexedDB geçişi yazmayı geri okuyarak doğrular. Özel paket Cache Storage'a girmez. Oturum açılmış cihazda otomatik, diğerinde tek kullanımlık davetle erişim. Backend zumre_net PR #16, ebcbfab. 14 yerel test ve backend PR kontrolü geçti. SW sözdizimi geçti. Mobil ve çevrimdışı doğrulama sonraki bütünleşik testte.

## ENG-003A, ENG-003B ve plan hesapları
Önceki commit 6f81a24 için iki tarayıcı bağlamında geçiş ve sahte API eşitlemesi geçti. cards.ts ve cards.worker.ts özel paket üzerinde çalışır. Words.tsx, coach.ts ve coach.test.ts ile çift yönlü öğrenme, defter ve aralıklı tekrar eklendi. Özel yerel testte 472 kayıt, 865 başlık ve 1.354 anlam grubu. Eş ve zıt anlamlar seçili başlıklarda var. 24 birim testi geçti. Arayüz bağlantısı ve canlı doğrulama bekliyor.

## ENG-004
35e14c4 kart motoru üzerine course.ts ile 20 sıralı ders. Tam arşivde her ders için en az 11 aday bulundu. Eşleşme konu, çözüm ve cümledeki dil işaretlerine dayanır.
## ENG-006
reading.ts ve Lessons.tsx ile 25 özel metin için giriş cümlesi çözümü, ana düşünce ve destekleyici bilgi, sıralı ve sesli okuma. Reader at Work I metinleri kopyalanmadı. Diğer cümlelerde öğrenci yönlendirilir. Her sözcük için bağımsız sözlük karşılığı yoksa grup çevirisi görünür.
## ENG-007
Dokuz strateji ve ilgili soru bağlantıları eklendi. TypeScript ve src lint geçti. React ekran bağlantıları sonraki adımda.
## ENG-008 / ENG-009
App.tsx ve PushSettings.tsx günlük 30–120 dakika, etkin günler, 6 aşama ve saat seçimi. coach.ts kelime unutma, geciken tekrar ve bağlaç yanlışlarına göre süreleri değiştirir. Arşivden öneri seçilir. Gerçek push teslimi sınanmadı.
## ENG-011 / ENG-012
Stats.tsx ve QuestionPractice.tsx ile cevap olayları, neden, tahmin, yeniden çözüm, haftalık etkin süre, tür ve konu çözümlemesi. style.css ile gece teması ve küçük ekran yerleşimi. Ders commit 04400e1. 25/25 paragraf yeniden oluşturuldu. Mobil kabul testleri sürüyor.

## Bütünleşik doğrulama · PR #8
Commit zinciri 6f81a24, 35e14c4, 04400e1, 6e4ca90 ve bu değişiklik. Backend erdemci07/zumre_net#16, 5f86a7b ve birleştirme 1cf7649. Backend Actions 49061867844 ile yalnız İngilizce işlevleri yayımlandı. Kimliksiz istek reddi ve genel push API kontrolü başarılı. Frontend PR ilk kontrolü 49061855140 başarılı.
- Okuma atölyesi 5 başlangıç metni ve özel arşivde 25 metin içerir. primer.ts ve reading.ts öğretim notları sağlar. 238 bölümde özne ve yüklem ya da eksiltili yapı açıklaması var. 25 metin kaynaktan eksiksiz yeniden oluşturuldu. LearningGuide.tsx içinde anlam parçaları deftere eklenebilir.
- 472 özel kayıt kaynak dosyadan doğrulandı. 865 kelime ve 1.354 bağlamsal grup, toplam 2.219 kart. Otomatik anlam grupları sözlük maddesi sayılmaz. Ders eşleşmeleri ve gruplar öğretmen incelemesi bekliyor. Sesler işletim sistemine bağlıdır.
- Yerelde TypeScript, sıfır uyarı eşiğiyle ESLint, 26 birim testi, 5 Playwright testi, üretim derlemesi ve 15 backend testi geçti. Yerel ortamın npm http-proxy ve NO_COLOR/ FORCE_COLOR uyarıları uygulama kodunun dışındadır. Kurulumda mevcut ESLint 9 için kullanım ömrü uyarısı var.
- Üretim derlemesi özel JSON ile Chromium üzerinde 320, 360, 390, 430, 768 ve 1280 piksel genişliklerde beş ekranda yatay taşma olmadan çalıştı. İlk çevrimdışı yenilemede varlık eşleşmesi sorunluydu. Uygulama kabuğu düzeltildikten sonra yeniden yüklemede 472 kayıt, cevap ve tema korundu. Hatalı geçiş testi eski kaydı korudu. Davet, cihaz değişimi ve çevrimdışı defter aktarımı sahte servisle denendi.
- Devam noktası PR #8 son kontrolü ve Hosting dağıtımı. Gerçek cihazlarda Web Push, canlı yetkili veri akışı, uzak arşiv sayısı ve gerçek cihazdan davet ayrıca doğrulanmalı. İstemci kayıtlarını temizlemeden önce özel yedeği saklayın.

## Public catalog and quiet student UI
Public read-only catalog downloads independently of private progress credentials. Normal UI has no admin or package controls; /admin retains existing authorized recovery and import. Fresh devices keep progress locally; existing authorized devices sync silently. Full-catalog and anonymous isolation browser regression added. Live catalog count must be verified after backend deployment.

## Device-specific reminders
Anonymous and authorized learners can send only their daily plan summary using the existing push device secret after notification permission. Backend stores per-device summary, honors selected hour, suppresses completed days and preserves legacy fallback. No full progress upload or new UI login. Real-device delivery remains a manual check.
