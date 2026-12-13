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
