import type {Question} from './content/model'
// Original Turkish guidance only. The passages stay in the local private pack.
const notes=[
 ['Kurtlar','Kötü karakter olarak betimlenirler','Kurtların alışılmış imgesi ile gerçek sosyal davranışlarını karşılaştır.','Sevinç ve dostluk örnekleri hangi önyargıyı değiştiriyor?'],
 ['Gözyaşı','Yeterince incelenmemiştir','Gözyaşı araştırmasının önündeki engel örnek toplamaktır.','Toplama zorluğunun araştırmaya etkisini ara.'],
 ['Hava kirliliğinin etkileri','Sınıflandırılmıştır','Kirliliğin sonuçları ağırlıklarına göre ayrılıyor.','Tedavi edilebilen etkileri ayrı grupta izle.'],
 ['Tüm yaşam biçimleri','Suya ihtiyaç duyar','Suyun yaşam için vazgeçilmezliğini takip et.','Hücrelerden söz edilmesi bu gereksinimi açıklar.'],
 ['Kırmızı el balığı','Kullanır','Türün farklı özellikleri ve korunması birlikte ele alınıyor.','Yüzgeçleri anlatan ara açıklamayı atlayıp fiili bul.'],
 ['Ünlü yanardağlardan biri','Yanlış anlaşılmış olabilir','Volkanın nasıl çalıştığına ilişkin farklı açıklamalar var.','Erimiş kayanın kaynağına ilişkin iddiayı bul.'],
 ['Hayvansız et üretiminin ardındaki bilim','Oldukça basittir','Hücrelerden gıda elde etmenin evrelerini sırala.','Hazırlama ve pişirme sürecin hangi ucunda?'],
 ['Nehir sistemleri','Değiştirilir','Barajlar nehir sistemlerini dönüştürür.','Deltadaki aşınmayı başlangıçtaki engellemeye bağla.'],
 ['Bir çocuk','Tuşlara basar','Bir oyun sahnesinden eğitimde oyun kullanımına geçiliyor.','İlk olayın niçin örnek olarak seçildiğini düşün.'],
 ['Kopenhag','Beklenmedik bir kayak merkezidir','Düz arazide kayak fikrini mümkün kılan projeyi izle.','En baştaki yer betimlemesi beklentiyi kurar.'],
 ['Şempanzeler','Kendiliğinden çözmüş olabilirler','Davranışın bireysel olarak keşfedilip keşfedilemeyeceği tartışılıyor.','Alet kullanımının neyi kanıtladığını sorgula.'],
 ['Bitkiler','Bazı özelliklere sahiptir','Bitki özelliklerinin teknolojik kullanımlarına odaklan.','Işıklandırma, önerilen kullanım alanlarından biridir.'],
 ['Toprağın büyük bir bölümü','Gerekli maddelerden yoksundur','Toprak koşullarının tarıma etkisini izle.','İlk cümlede eksik olan maddeleri ayır.'],
 ['Mentol','Bir maddedir ve doğal olarak bulunur','Mentolün özellikleri ve etkileri birlikte anlatılıyor.','Yaş grupları arasındaki farkı ara.'],
 ['Mısır','İlk kez geliştirildi','Mısırın kökeninden kullanımına uzanan çizgiyi takip et.','Yaprak ve sapın hangi amaçla değerlendirildiğini bul.'],
 ['Görüşün beyaza bürünmesi','Bir durumdur','Çevre sınırlarının neden kaybolduğu açıklanıyor.','Işığın saçılmasıyla görünen sonuç arasındaki bağı kur.'],
 ['Florida denizineği','Bir deniz memelisidir','Canlının özellikleri ve korunma alanları ele alınıyor.','Koruma alanındaki kısıtlamalara örnek bul.'],
 ['Ağaç dikmek','Yaygın biçimde kabul edilir','Ağaçların ısınmaya karşı etkisinin zamanla değişebileceğini izle.','Etkinin azalması tamamen yok olması anlamına gelir mi?'],
 ['Tefra','Verilen isimdir','Volkanik malzemenin tanımı ve boyutları açıklanıyor.','Tanımın dışında tutulan maddeyi bul.'],
 ['Yeni araştırmalar','Gösteriyor','İnsan biçimli robotlara duygusal tepki verebiliriz.','Deneyde insana ve makineye yönelik davranışları karşılaştır.'],
 ['Kazlar','Göç düzenlerini değiştiriyor','Isınma göç zamanlamasını etkiliyor.','Dönüş yolculuğu için yavruların neye ihtiyaç duyduğunu bul.'],
 ['Bazı koyunlar','Bir geleneğe sahiptir','Göç bilgisinin nasıl aktarıldığı sorgulanıyor.','Öğrenilen davranış ile kalıtsal özellikleri ayır.'],
 ['Güneşle su ısıtma sistemleri','Dönüştürür','Enerji dönüşümü ve teknolojinin gelişimini izle.','Patent tarihi tek başına ana fikir olamaz.'],
 ['Uzayı keşfetme arzusu','Neredeyse içgüdüseldir','Keşif isteğiyle uygarlığın değişimi ilişkilendiriliyor.','İlk insanların hareketi hangi düşünceyi örnekliyor?'],
 ['Telgraf','Güvenilir bir yöntem olmuştur','Eski görünümüne karşın telgrafın işlevlerine odaklan.','İletilen bilgi türleri güvenilirliğin kullanım alanlarını gösterir.']
]
export function note(q:Question){
 if(q.source.kind!=='archive')return
 const session=['2019-2','2020-1','2020-2','2021-1','2021-2'].indexOf(q.source.sessionId.slice(-6))
 if(session>=0&&q.source.number>=66)return notes[session*5+Math.floor((q.source.number-66)/3)]
}
export function sentences(q:Question){
 const groups:{en:string,tr:string}[][]=[]
 let n=0
 for(const s of q.learning?.segments??[]){
 if(q.passage&&n>=q.passage.trim().split(/\s+/).length)break
 if(!groups.length||/[.!?]["”’)]?$/.test(groups.at(-1)?.at(-1)?.en.trim()??''))groups.push([])
 groups.at(-1)!.push(s)
 n+=s.en.trim().split(/\s+/).length
 }
 return groups
}
export function readings(qs:readonly Question[]){
 const unique=new Map<string,Question>()
 for(const q of qs)if(q.type==='reading'&&q.passage&&q.learning&&!unique.has(q.passage))unique.set(q.passage,q)
 return [...unique.values()].sort((a,b)=>a.passage!.length-b.passage!.length)
}
