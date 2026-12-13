import {primers,type TextUnit} from './primer'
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
export function note(q:TextUnit){
 if(q.id.startsWith('intro-')){
 const a=primers[+q.id.slice(6)]
 return [a[0],'',a[1],a[2]]
 }
 if(q.source.kind!=='archive')return
 const session=['2019-2','2020-1','2020-2','2021-1','2021-2'].indexOf(q.source.sessionId.slice(-6))
 if(session>=0&&q.source.number>=66)return notes[session*5+Math.floor((q.source.number-66)/3)]
}
export function sentences(q:TextUnit){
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

// Turkish sentence guides in the order of the five complete sessions.
// A dash separates the subject from the predicate, not an English word boundary.
const roles=[
 'Kurt imgesi–değişiyor|Araştırmalar ve kanıtlar–bakış sunar|İletişim düzeni–temelde yer alır (özne sonda)|Kurtlar–iletişim kurar|Araştırmacılar–inanıyor|Çoğu insan–öyle düşünüyor|Onlar–hayvandır',
 'Damlaları toplamak–zahmetlidir|Araştırmacılar–uzlaşamıyor|Ağlama–bir yol mudur?|O–bir anahtar mıdır?|Bilim insanı–plana sahip|Araştırmacı–umuyor|Özel erişim–yardımcı olabilir|Gözyaşı–etkiler mi?|İki tür gözyaşı–nasıl kıyaslanır?|Ne kadar çok… o kadar iyi–ikinci bölümde fiil söylenmemiş',
 'Etkiler–kapsar|Estetik etkiler–kapsar|Ekonomik kayıplar–kapsar|Parçacıklar–öldürebilir ya da hasta edebilir|Başka kayıplar–oluşabilir|Ek etki–rahatsızlık ve tehlikedir|Sayılan rahatsızlıklar–risklerden birkaçıdır|Bunlar–küçük risklerdir',
 'Yaşam–bulunmuştur|Her yaşam türü–içerir|Hücreler–çalışamazdı|Biçimsel özne it–yalnızca bundan ibaret değildir|Mekanizmaların çoğu–dayanır|Proteinler–temel moleküllerdir|Proteinler–katlanmak zorundadır|Su–çözücüdür ve rol oynar',
 'Balık–uzağa ya da hızlı gitmez|Balık–tehditlerle karşılaşır|Bilim insanları–haberdardı|İkinci topluluğu bulmak–rahatlatıcıdır|Bu keşif–umut verir',
 'Jeolog–inanıyor|Jeologların çoğu–ikna olmamıştır|Yanardağ–etkindir|O–püskürtmüş olabilir|Jeoloğu şaşırtan şey–ardından açıklanan durumdur|Yaygın açıklama–şudur|Jeolog–iddia ediyor|O–öne sürüyor|O–belirtiyor|Böyle bir sistem–daha yakındır|Daha basit alternatifler–vardır|Diğer araştırmacı–öne sürmüştür',
 'Hücreleri büyütmek–çok farklı değildir|Süreç–başlar|Bunlar–kök hücrelerdir|Tek hücre–kullanılabilir|Hücreler–dönüşür ve çoğalır|Onlar–yönlendirilir|Lifler–tutturulur|Oluşan doku–toplanıp işlenebilir',
 'Ana sebep–açıktır. Barajlar / engeller|Bu durum–değiştirir|Olası sorunlar–vardır|Özellikle biri–aşınmadır|Taşma kanalından gelen su–aşındırır|Başka sorun–ortaya çıkabilir|Baraj–tamamlandı|Su–tutulur|Akıntılar–taşıyıp götürüyor',
 'Onlar–yakalar|Çocuk–açar ve ayarlar|Ünlem–çekimli fiil yok|Bu–gelecek olabilir|Okul–açıldı|Oyunlar–daha iyi sonuç verdi|Oyunlar–çocukları durumlara sokar|Çocuklar–vazgeçer|Eğitimciler–umuyor',
 'Proje–amaçlıyor|Tesis–büyük bir yapıdır|Yeni yapı–içerecek|Tesis–daha verimlidir|Yakma fikri–eleştirenlere sahiptir|Tesis–işledi|Bu–daha iyidir',
 'Yabani şempanzeler–tırmanır|Onlar–kullanır|Başka yerdekiler–bunu yapmaz|Bilim insanı–şüphelidir|Araştırmalar–göstermiştir|Bilim insanı–söylüyor|Araştırmacı–inceledi|Şempanzeler–görmemişti|Araştırmacı–verdi|Bir şempanze–aldı ve kullandı|Onlar–yeniden geliştirir',
 'Bitkiler–enerji elde eder|Onlar–depolar|Bitki–düşünülebilir|Araştırma alanı–bulmaya çalışır|Bilim insanları–kullanıyor|Bir örnek–ışık veren bitkilerdir|Bitkiler–ışık saçar|Parlaklık–görülebilir|Işık miktarı–yeterlidir|Siz–katkı sağlardınız',
 'Toprak–yeniden zenginleştirilmelidir|Çiftçilerin çoğu–ne üretebilir ne satın alabilir|Bazı çiftçiler–benimsedi|Yöntemler–dayanır|Çok yıllık bitkiler–sağlar|Onlar–sağlar|Çabalar–iyi başlangıçlardır|Bilim insanları–kurdu',
 'Nane–bitkisel çözümlerden biridir|Kurutulmuş yapraklar–bulundu|Nane–tanıtılmadı|O–getirildi|Bazı yan etkiler–bildirildi|Mentol–yol açabilir|Çok miktarda tüketmek–neden olabilir|Etkiler–daha olasıdır',
 'Benzeri–yoktur. Mısır / geliştirildi|Mısır–çok kaynak tüketir|Mısır–uygundur|O–uygun bir üründür|O–bol ürün verir|Siz–ekersiniz ve alırsınız|O–sağlayabilir|Tek bitki–üretebilir|O–farklı işlevlere sahiptir. Üç kez is var|Kabuklar–dönüştürülebilir|Koçanlar–sağlar|Saplar ve yapraklar–aynı derecede iyidir',
 'Kişiler–kaybeder|İki yol–vardır|Kar yüzeyi–uzanabilir|Bulut–dağıtır|Her şey–beyaz görünür|Nesneler–havada görünür|Görüş kaybı–olabilir|Işık–dağıtılır|Kar taneleri–düşüyor ve dönüyor|El feneri–işe yaramaz',
 'Yerli halk–avladı|Avlanma–arttı|Biyologlar–inanıyor|Doğal olaylar–etkide bulunur|Üç kış–düşürdü|Denizinekleri–hareketsizleşir|Birçok denizineği–öldü|En büyük tehdit–gelir|Yasama organı–kabul etti|Tekne ve insanlara–izin verilmez. İngilizcede özne izin verilmeyenlerdir',
 'Araştırmacılar–düşünüyor|Hızlı büyüme–anlamına gelebilir|Bir çalışma–katkıda bulunur|Araştırmacı ve ekibi–inceledi|Ekip–inceledi|Bu ağaçlar–yaşayabilir|Araştırmacı–söylüyor|Bu–anlamına gelmez',
 'Tefra–farklı biçimlerde bulunur|Jeologlar–sınıflandırır ve inanır|Kül–bir malzemedir|Kül–birikebilir|Bloklar–katı kayalardır|Onlar–farklı boylarda olabilir|Volkan bombaları–kayalardır|Onlar–daha büyük olabilir',
 'Bilim insanları–oynattı|Katılımcılar–bilgilendirildi|Katılımcılara–söylendi. İngilizcede katılımcılar özne|Gizli özne sen–kapatma (emir)|Bu–tereddüde neden oldu|Sekiz katılımcı–açıkladı|Bilim insanları–yaptırdı|Katılımcılar–sorun yaşamadı|Biçimsel it–kökleşmiştir|Biçimsel it–öyle görünüyor',
 'Yetişkinler–göç eder|Onlar–durur ama molaları atlamaya başladılar|Bu–anlamına geldi|Erken varış–sorun yarattı|Onlar–başaramayabilir|Bu–zorlaştırıyor',
 'Koyunlar–göç eder|Rota bilgisi–kalıtsal mı?|Araştırmacılar–inceledi|Onlar–inceledi|Hayvanlara–takıldı. İngilizcede hayvanlar özne|Koyunların belirtilen oranı–tırmandı|Yalnız yedisi–davrandı|Biçimsel it–öyle görünüyor',
 'Ev tipi ısıtıcılar–sağlayabilir|Su miktarı–bağlı olacaktır|Çeşitli tasarımlar–geliştirildi|İlk ısıtıcılar–oluşuyordu|Onlar–üretebiliyordu|İlk ticari ısıtıcı–patentlendi',
 'İlk insanlar–yayıldı|Seyahat fikri–kaçınılmazdı|İnsanlar–ayrımlar yaptı|Aristoteles–öğretti|Gökbilimciler–başladı|Bir sonuç–bilimsel devrimdi|Bilim–görülüyor|Uygarlık–dönüştürüldü',
 'Sinyaller–iletilir|İlk düzenek–oluşuyordu|Operatörler–öğrendi|İletim ve alım–mekanikleşti|O–kullanıldı|Hizmetler–sağlandı|Özel tesisler–kapsıyordu'
]
export function role(q:TextUnit,i:number){
 if(q.id.startsWith('intro-'))return primers[+q.id.slice(6)][5].split('|')[i].split('–')
 const guide=note(q)
 if(!guide)return []
 if(i===0)return guide.slice(0,2)
 return roles[notes.indexOf(guide)].split('|')[i-1]?.split('–')??[]
}
