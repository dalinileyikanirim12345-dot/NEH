import type { Question } from "./questionBank";

export const additionalQuestionBank: Question[] = [
{ id: "extra-tr-001", grade: "8. sınıf", subject: "Türkçe", topic: "Cümlede anlam - neden-sonuç", difficulty: "Kolay", question: "Aşağıdaki cümlelerin hangisinde bir olayın gerçekleşme nedeni belirtilmiştir?", options: [{ id: "A", text: "Yağmur başladığı için maç ertelendi." }, { id: "B", text: "Daha iyi görmek için ön sıraya geçti." }, { id: "C", text: "Akşam olunca sokak lambaları yandı." }, { id: "D", text: "Belki hafta sonu müzeye gideriz." }], answer: "A", explanation: "Maçın ertelenmesinin nedeni yağmurun başlamasıdır; “-dığı için” eki bu neden-sonuç ilişkisini kurar. B seçeneğinde amaç, C’de zaman, D’de ise olasılık anlamı vardır." },
  { id: "extra-tr-002", grade: "8. sınıf", subject: "Türkçe", topic: "Cümlede anlam - amaç-sonuç", difficulty: "Kolay", question: "Hangi cümlede yapılan işin amacı belirtilmiştir?", options: [{ id: "A", text: "Sunumu herkes rahatça görsün diye yazıları büyüttü." }, { id: "B", text: "Yazıları büyüttüğü için sunum daha okunaklı oldu." }, { id: "C", text: "Sunum bitince sorularını sordu." }, { id: "D", text: "Sunumun kısa olacağını sanıyordu." }], answer: "A", explanation: "Yazıları büyütme işi, sunumun herkesçe rahatça görülmesi amacıyla yapılmıştır. B seçeneği bu işin sonucunu bildirir; amaç değil, neden-sonuç ilişkisi kurar." },
  { id: "extra-tr-003", grade: "8. sınıf", subject: "Türkçe", topic: "Fiilimsiler - isim-fiil", difficulty: "Orta", question: "“Yüzmek, bütün gün masa başında çalışan Ece’yi dinlendiriyordu.” cümlesinde isim-fiil hangisidir?", options: [{ id: "A", text: "yüzmek" }, { id: "B", text: "çalışan" }, { id: "C", text: "dinlendiriyordu" }, { id: "D", text: "bütün" }], answer: "A", explanation: "“Yüzmek”, -mak eki almış ve cümlede özne görevinde kullanılan bir isim-fiildir. “Çalışan” sıfat-fiil, “dinlendiriyordu” ise çekimli fiildir." },
  { id: "extra-tr-004", grade: "8. sınıf", subject: "Türkçe", topic: "Fiilimsiler - zarf-fiil", difficulty: "Orta", question: "“Kapıyı kapatıp sessizce odadan çıktı.” cümlesinde zarf-fiil olan sözcük hangisidir?", options: [{ id: "A", text: "kapatıp" }, { id: "B", text: "sessizce" }, { id: "C", text: "odadan" }, { id: "D", text: "çıktı" }], answer: "A", explanation: "“Kapatıp”, -ıp zarf-fiil ekiyle kurulmuş ve çıkma eyleminin sırasını belirtmiştir. “Sessizce” zarf olsa da fiilimsi değildir; “çıktı” çekimli fiildir." },
  { id: "extra-tr-005", grade: "8. sınıf", subject: "Türkçe", topic: "Yazım kuralları - de/da", difficulty: "Kolay", question: "Aşağıdaki cümlelerin hangisinde “de”nin yazımı doğrudur?", options: [{ id: "A", text: "Ben de bu kitabı daha önce okudum." }, { id: "B", text: "Sınıfta ki panoyu bugün yenilediler." }, { id: "C", text: "Oda bizimle geziye katılacak." }, { id: "D", text: "Bahçede ki çiçekleri suladı." }], answer: "A", explanation: "A’daki “de” bağlaçtır; ayrı yazılır ve cümleden çıkarıldığında temel yapı bozulmaz. Bulunma eki -de/-da bitişik yazılır; B ve D’deki “ki” de yanlış ayrılmıştır." },
  { id: "extra-tr-006", grade: "8. sınıf", subject: "Türkçe", topic: "Yazım kuralları - birleşik sözcükler", difficulty: "Kolay", question: "Aşağıdaki cümlelerin hangisinde “her şey” doğru yazılmıştır?", options: [{ id: "A", text: "Her şey planladığımız gibi ilerledi." }, { id: "B", text: "Herşey planladığımız gibi ilerledi." }, { id: "C", text: "Her-şey planladığımız gibi ilerledi." }, { id: "D", text: "Her şey planladığımızgibi ilerledi." }], answer: "A", explanation: "“Her şey” ayrı yazılan bir sözdür; A seçeneğinde ifade doğru yazılmıştır. B ve C’de ifade yanlış yazılmış, D’de ise “planladığımız gibi” sözleri bitiştirilmiştir." },
  { id: "extra-tr-007", grade: "8. sınıf", subject: "Türkçe", topic: "Noktalama - virgül", difficulty: "Kolay", question: "“Pazardan elma armut erik ve üzüm aldık.” cümlesinde virgüller nasıl kullanılmalıdır?", options: [{ id: "A", text: "elma, armut, erik ve üzüm" }, { id: "B", text: "Pazardan, elma armut erik ve üzüm" }, { id: "C", text: "elma armut erik ve üzüm, aldık" }, { id: "D", text: "Cümlede virgüle gerek yoktur." }], answer: "A", explanation: "Eş görevli sözcüklerden oluşan sıralı ögeler virgülle ayrılır: “elma, armut, erik ve üzüm”. Son ögeden önce “ve” bulunduğunda bu bağlaçtan önce virgül konmaz." },
  { id: "extra-tr-008", grade: "8. sınıf", subject: "Türkçe", topic: "Noktalama - iki nokta", difficulty: "Kolay", question: "“Çantama üç şey koydum __ defter, kalem ve silgi.” cümlesindeki boşluğa hangi işaret gelmelidir?", options: [{ id: "A", text: ": (iki nokta)" }, { id: "B", text: "; (noktalı virgül)" }, { id: "C", text: "? (soru işareti)" }, { id: "D", text: "! (ünlem işareti)" }], answer: "A", explanation: "İki noktadan sonra cümlede açıklanacak ya da örneklenecek ögeler sıralanabilir. Burada “üç şey” ifadesinin neler olduğu listelenmiştir." },
  { id: "extra-tr-009", grade: "8. sınıf", subject: "Türkçe", topic: "Cümlenin ögeleri - özne", difficulty: "Kolay", question: "“Sabah erkenden bahçedeki fidanları öğrenciler suladı.” cümlesinin öznesi hangisidir?", options: [{ id: "A", text: "öğrenciler" }, { id: "B", text: "sabah erkenden" }, { id: "C", text: "bahçedeki fidanları" }, { id: "D", text: "suladı" }], answer: "A", explanation: "Yükleme “Kim suladı?” sorusu sorulduğunda “öğrenciler” yanıtı alınır; bu nedenle özne odur. “Bahçedeki fidanları” belirtili nesne, “sabah erkenden” zaman bildiren zarftır." },
  { id: "extra-tr-010", grade: "8. sınıf", subject: "Türkçe", topic: "Cümlenin ögeleri - dolaylı tümleç", difficulty: "Orta", question: "“Mert, kardeşine yeni aldığı kitabı verdi.” cümlesinde dolaylı tümleç hangisidir?", options: [{ id: "A", text: "kardeşine" }, { id: "B", text: "Mert" }, { id: "C", text: "yeni aldığı kitabı" }, { id: "D", text: "verdi" }], answer: "A", explanation: "Yükleme “Kime verdi?” sorusu sorulduğunda “kardeşine” yanıtı alınır; yönelme eki alan bu öge dolaylı tümleçtir. “Mert” özne, “yeni aldığı kitabı” belirtili nesnedir." },
  { id: "extra-tr-011", grade: "8. sınıf", subject: "Türkçe", topic: "Cümlenin ögeleri - zarf tümleci", difficulty: "Orta", question: "“Takımımız yarın sahada dikkatle çalışacak.” cümlesinde zarf tümleci olan sözcük hangisidir?", options: [{ id: "A", text: "yarın" }, { id: "B", text: "takımımız" }, { id: "C", text: "sahada" }, { id: "D", text: "çalışacak" }], answer: "A", explanation: "“Ne zaman çalışacak?” sorusunun yanıtı “yarın”dır; bu sözcük zaman bildiren zarf tümlecidir. “Takımımız” özne, “sahada” yer tamlayıcısı, “çalışacak” yüklemdir." },
  { id: "extra-tr-012", grade: "8. sınıf", subject: "Türkçe", topic: "Paragraf - ana düşünce", difficulty: "Orta", question: "Bir işi öğrenirken hemen kusursuz sonuç beklemek, kişiyi ilk hatasında vazgeçmeye yöneltebilir. Oysa hata, eksik kalan yönleri fark etme fırsatı verir. Bu nedenle gelişmek isteyen kişi, yanlışlarını başarısızlık değil, ilerlemesine yardım eden ipuçları olarak görmelidir. Bu parçanın ana düşüncesi hangisidir?", options: [{ id: "A", text: "Hataları öğrenme ve gelişme fırsatı olarak değerlendirmek gerekir." }, { id: "B", text: "Bir işi öğrenirken kusursuz olmak kolaydır." }, { id: "C", text: "Yanlış yapan kişiler çalışmayı hemen bırakmalıdır." }, { id: "D", text: "İnsanlar yalnızca başarılı oldukları işleri öğrenebilir." }], answer: "A", explanation: "Parçada, yanlışların eksikleri gösterdiği ve gelişmeye katkı sağladığı vurgulanmaktadır. Bu düşünceyi en genel biçimde A seçeneği ifade eder; diğerleri parçadaki görüşle çelişir." },
  { id: "extra-tr-013", grade: "8. sınıf", subject: "Türkçe", topic: "Paragraf - yardımcı düşünce", difficulty: "Orta", question: "Bir kütüphanede sessiz çalışma alanlarının yanında grup çalışmasına ayrılmış masalar da bulunuyordu. Öğrenciler bu masalarda projelerini konuşuyor, kaynaklarını paylaşıyordu. Böylece kütüphane, yalnızca bireysel okumaya değil, ortak üretime de alan açıyordu. Bu parçadan aşağıdakilerden hangisi çıkarılabilir?", options: [{ id: "A", text: "Kütüphane farklı çalışma biçimlerine olanak sağlamaktadır." }, { id: "B", text: "Kütüphanede grup çalışması yapılması yasaktır." }, { id: "C", text: "Öğrenciler projelerinde hiçbir kaynak kullanmamaktadır." }, { id: "D", text: "Kütüphanedeki herkes yalnız başına çalışır." }], answer: "A", explanation: "Parçada hem sessiz bireysel çalışma alanlarından hem de grup masalarından söz edilmektedir. Bu bilgiler, kütüphanenin farklı çalışma biçimlerini desteklediğini gösterir." },
  { id: "extra-tr-014", grade: "8. sınıf", subject: "Türkçe", topic: "Paragraf - başlık", difficulty: "Orta", question: "Tohumları toprağa bırakmak tek başına yeterli değildir. Düzenli sulama, uygun ışık ve sabır gerekir; çünkü her bitki aynı hızda büyümez. Bahçeyle ilgilenen kişi, bitkilerin gereksinimlerini gözlemleyerek bakımını buna göre düzenler. Bu parçaya en uygun başlık hangisidir?", options: [{ id: "A", text: "Bitki Bakımında Gözlem ve Sabır" }, { id: "B", text: "Tohumların Satış Yöntemleri" }, { id: "C", text: "Bahçede Oynanan Oyunlar" }, { id: "D", text: "Bitkilerin Büyümesini Durdurmak" }], answer: "A", explanation: "Parça, bitkilerin farklı gereksinimlerini gözlemlemeyi ve bakımda sabırlı olmayı anlatır. A başlığı bu iki temel noktayı kapsarken diğer seçenekler parçanın konusuyla ilgili değildir." },
  { id: "extra-tr-015", grade: "8. sınıf", subject: "Türkçe", topic: "Sözel mantık - sıralama", difficulty: "Orta", question: "Ece, Bora ve Cem sunumlarını art arda yapacaktır. Ece ilk sırada değildir. Bora, Cem’den önce sunum yapacaktır. Buna göre ilk sunumu kim yapar?", options: [{ id: "A", text: "Bora" }, { id: "B", text: "Ece" }, { id: "C", text: "Cem" }, { id: "D", text: "Kim olduğu belirlenemez." }], answer: "A", explanation: "Bora, Cem’den önce sunum yapmalıdır; dolayısıyla Cem ilk sırada olamaz. Ece’nin de ilk olmadığı verildiğine göre ilk sırada Bora bulunur." },
  { id: "extra-tr-016", grade: "8. sınıf", subject: "Türkçe", topic: "Sözel mantık - gün sıralama", difficulty: "Orta", question: "Dört öğrenci kitap tanıtımlarını pazartesi, salı, çarşamba ve perşembe günlerinde birer kez yapacaktır. Ada pazartesi, Efe perşembe sunum yapacaktır. Bora, Can’dan önce sunum yapacaktır. Buna göre Bora hangi gün sunum yapar?", options: [{ id: "A", text: "Salı" }, { id: "B", text: "Pazartesi" }, { id: "C", text: "Çarşamba" }, { id: "D", text: "Perşembe" }], answer: "A", explanation: "Pazartesi Ada’nın, perşembe Efe’nindir; Bora ile Can’a salı ve çarşamba kalır. Bora, Can’dan önce olduğuna göre salı günü sunum yapar." },
  { id: "extra-tr-017", grade: "8. sınıf", subject: "Türkçe", topic: "Fiilimsiler - sıfat-fiil", difficulty: "Orta", question: "“Bahçede açan çiçekler sokağı renklendirdi.” cümlesindeki sıfat-fiil hangisidir?", options: [{ id: "A", text: "açan" }, { id: "B", text: "çiçekler" }, { id: "C", text: "sokağı" }, { id: "D", text: "renklendirdi" }], answer: "A", explanation: "“Açan”, -an sıfat-fiil ekini alarak “çiçekler” adını nitelemektedir. “Renklendirdi” çekimli fiil, “çiçekler” ise isimdir." },
  { id: "extra-tr-018", grade: "8. sınıf", subject: "Türkçe", topic: "Cümlede anlam - öznel yargı", difficulty: "Kolay", question: "Aşağıdaki cümlelerin hangisi kişisel görüş içermektedir?", options: [{ id: "A", text: "Bu öykü kitabı, yazarın en etkileyici eseridir." }, { id: "B", text: "Kitap üç bölümden oluşuyor." }, { id: "C", text: "Yazarın doğum yılı kitabın son sayfasında yazıyor." }, { id: "D", text: "Öykülerin her biri ayrı bir başlık taşıyor." }], answer: "A", explanation: "“En etkileyici” değerlendirmesi kişiden kişiye değişebilir; bu yüzden A öznel bir yargıdır. Diğer cümlelerde gözlenebilir ya da doğrulanabilir bilgiler verilmiştir." },
  { id: "extra-tr-019", grade: "8. sınıf", subject: "Türkçe", topic: "Yazım kuralları - büyük harfler", difficulty: "Kolay", question: "Aşağıdaki cümlelerin hangisinde büyük harflerin kullanımı doğrudur?", options: [{ id: "A", text: "Ankara Kalesi'ni geçen yaz gezdik." }, { id: "B", text: "Ankara kalesi'ni geçen yaz gezdik." }, { id: "C", text: "ankara Kalesi'ni geçen yaz gezdik." }, { id: "D", text: "Ankara Kalesi'ni Geçen Yaz gezdik." }], answer: "A", explanation: "Özel ad olan “Ankara” ve tarihî yapı adı “Ankara Kalesi” büyük harfle başlar; özel ada gelen çekim eki kesme işaretiyle ayrılır. Cümle içindeki “geçen yaz” ise özel ad olmadığından küçük harfle yazılır." },
  { id: "extra-tr-020", grade: "8. sınıf", subject: "Türkçe", topic: "Noktalama - soru işareti", difficulty: "Kolay", question: "Soru anlamı taşıyan cümlenin sonuna hangi işaret getirilmelidir?", options: [{ id: "A", text: "Yarınki geziye kimler katılacak?" }, { id: "B", text: "Yarınki geziye kimler katılacak." }, { id: "C", text: "Yarınki geziye kimler katılacak!" }, { id: "D", text: "Yarınki geziye kimler katılacak," }], answer: "A", explanation: "Cümlede “kimler katılacak” sorusu sorulduğundan sonuna soru işareti getirilir. Nokta bildirme cümlelerinde, ünlem şaşma veya seslenme gibi duygularda, virgül ise cümle içi duraklarda kullanılır." },
{
    id: "extra-mat-001",
    grade: "8. sınıf",
    subject: "Matematik",
    topic: "Üslü ifadeler",
    difficulty: "Kolay",
    question: "3⁴ ÷ 3² işleminin sonucu kaçtır?",
    options: [
      { id: "A", text: "9" },
      { id: "B", text: "6" },
      { id: "C", text: "27" },
      { id: "D", text: "81" }
    ],
    answer: "A",
    explanation: "Aynı tabanlı üslü ifadeler bölünürken üsler çıkarılır: 3⁴ ÷ 3² = 3⁽⁴⁻²⁾ = 3². 3² = 9 olduğundan sonuç 9'dur."
  },
  {
    id: "extra-mat-002",
    grade: "8. sınıf",
    subject: "Matematik",
    topic: "Bilimsel gösterim",
    difficulty: "Orta",
    question: "0,000072 sayısının bilimsel gösterimi aşağıdakilerden hangisidir?",
    options: [
      { id: "A", text: "7,2 × 10⁻⁵" },
      { id: "B", text: "7,2 × 10⁻⁴" },
      { id: "C", text: "72 × 10⁻⁵" },
      { id: "D", text: "0,72 × 10⁻⁴" }
    ],
    answer: "A",
    explanation: "Bilimsel gösterimde ilk çarpan 1 ile 10 arasında olmalıdır; bu nedenle virgül 7,2 elde edilecek biçimde kaydırılır. Virgül sola 5 basamak kaydığı için sayı 7,2 × 10⁻⁵ olur."
  },
  {
    id: "extra-mat-003",
    grade: "8. sınıf",
    subject: "Matematik",
    topic: "Kareköklü ifadeler",
    difficulty: "Orta",
    question: "√180 ifadesinin en sade biçimi hangisidir?",
    options: [
      { id: "A", text: "6√5" },
      { id: "B", text: "9√2" },
      { id: "C", text: "3√20" },
      { id: "D", text: "5√6" }
    ],
    answer: "A",
    explanation: "180 sayısını tam kare çarpan ve kalan çarpan biçiminde 36 × 5 olarak yazarız. Buna göre √180 = √36 × √5 = 6√5 olur."
  },
  {
    id: "extra-mat-004",
    grade: "8. sınıf",
    subject: "Matematik",
    topic: "Kareköklü ifadelerde karşılaştırma",
    difficulty: "Orta",
    question: "Aşağıdaki sayılardan hangisi 8 ile 9 arasındadır?",
    options: [
      { id: "A", text: "√72" },
      { id: "B", text: "√64" },
      { id: "C", text: "√81" },
      { id: "D", text: "√90" }
    ],
    answer: "A",
    explanation: "8² = 64 ve 9² = 81 olduğundan, bu iki sayı arasındaki bir sayının karekökü 8 ile 9 arasında olur. 64 < 72 < 81 olduğuna göre √72 istenen aralıktadır."
  },
  {
    id: "extra-mat-005",
    grade: "8. sınıf",
    subject: "Matematik",
    topic: "EBOB",
    difficulty: "Kolay",
    question: "84 ve 126 sayılarının en büyük ortak böleni (EBOB) kaçtır?",
    options: [
      { id: "A", text: "42" },
      { id: "B", text: "21" },
      { id: "C", text: "14" },
      { id: "D", text: "252" }
    ],
    answer: "A",
    explanation: "84 = 2 × 42 ve 126 = 3 × 42 olduğundan 42 her iki sayıyı da böler. Ortak asal çarpanların en küçük üsleri alındığında da EBOB 2 × 3 × 7 = 42 bulunur."
  },
  {
    id: "extra-mat-006",
    grade: "8. sınıf",
    subject: "Matematik",
    topic: "EKOK",
    difficulty: "Orta",
    question: "Bir duraktan 18 dakikada bir ve 24 dakikada bir geçen iki otobüs saat 08.00'de birlikte geçiyor. Otobüsler bundan sonra ilk kez kaç dakika sonra yeniden birlikte geçer?",
    options: [
      { id: "A", text: "72 dakika" },
      { id: "B", text: "42 dakika" },
      { id: "C", text: "54 dakika" },
      { id: "D", text: "432 dakika" }
    ],
    answer: "A",
    explanation: "Birlikte geçiş süresini bulmak için 18 ve 24'ün en küçük ortak katını hesaplarız. 18 = 2 × 3², 24 = 2³ × 3 olduğundan EKOK = 2³ × 3² = 72 dakikadır."
  },
  {
    id: "extra-mat-007",
    grade: "8. sınıf",
    subject: "Matematik",
    topic: "Birinci dereceden denklemler",
    difficulty: "Kolay",
    question: "3(2x − 1) = 27 denklemini sağlayan x kaçtır?",
    options: [
      { id: "A", text: "5" },
      { id: "B", text: "4" },
      { id: "C", text: "6" },
      { id: "D", text: "9" }
    ],
    answer: "A",
    explanation: "Önce denklemin iki tarafını 3'e böleriz ve 2x − 1 = 9 elde ederiz. Her iki tarafa 1 ekleyip 2'ye böldüğümüzde x = 5 bulunur."
  },
  {
    id: "extra-mat-008",
    grade: "8. sınıf",
    subject: "Matematik",
    topic: "Denklem kurma",
    difficulty: "Orta",
    question: "Bir defterin fiyatı x TL'dir. 2 defter ve 3 TL'lik bir kalem için toplam 31 TL ödendiğine göre bir defter kaç TL'dir?",
    options: [
      { id: "A", text: "14 TL" },
      { id: "B", text: "13 TL" },
      { id: "C", text: "15 TL" },
      { id: "D", text: "17 TL" }
    ],
    answer: "A",
    explanation: "Alışveriş toplamı için 2x + 3 = 31 denklemini kurarız. 3 TL'yi çıkardıktan sonra 28'i 2'ye böleriz; bir defter 14 TL'dir."
  },
  {
    id: "extra-mat-009",
    grade: "8. sınıf",
    subject: "Matematik",
    topic: "Eşitsizlikler",
    difficulty: "Orta",
    question: "4x − 7 < 13 eşitsizliğinin çözüm kümesi aşağıdakilerden hangisidir?",
    options: [
      { id: "A", text: "x < 5" },
      { id: "B", text: "x > 5" },
      { id: "C", text: "x < 3" },
      { id: "D", text: "x > 3" }
    ],
    answer: "A",
    explanation: "Her iki tarafa 7 eklediğimizde 4x < 20 olur. Her iki tarafı pozitif 4'e böldüğümüzde eşitsizlik yönü değişmez ve x < 5 elde edilir."
  },
  {
    id: "extra-mat-010",
    grade: "8. sınıf",
    subject: "Matematik",
    topic: "Olasılık",
    difficulty: "Kolay",
    question: "Bir torbada özdeş büyüklükte 5 kırmızı, 3 mavi ve 4 beyaz bilye vardır. Torbadan rastgele çekilen bir bilyenin mavi olma olasılığı kaçtır?",
    options: [
      { id: "A", text: "1/4" },
      { id: "B", text: "1/3" },
      { id: "C", text: "3/5" },
      { id: "D", text: "3/8" }
    ],
    answer: "A",
    explanation: "Torbada toplam 5 + 3 + 4 = 12 bilye bulunur ve bunların 3 tanesi mavidir. Mavi gelme olasılığı 3/12 = 1/4 olur."
  },
  {
    id: "extra-mat-011",
    grade: "8. sınıf",
    subject: "Matematik",
    topic: "Veri analizi — ortanca",
    difficulty: "Kolay",
    question: "4, 7, 7, 9, 13 veri grubunun ortancası kaçtır?",
    options: [
      { id: "A", text: "7" },
      { id: "B", text: "8" },
      { id: "C", text: "9" },
      { id: "D", text: "4" }
    ],
    answer: "A",
    explanation: "Veriler küçükten büyüğe sıralandığında 4, 7, 7, 9, 13 biçimindedir. Beş veri olduğundan ortadaki, yani üçüncü değer ortancadır ve 7'dir."
  },
  {
    id: "extra-mat-012",
    grade: "8. sınıf",
    subject: "Matematik",
    topic: "Veri analizi — aritmetik ortalama",
    difficulty: "Orta",
    question: "8, 11, 13 ve x sayılarının aritmetik ortalaması 12 olduğuna göre x kaçtır?",
    options: [
      { id: "A", text: "16" },
      { id: "B", text: "14" },
      { id: "C", text: "15" },
      { id: "D", text: "18" }
    ],
    answer: "A",
    explanation: "Dört sayının ortalaması 12 ise sayıların toplamı 4 × 12 = 48 olmalıdır. Bilinen sayıların toplamı 8 + 11 + 13 = 32 olduğundan x = 48 − 32 = 16'dır."
  },
  {
    id: "extra-mat-013",
    grade: "8. sınıf",
    subject: "Matematik",
    topic: "Üçgende iç açılar",
    difficulty: "Kolay",
    question: "Bir üçgenin iki iç açısı 42° ve 68° olduğuna göre üçüncü iç açısı kaç derecedir?",
    options: [
      { id: "A", text: "70°" },
      { id: "B", text: "68°" },
      { id: "C", text: "72°" },
      { id: "D", text: "110°" }
    ],
    answer: "A",
    explanation: "Üçgenin iç açılarının ölçüleri toplamı 180°'dir. Üçüncü açı 180° − 42° − 68° = 70° olur."
  },
  {
    id: "extra-mat-014",
    grade: "8. sınıf",
    subject: "Matematik",
    topic: "İkizkenar üçgen",
    difficulty: "Orta",
    question: "Tepe açısı 40° olan bir ikizkenar üçgende taban açılarından her biri kaç derecedir?",
    options: [
      { id: "A", text: "70°" },
      { id: "B", text: "40°" },
      { id: "C", text: "80°" },
      { id: "D", text: "140°" }
    ],
    answer: "A",
    explanation: "İkizkenar üçgende taban açıları eşittir. Bu iki açının toplamı 180° − 40° = 140° olduğundan her biri 140° ÷ 2 = 70° olur."
  },
  {
    id: "extra-mat-015",
    grade: "8. sınıf",
    subject: "Matematik",
    topic: "Üçgen eşitsizliği",
    difficulty: "Zor",
    question: "Kenar uzunlukları 5 cm, 8 cm ve tam sayı olan bir üçgenin üçüncü kenarı kaç farklı değer alabilir?",
    options: [
      { id: "A", text: "9" },
      { id: "B", text: "8" },
      { id: "C", text: "10" },
      { id: "D", text: "12" }
    ],
    answer: "A",
    explanation: "Üçgen eşitsizliğine göre üçüncü kenar x için |8 − 5| < x < 8 + 5, yani 3 < x < 13 olmalıdır. Bu aralıktaki tam sayılar 4, 5, 6, 7, 8, 9, 10, 11 ve 12 olduğundan 9 değer vardır."
  },
  {
    id: "extra-mat-016",
    grade: "8. sınıf",
    subject: "Matematik",
    topic: "Öteleme dönüşümü",
    difficulty: "Orta",
    question: "Koordinat düzlemindeki P(−2, 3) noktası 4 birim sağa ve 2 birim aşağı öteleniyor. P noktasının görüntüsünün koordinatları nedir?",
    options: [
      { id: "A", text: "(2, 1)" },
      { id: "B", text: "(−6, 1)" },
      { id: "C", text: "(2, 5)" },
      { id: "D", text: "(−2, 1)" }
    ],
    answer: "A",
    explanation: "Sağa 4 birim öteleme x koordinatına 4 ekler: −2 + 4 = 2. Aşağı 2 birim öteleme y koordinatından 2 çıkarır: 3 − 2 = 1; görüntü (2, 1)'dir."
  },
  {
    id: "extra-mat-017",
    grade: "8. sınıf",
    subject: "Matematik",
    topic: "Yansıma dönüşümü",
    difficulty: "Kolay",
    question: "P(3, −5) noktası x eksenine göre yansıtıldığında görüntüsünün koordinatları ne olur?",
    options: [
      { id: "A", text: "(3, 5)" },
      { id: "B", text: "(−3, −5)" },
      { id: "C", text: "(−3, 5)" },
      { id: "D", text: "(3, −5)" }
    ],
    answer: "A",
    explanation: "Bir nokta x eksenine göre yansıtıldığında x koordinatı aynı kalır, y koordinatının işareti değişir. Bu nedenle (3, −5) noktası (3, 5) noktasına dönüşür."
  },
  {
    id: "extra-mat-018",
    grade: "8. sınıf",
    subject: "Matematik",
    topic: "Cebirsel ifadelerde işlemler",
    difficulty: "Orta",
    question: "3(2x − 4) − 2(x + 1) ifadesinin sadeleştirilmiş biçimi hangisidir?",
    options: [
      { id: "A", text: "4x − 14" },
      { id: "B", text: "4x − 10" },
      { id: "C", text: "8x − 14" },
      { id: "D", text: "4x − 2" }
    ],
    answer: "A",
    explanation: "Parantezleri dağıtarak açarsak 3(2x − 4) − 2(x + 1) = 6x − 12 − 2x − 2 olur. Benzer terimleri topladığımızda 4x − 14 elde edilir."
  },
  {
    id: "extra-mat-019",
    grade: "8. sınıf",
    subject: "Matematik",
    topic: "Özdeşlikler ve çarpanlara ayırma",
    difficulty: "Orta",
    question: "x² − 49 ifadesinin çarpanlarına ayrılmış biçimi hangisidir?",
    options: [
      { id: "A", text: "(x − 7)(x + 7)" },
      { id: "B", text: "(x − 7)²" },
      { id: "C", text: "(x + 7)²" },
      { id: "D", text: "x(x − 49)" }
    ],
    answer: "A",
    explanation: "49 = 7² olduğundan ifade iki kare farkı özdeşliğine uyar: a² − b² = (a − b)(a + b). Burada a = x ve b = 7 alırsak x² − 49 = (x − 7)(x + 7) olur."
  },
  {
    id: "extra-mat-020",
    grade: "8. sınıf",
    subject: "Matematik",
    topic: "Kareköklü ifadelerde toplama ve sadeleştirme",
    difficulty: "Zor",
    question: "2√12 + √27 işleminin sonucu hangisidir?",
    options: [
      { id: "A", text: "7√3" },
      { id: "B", text: "5√3" },
      { id: "C", text: "7√6" },
      { id: "D", text: "√39" }
    ],
    answer: "A",
    explanation: "√12 = 2√3 olduğundan 2√12 = 4√3 olur; ayrıca √27 = 3√3'tür. Benzer köklü terimleri toplarsak 4√3 + 3√3 = 7√3 bulunur."
  },
{ id:"extra-fen-001", grade:"8. sınıf", subject:"Fen Bilimleri", topic:"Mevsimler ve iklim", difficulty:"Kolay", question:"Dünya'nın farklı yarım kürelerinde aynı tarihte farklı mevsimlerin yaşanmasının temel nedeni aşağıdakilerden hangisidir?", options:[{id:"A",text:"Dünya'nın ekseninin yörünge düzlemine eğik olması"},{id:"B",text:"Dünya'nın Güneş'e olan uzaklığının yıl boyunca değişmesi"},{id:"C",text:"Dünya'nın kendi ekseni etrafında dönmesi"},{id:"D",text:"Ay'ın Dünya çevresinde dolanması"}], answer:"A", explanation:"Eksen eğikliği nedeniyle yıl içinde yarım küreler Güneş ışınlarını farklı açılarla alır. Bu durum, mevsimlerin iki yarım kürede zıt zamanlarda yaşanmasına yol açar." },
  { id:"extra-fen-002", grade:"8. sınıf", subject:"Fen Bilimleri", topic:"Mevsimler ve iklim", difficulty:"Orta", question:"Bir bölgede uzun yıllar boyunca ölçülen sıcaklık ve yağış ortalamaları hangi kavramı tanımlar?", options:[{id:"A",text:"İklim"},{id:"B",text:"Hava olayı"},{id:"C",text:"Günlük hava durumu"},{id:"D",text:"Rüzgâr yönü"}], answer:"A", explanation:"İklim, bir yerde uzun yıllar boyunca gözlenen hava koşullarının ortalamasıdır. Hava durumu ise daha kısa süreli ve değişken atmosfer koşullarını anlatır." },
  { id:"extra-fen-003", grade:"8. sınıf", subject:"Fen Bilimleri", topic:"DNA ve genetik kod", difficulty:"Orta", question:"Bir DNA zincirinde adenin nükleotidinin karşısına hangi nükleotid gelir?", options:[{id:"A",text:"Timin"},{id:"B",text:"Guanin"},{id:"C",text:"Sitozin"},{id:"D",text:"Adenin"}], answer:"A", explanation:"DNA'da adenin timinle, guanin ise sitozinle eşleşir. Bu eşleşme kuralı DNA'nın iki zincirinin tamamlayıcılığını sağlar." },
  { id:"extra-fen-004", grade:"8. sınıf", subject:"Fen Bilimleri", topic:"DNA ve genetik kod", difficulty:"Kolay", question:"DNA'nın belirli bir özelliğin oluşumuyla ilgili anlamlı görev birimi aşağıdakilerden hangisidir?", options:[{id:"A",text:"Gen"},{id:"B",text:"Hücre zarı"},{id:"C",text:"Organ"},{id:"D",text:"Doku"}], answer:"A", explanation:"Gen, DNA üzerinde belirli bir özelliğin oluşumuyla ilgili bilgi taşıyan bölümdür. Hücre zarı, organ ve doku farklı yapı düzeyleridir; DNA'nın bilgi birimi değildir." },
  { id:"extra-fen-005", grade:"8. sınıf", subject:"Fen Bilimleri", topic:"Mutasyon ve modifikasyon", difficulty:"Zor", question:"Güneşte uzun süre kalan bir kişinin ten renginin koyulaşması, genetik yapısı değişmeden gerçekleşir. Bu değişim hangi kavrama örnektir?", options:[{id:"A",text:"Modifikasyon"},{id:"B",text:"Mutasyon"},{id:"C",text:"Adaptasyon"},{id:"D",text:"Doğal seçilim"}], answer:"A", explanation:"Modifikasyon, çevre etkisiyle oluşan ve kalıtsal olmayan özellik değişikliğidir. Güneş ışığı ten rengini etkiler ancak kişinin DNA dizisini değiştirmez." },
  { id:"extra-fen-006", grade:"8. sınıf", subject:"Fen Bilimleri", topic:"Katı basıncı", difficulty:"Orta", question:"Ağırlığı 120 N olan bir cisim, yere 4 m²'lik yüzeyiyle temas ediyor. Cismin zemine uyguladığı basınç kaç Pa'dır?", options:[{id:"A",text:"30"},{id:"B",text:"116"},{id:"C",text:"124"},{id:"D",text:"480"}], answer:"A", explanation:"Basınç, kuvvetin temas alanına bölünmesiyle bulunur: 120 N ÷ 4 m² = 30 Pa. Kuvveti alanla çarpmak basınç hesabı değildir." },
  { id:"extra-fen-007", grade:"8. sınıf", subject:"Fen Bilimleri", topic:"Katı basıncı", difficulty:"Kolay", question:"Aynı ağırlıktaki bir tuğla, yere farklı yüzeyleri üzerinde konulduğunda hangi durumda zemine uyguladığı katı basıncı en büyük olur?", options:[{id:"A",text:"En küçük yüzey alanı üzerinde durduğunda"},{id:"B",text:"En büyük yüzey alanı üzerinde durduğunda"},{id:"C",text:"Hangi yüzeyi üzerinde durursa dursun"},{id:"D",text:"Yere temas etmediğinde"}], answer:"A", explanation:"Ağırlık aynı kaldığında temas alanı küçüldükçe basınç artar. Bu nedenle tuğlanın en küçük yüzeyi üzerinde durması basıncı en büyük yapar." },
  { id:"extra-fen-008", grade:"8. sınıf", subject:"Fen Bilimleri", topic:"Sıvı basıncı", difficulty:"Orta", question:"İçinde su bulunan bir kapta, aynı düşey doğrultuda bulunan K ve L noktalarından K daha derindedir. Sıvının K noktasındaki basıncı için hangisi doğrudur?", options:[{id:"A",text:"K noktasında daha büyüktür"},{id:"B",text:"K noktasında daha küçüktür"},{id:"C",text:"İki noktada kesinlikle sıfırdır"},{id:"D",text:"Yalnız kabın şekline bağlıdır"}], answer:"A", explanation:"Sıvı basıncı sıvı içinde derinlik arttıkça artar. Aynı sıvıda daha derinde bulunan K noktasındaki basınç bu nedenle daha büyüktür." },
  { id:"extra-fen-009", grade:"8. sınıf", subject:"Fen Bilimleri", topic:"Periyodik sistem", difficulty:"Kolay", question:"Periyodik tabloda aynı grupta bulunan elementlerin benzer özellik göstermesinin temel nedeni nedir?", options:[{id:"A",text:"Son katmanlarındaki elektron sayılarının aynı olması"},{id:"B",text:"Atom numaralarının aynı olması"},{id:"C",text:"Kütle numaralarının aynı olması"},{id:"D",text:"Aynı fiziksel hâlde bulunmaları"}], answer:"A", explanation:"Aynı gruptaki elementlerin son katman elektron sayıları aynıdır ve bu, kimyasal özelliklerinin benzer olmasına katkı sağlar. Atom numarası her element için farklıdır." },
  { id:"extra-fen-010", grade:"8. sınıf", subject:"Fen Bilimleri", topic:"Asitler ve bazlar", difficulty:"Kolay", question:"Mavi turnusol kâğıdını kırmızıya çeviren çözelti hangi özelliği gösterir?", options:[{id:"A",text:"Asidik"},{id:"B",text:"Bazik"},{id:"C",text:"Nötr"},{id:"D",text:"Saf su olmak zorunda"}], answer:"A", explanation:"Asitler mavi turnusol kâğıdını kırmızıya çevirir. Bazlar kırmızı turnusolü maviye çevirirken nötr çözeltiler turnusol rengini değiştirmez." },
  { id:"extra-fen-011", grade:"8. sınıf", subject:"Fen Bilimleri", topic:"Fiziksel ve kimyasal değişimler", difficulty:"Orta", question:"Aşağıdaki olaylardan hangisinde yeni bir madde oluşur?", options:[{id:"A",text:"Demirin paslanması"},{id:"B",text:"Buzun erimesi"},{id:"C",text:"Camın kırılması"},{id:"D",text:"Şekerin suda çözünmesi"}], answer:"A", explanation:"Demirin paslanmasında demir, oksijenle tepkimeye girerek yeni maddeler oluşturur; bu kimyasal değişimdir. Erime, kırılma ve çözünme yeni madde oluşumu gerektirmez." },
  { id:"extra-fen-012", grade:"8. sınıf", subject:"Fen Bilimleri", topic:"Basit makineler", difficulty:"Orta", question:"Bir kaldıraçta yük kolu 20 cm, kuvvet kolu 60 cm'dir. Yük 90 N ise, sürtünme ihmal edildiğinde yükü dengelemek için gereken kuvvet kaç N'dir?", options:[{id:"A",text:"30"},{id:"B",text:"60"},{id:"C",text:"90"},{id:"D",text:"270"}], answer:"A", explanation:"Denge durumunda kuvvet × kuvvet kolu = yük × yük koludur: F × 60 = 90 × 20. Buradan F = 30 N bulunur." },
  { id:"extra-fen-013", grade:"8. sınıf", subject:"Fen Bilimleri", topic:"Basit makineler", difficulty:"Kolay", question:"Sabit makara kullanılarak bir yük yukarı çekiliyor. Sürtünme ihmal edilirse bu makaranın sağladığı temel kolaylık hangisidir?", options:[{id:"A",text:"Kuvvetin yönünü değiştirmek"},{id:"B",text:"Gerekli kuvveti yarıya indirmek"},{id:"C",text:"Yükün ağırlığını azaltmak"},{id:"D",text:"Yapılan işi azaltmak"}], answer:"A", explanation:"Sabit makara kuvvetin yönünü değiştirebilir; ideal durumda kuvvet kazancı sağlamaz. Yükü kaldırmak için gereken iş de azalmaz." },
  { id:"extra-fen-014", grade:"8. sınıf", subject:"Fen Bilimleri", topic:"Basit makineler", difficulty:"Orta", question:"Bir öğrenci aynı yükü daha uzun bir eğik düzlem boyunca daha az kuvvet uygulayarak yukarı çıkarıyor. Bu düzlem için hangisi doğrudur?", options:[{id:"A",text:"Kuvvetten kazanç sağlarken yoldan kayıp sağlar"},{id:"B",text:"Hem kuvvetten hem yoldan kazanç sağlar"},{id:"C",text:"Yükün ağırlığını azaltır"},{id:"D",text:"Sürtünme varsa yapılan işi kesinlikle sıfırlar"}], answer:"A", explanation:"Eğik düzlemde yol uzadıkça yükü çıkarmak için gereken kuvvet azalabilir. Basit makinelerde kuvvet kazancı, yoldan kayıp ile dengelenir." },
  { id:"extra-fen-015", grade:"8. sınıf", subject:"Fen Bilimleri", topic:"Enerji dönüşümleri", difficulty:"Kolay", question:"Pillerle çalışan bir el feneri yanarken gerçekleşen temel enerji dönüşüm sırası hangisidir?", options:[{id:"A",text:"Kimyasal enerji → elektrik enerjisi → ışık ve ısı enerjisi"},{id:"B",text:"Işık enerjisi → ses enerjisi → kimyasal enerji"},{id:"C",text:"Isı enerjisi → nükleer enerji → elektrik enerjisi"},{id:"D",text:"Hareket enerjisi → kimyasal enerji → ses enerjisi"}], answer:"A", explanation:"Pildeki kimyasal enerji devrede elektrik enerjisine dönüşür. Ampul veya LED bu enerjinin bir bölümünü ışığa, bir bölümünü ısıya dönüştürür." },
  { id:"extra-fen-016", grade:"8. sınıf", subject:"Fen Bilimleri", topic:"Enerji dönüşümleri", difficulty:"Orta", question:"Bir hidroelektrik santralinde barajda yüksekte tutulan suyun enerjisi türbin ve jeneratör aracılığıyla öncelikle hangi enerjiye dönüştürülür?", options:[{id:"A",text:"Elektrik enerjisine"},{id:"B",text:"Kimyasal enerjiye"},{id:"C",text:"Işık enerjisine"},{id:"D",text:"Nükleer enerjiye"}], answer:"A", explanation:"Yüksekteki su hareket ederken türbini döndürür ve jeneratör elektrik enerjisi üretir. Bu süreçte suyun potansiyel enerjisi önce hareket enerjisine, ardından elektrik enerjisine dönüşür." },
  { id:"extra-fen-017", grade:"8. sınıf", subject:"Fen Bilimleri", topic:"Elektrik yükleri", difficulty:"Kolay", question:"Pozitif yüklü bir cisim ile negatif yüklü bir cisim birbirine yaklaştırılırsa aralarındaki elektriksel etkileşim nasıl olur?", options:[{id:"A",text:"Birbirlerini çekerler"},{id:"B",text:"Birbirlerini iterler"},{id:"C",text:"Etkileşmezler"},{id:"D",text:"İkisi de nötr hâle gelir"}], answer:"A", explanation:"Zıt elektrik yükleri birbirini çeker, aynı tür yükler ise birbirini iter. Yaklaştırmak tek başına cisimlerin yüklerini nötrleştirmez." },
  { id:"extra-fen-018", grade:"8. sınıf", subject:"Fen Bilimleri", topic:"Elektrik yükleri", difficulty:"Orta", question:"Nötr bir cisim, negatif yüklü bir çubuğa dokundurulmadan yaklaştırıldığında nötr cisimde yüklerin yer değiştirmesine ne ad verilir?", options:[{id:"A",text:"Etki ile elektriklenme"},{id:"B",text:"Sürtünme ile elektriklenme"},{id:"C",text:"Dokunma ile elektriklenme"},{id:"D",text:"Erime"}], answer:"A", explanation:"Yüklü cisim yaklaştırıldığında nötr cismin içindeki yükler yeniden dağılabilir; bu etki ile elektriklenmedir. Cisimler dokunmadığı için yük aktarımı gerçekleşmez." },
  { id:"extra-fen-019", grade:"8. sınıf", subject:"Fen Bilimleri", topic:"Elektrik yükleri", difficulty:"Zor", question:"Başlangıçta nötr bir cisim sürtünme sonucunda elektron kazanıyor. Bu cismin son yük durumu nasıl olur?", options:[{id:"A",text:"Negatif yüklü olur"},{id:"B",text:"Pozitif yüklü olur"},{id:"C",text:"Nötr kalır, çünkü proton sayısı değişmez"},{id:"D",text:"Hem pozitif hem negatif yükü yok olur"}], answer:"A", explanation:"Elektronlar negatif yüklüdür; elektron kazanan cismin negatif yük fazlası oluşur. Sürtünmeyle protonlar aktarılmaz, elektronlar cisimler arasında geçiş yapar." },
  { id:"extra-fen-020", grade:"8. sınıf", subject:"Fen Bilimleri", topic:"Madde ve endüstri", difficulty:"Orta", question:"Bir öğrenci, bir maddenin asit mi baz mı olduğunu anlamak için laboratuvarda aşağıdakilerden hangisini kullanmalıdır?", options:[{id:"A",text:"Uygun bir asit-baz belirteci"},{id:"B",text:"Maddenin tadına bakmayı"},{id:"C",text:"Maddeyi çıplak elle yoklamayı"},{id:"D",text:"Maddenin rengini tek başına değerlendirmeyi"}], answer:"A", explanation:"Turnusol kâğıdı gibi asit-baz belirteçleri çözeltilerin özelliğini güvenli ve gözlenebilir biçimde ayırt etmeye yardım eder. Laboratuvar maddelerinin tadına bakmak veya çıplak elle dokunmak tehlikelidir; renk tek başına kesin ölçüt değildir." },
{
    id: "extra-sos-001",
    grade: "8. sınıf",
    subject: "İnkılap Tarihi",
    topic: "Amasya Genelgesi",
    difficulty: "Kolay",
    question: "Amasya Genelgesi'nde yer alan “Milletin bağımsızlığını yine milletin azim ve kararı kurtaracaktır.” kararı, Millî Mücadele'nin hangi yönünü vurgular?",
    options: [
      { id: "A", text: "Kurtuluş mücadelesinde millet iradesinin belirleyici olacağını" },
      { id: "B", text: "Saltanat yönetiminin güçlendirilmesi gerektiğini" },
      { id: "C", text: "Mücadelenin yalnızca askerî yöntemlerle yürütüleceğini" },
      { id: "D", text: "İtilaf Devletleri'nin desteğinin alınacağını" }
    ],
    answer: "A",
    explanation: "Bu karar, bağımsızlığın milletin kendi iradesi ve kararlılığıyla sağlanacağını belirtir. Millî egemenlik düşüncesinin Millî Mücadele dönemindeki önemli ifadelerindendir."
  },
  {
    id: "extra-sos-002",
    grade: "8. sınıf",
    subject: "İnkılap Tarihi",
    topic: "Erzurum ve Sivas kongreleri",
    difficulty: "Orta",
    question: "Erzurum Kongresi başlangıçta bölgesel amaçla toplanmasına rağmen hangi kararıyla bütün vatanı ilgilendiren bir nitelik kazanmıştır?",
    options: [
      { id: "A", text: "Vatan bir bütündür, parçalanamaz." },
      { id: "B", text: "Doğu illerinde bir Ermeni devleti kurulacaktır." },
      { id: "C", text: "İstanbul Hükûmeti'nin mandası kabul edilecektir." },
      { id: "D", text: "Yalnızca Doğu Anadolu'daki cemiyetler kapatılacaktır." }
    ],
    answer: "A",
    explanation: "“Vatan bir bütündür, parçalanamaz.” kararı ülkenin tamamının bağımsızlığının korunmasını hedefler. Bu nedenle Erzurum Kongresi bölgesel toplanmış olsa da ulusal kararlar almıştır."
  },
  {
    id: "extra-sos-003",
    grade: "8. sınıf",
    subject: "İnkılap Tarihi",
    topic: "Türkiye Büyük Millet Meclisinin açılması",
    difficulty: "Kolay",
    question: "Türkiye Büyük Millet Meclisi hangi tarihte açılmıştır?",
    options: [
      { id: "A", text: "23 Nisan 1920" },
      { id: "B", text: "19 Mayıs 1919" },
      { id: "C", text: "30 Ağustos 1922" },
      { id: "D", text: "29 Ekim 1923" }
    ],
    answer: "A",
    explanation: "Türkiye Büyük Millet Meclisi, Ankara'da 23 Nisan 1920'de açılmıştır. Açılışıyla millî iradeyi temsil eden yeni bir yönetim merkezi oluşturulmuştur."
  },
  {
    id: "extra-sos-004",
    grade: "8. sınıf",
    subject: "İnkılap Tarihi",
    topic: "Doğu Cephesi ve Gümrü Antlaşması",
    difficulty: "Orta",
    question: "Türkiye Büyük Millet Meclisinin imzaladığı ilk antlaşma olan Gümrü Antlaşması, hangi cephedeki mücadele sonunda Ermenistan ile yapılmıştır?",
    options: [
      { id: "A", text: "Doğu Cephesi" },
      { id: "B", text: "Batı Cephesi" },
      { id: "C", text: "Güney Cephesi" },
      { id: "D", text: "Çanakkale Cephesi" }
    ],
    answer: "A",
    explanation: "Gümrü Antlaşması, Doğu Cephesi'ndeki başarıların ardından 3 Aralık 1920'de Ermenistan ile imzalanmıştır. TBMM'nin imzaladığı ilk antlaşma olması bakımından önem taşır."
  },
  {
    id: "extra-sos-005",
    grade: "8. sınıf",
    subject: "İnkılap Tarihi",
    topic: "Güney Cephesi ve Ankara Antlaşması",
    difficulty: "Orta",
    question: "20 Ekim 1921'de Fransa ile imzalanan Ankara Antlaşması'nın Millî Mücadele açısından doğrudan sonucu aşağıdakilerden hangisidir?",
    options: [
      { id: "A", text: "Güney Cephesi'ndeki çatışmaların sona ermesi" },
      { id: "B", text: "İtilaf Devletleri'nin İstanbul'u boşaltması" },
      { id: "C", text: "Yunan ordusunun Anadolu'dan çekilmesi" },
      { id: "D", text: "Boğazların yönetiminin tamamen Türkiye'ye bırakılması" }
    ],
    answer: "A",
    explanation: "Ankara Antlaşması'yla Fransa, güneydeki kuvvetlerini çekmeyi kabul etmiş ve Güney Cephesi kapanmıştır. Bu gelişme, Batı Cephesi'ne daha fazla kaynak ayrılmasını sağlamıştır."
  },
  {
    id: "extra-sos-006",
    grade: "8. sınıf",
    subject: "İnkılap Tarihi",
    topic: "Mudanya Ateşkes Antlaşması",
    difficulty: "Orta",
    question: "Mudanya Ateşkes Antlaşması'nın ardından Doğu Trakya, Türk ordusu ile Yunan ordusu arasında yeni bir savaş yaşanmadan hangi yolla Türkiye'ye bırakılmıştır?",
    options: [
      { id: "A", text: "Ateşkes hükümleri doğrultusunda teslim edilerek" },
      { id: "B", text: "Lozan'da yapılan nüfus mübadelesiyle" },
      { id: "C", text: "Gümrü Antlaşması'nın uygulanmasıyla" },
      { id: "D", text: "Balkan Antantı'nın kararıyla" }
    ],
    answer: "A",
    explanation: "Mudanya Ateşkes Antlaşması, Doğu Trakya'nın Yunan kuvvetleri çekildikten sonra Türk yönetimine geçmesini öngörmüştür. Böylece bölge savaş yapılmadan teslim alınmıştır."
  },
  {
    id: "extra-sos-007",
    grade: "8. sınıf",
    subject: "İnkılap Tarihi",
    topic: "Lozan Barış Antlaşması",
    difficulty: "Kolay",
    question: "Lozan Barış Antlaşması'nda kapitülasyonlarla ilgili hangi karar alınmıştır?",
    options: [
      { id: "A", text: "Kapitülasyonlar tamamen kaldırılmıştır." },
      { id: "B", text: "Kapitülasyonlar yalnızca Fransa'ya bırakılmıştır." },
      { id: "C", text: "Kapitülasyonların süresi on yıl uzatılmıştır." },
      { id: "D", text: "Kapitülasyonlar Boğazlar Komisyonuna devredilmiştir." }
    ],
    answer: "A",
    explanation: "Lozan Barış Antlaşması'yla kapitülasyonlar tamamen kaldırılmıştır. Böylece Türkiye'nin ekonomik ve hukuki bağımsızlığının önündeki önemli engellerden biri sona ermiştir."
  },
  {
    id: "extra-sos-008",
    grade: "8. sınıf",
    subject: "İnkılap Tarihi",
    topic: "Eğitim ve öğretim alanındaki inkılaplar",
    difficulty: "Kolay",
    question: "3 Mart 1924'te kabul edilen Tevhid-i Tedrisat Kanunu'nun temel amacı nedir?",
    options: [
      { id: "A", text: "Eğitim kurumlarını Millî Eğitim Bakanlığına bağlayarak öğretimde birliği sağlamak" },
      { id: "B", text: "Ülkedeki bütün okulları yabancı devletlere devretmek" },
      { id: "C", text: "Üniversitelerin tümünü kapatmak" },
      { id: "D", text: "Eğitim hizmetini yalnızca yerel yönetimlere bırakmak" }
    ],
    answer: "A",
    explanation: "Tevhid-i Tedrisat Kanunu, eğitim kurumlarını Millî Eğitim Bakanlığına bağlamıştır. Böylece eğitim ve öğretimde birlik sağlanması amaçlanmıştır."
  },
  {
    id: "extra-sos-009",
    grade: "8. sınıf",
    subject: "İnkılap Tarihi",
    topic: "Hukuk alanındaki inkılaplar",
    difficulty: "Orta",
    question: "1926'da kabul edilen Türk Medeni Kanunu ile aşağıdakilerden hangisi gerçekleştirilmiştir?",
    options: [
      { id: "A", text: "Aile ve kişiler hukuku alanında kadın ve erkek için eşit haklar yönünde düzenlemeler yapılması" },
      { id: "B", text: "Saltanat yönetiminin yeniden kurulması" },
      { id: "C", text: "Kapitülasyonların yeniden yürürlüğe konması" },
      { id: "D", text: "Eğitim kurumlarının tek çatı altında toplanması" }
    ],
    answer: "A",
    explanation: "Türk Medeni Kanunu aile ve kişiler hukukunu çağdaş esaslara göre düzenlemiştir. Evlenme, boşanma ve miras gibi alanlarda kadınların hukuki durumunda önemli iyileşmeler sağlamıştır."
  },
  {
    id: "extra-sos-010",
    grade: "8. sınıf",
    subject: "İnkılap Tarihi",
    topic: "Atatürk ilkeleri: laiklik",
    difficulty: "Orta",
    question: "Devlet yönetiminde din kurallarının değil, aklın ve bilimin esas alınmasını savunan Atatürk ilkesi hangisidir?",
    options: [
      { id: "A", text: "Laiklik" },
      { id: "B", text: "Halkçılık" },
      { id: "C", text: "Devletçilik" },
      { id: "D", text: "Milliyetçilik" }
    ],
    answer: "A",
    explanation: "Laiklik, devlet düzeninin ve hukuk kurallarının akıl ve bilimin rehberliğinde oluşturulmasını esas alır. Ayrıca din ve devlet işlerinin birbirinden ayrılmasını ifade eder."
  },
  {
    id: "extra-sos-011",
    grade: "8. sınıf",
    subject: "İnkılap Tarihi",
    topic: "Atatürk ilkeleri: devletçilik",
    difficulty: "Orta",
    question: "Özel girişimin yetersiz kaldığı alanlarda devletin ekonomik yatırımlar yapmasını öngören Atatürk ilkesi hangisidir?",
    options: [
      { id: "A", text: "Devletçilik" },
      { id: "B", text: "Cumhuriyetçilik" },
      { id: "C", text: "Laiklik" },
      { id: "D", text: "Halkçılık" }
    ],
    answer: "A",
    explanation: "Devletçilik, ekonomik kalkınmada özel girişimi temel almakla birlikte gerektiğinde devletin yatırımlara katılmasını öngörür. Bu ilke, özellikle özel sektörün tek başına gerçekleştiremediği yatırımlarda etkili olmuştur."
  },
  {
    id: "extra-sos-012",
    grade: "8. sınıf",
    subject: "İnkılap Tarihi",
    topic: "Kadınlara siyasi hakların verilmesi",
    difficulty: "Kolay",
    question: "Türk kadınları milletvekili seçme ve seçilme hakkını hangi yıl elde etmiştir?",
    options: [
      { id: "A", text: "1934" },
      { id: "B", text: "1923" },
      { id: "C", text: "1926" },
      { id: "D", text: "1930" }
    ],
    answer: "A",
    explanation: "Türk kadınlarına milletvekili seçme ve seçilme hakkı 1934'te tanınmıştır. Bu düzenlemenin ardından kadınlar 1935 genel seçimlerinde ilk kez milletvekili olarak Meclise girmiştir."
  },
  {
    id: "extra-sos-013",
    grade: "8. sınıf",
    subject: "İnkılap Tarihi",
    topic: "Montreux Boğazlar Sözleşmesi",
    difficulty: "Zor",
    question: "1936'da imzalanan Montreux Boğazlar Sözleşmesi'nin Türkiye açısından en önemli sonucu hangisidir?",
    options: [
      { id: "A", text: "Türkiye'nin Boğazlar üzerindeki egemenlik haklarını güçlendirmesi ve bölgeyi askerîleştirebilmesi" },
      { id: "B", text: "Boğazların yönetiminin Milletler Cemiyetine bırakılması" },
      { id: "C", text: "Kapitülasyonların yeniden uygulanmaya başlaması" },
      { id: "D", text: "Hatay'ın Türkiye'ye katılması" }
    ],
    answer: "A",
    explanation: "Montreux Boğazlar Sözleşmesi, Türkiye'nin Boğazlar üzerindeki denetimini artırmış ve Boğazları askerîleştirmesine imkân vermiştir. Bu sözleşmeyle Boğazlar Komisyonu kaldırılmıştır."
  },
  {
    id: "extra-sos-014",
    grade: "8. sınıf",
    subject: "İnkılap Tarihi",
    topic: "Balkan Antantı ve dış politika",
    difficulty: "Orta",
    question: "Türkiye'nin 1934'te Yunanistan, Yugoslavya ve Romanya ile birlikte imzaladığı Balkan Antantı'nın temel amacı nedir?",
    options: [
      { id: "A", text: "Balkan sınırlarını korumak ve bölgesel barışı desteklemek" },
      { id: "B", text: "Boğazları uluslararası bir yönetime devretmek" },
      { id: "C", text: "Osmanlı Devleti'ni yeniden kurmak" },
      { id: "D", text: "Türkiye'yi Milletler Cemiyetinden çıkarmak" }
    ],
    answer: "A",
    explanation: "Balkan Antantı, katılımcı devletlerin mevcut sınırlarını koruma ve bölgedeki barışı sürdürme amacı taşımıştır. Türkiye bu anlaşmayla Balkanlarda iş birliğine dayalı dış politikasını güçlendirmiştir."
  },
  {
    id: "extra-sos-015",
    grade: "8. sınıf",
    subject: "İnkılap Tarihi",
    topic: "Atatürk dönemi ve Hatay meselesi",
    difficulty: "Zor",
    question: "Hatay'ın Türkiye'ye katılması, Atatürk'ün 1938'deki ölümünden sonra hangi yılda gerçekleşmiştir?",
    options: [
      { id: "A", text: "1939" },
      { id: "B", text: "1936" },
      { id: "C", text: "1938" },
      { id: "D", text: "1945" }
    ],
    answer: "A",
    explanation: "Hatay, Atatürk'ün ölümünden sonra 1939'da yapılan halk oylamasının ardından Türkiye'ye katılmıştır. Atatürk döneminde Hatay meselesi diplomatik girişimlerle gündemde tutulmuş, katılma kararı daha sonra gerçekleşmiştir."
  },
{
    id: "extra-din-001",
    grade: "8. sınıf",
    subject: "Din Kültürü",
    topic: "Kader ve kaza",
    difficulty: "Kolay",
    question: "Bir öğrencinin sınavda başarılı olmak için düzenli çalışması, kader ve sorumluluk anlayışıyla nasıl açıklanır?",
    options: [
      { id: "A", text: "İnsan, iradesiyle çalışmayı seçer ve çabasının sonuçlarından sorumludur." },
      { id: "B", text: "Başarı yalnızca önceden belirlenmiştir; çalışmak sonucu etkilemez." },
      { id: "C", text: "İnsan hiçbir seçim yapamadığı için çalışıp çalışmaması önemli değildir." },
      { id: "D", text: "Çalışmak, Allah’ın takdirine güvenmemek anlamına gelir." }
    ],
    answer: "A",
    explanation: "İslam inancında insan, kendisine verilen irade ve imkânlarla seçim yapar. Çalışmak kişinin sorumluluğudur; sonucu ise Allah’ın bilgisi ve takdiri çerçevesinde gerçekleşir."
  },
  {
    id: "extra-din-002",
    grade: "8. sınıf",
    subject: "Din Kültürü",
    topic: "Kader ve kaza",
    difficulty: "Orta",
    question: "Aşağıdakilerden hangisi insanın iradesi dışında gerçekleşen bir duruma örnektir?",
    options: [
      { id: "A", text: "Bir kişinin doğduğu yer ve zaman" },
      { id: "B", text: "Bir öğrencinin ödevini zamanında yapması" },
      { id: "C", text: "Bir sürücünün trafik kurallarına uyması" },
      { id: "D", text: "Bir kişinin yardım etmeyi tercih etmesi" }
    ],
    answer: "A",
    explanation: "İnsan doğacağı yeri ve zamanı seçemez; bunlar iradesi dışında gerçekleşir. Ödev yapmak, kurallara uymak ve yardım etmek ise kişinin tercih ve davranışlarıyla ilgilidir."
  },
  {
    id: "extra-din-003",
    grade: "8. sınıf",
    subject: "Din Kültürü",
    topic: "Kader ve kaza",
    difficulty: "Zor",
    question: "Bir çiftçinin ürün elde etmek için toprağı işlemesi, sulama yapması ve ardından Allah’a güvenmesi hangi anlayışı en iyi ifade eder?",
    options: [
      { id: "A", text: "Önce gerekli tedbirleri almak, sonra sonucu Allah’a bırakmak" },
      { id: "B", text: "Hiç çaba göstermeden sonucun iyi olmasını beklemek" },
      { id: "C", text: "İnsanın bütün sonuçları tek başına belirlediğini düşünmek" },
      { id: "D", text: "Tedbir almanın tevekküle aykırı olduğunu kabul etmek" }
    ],
    answer: "A",
    explanation: "Tevekkül, çalışmayı ve gerekli tedbirleri terk etmek değildir. Çiftçi sorumluluğunu yerine getirir; kontrolü dışındaki sonuçlar için Allah’a güvenip dayanır."
  },
  {
    id: "extra-din-004",
    grade: "8. sınıf",
    subject: "Din Kültürü",
    topic: "Zekât ve sadaka",
    difficulty: "Kolay",
    question: "Zekâtın toplumsal dayanışmaya katkısı aşağıdakilerden hangisidir?",
    options: [
      { id: "A", text: "İhtiyaç sahiplerinin desteklenmesine ve paylaşma bilincinin gelişmesine katkı sağlar." },
      { id: "B", text: "İnsanların birbirine yardım etmesini gereksiz hâle getirir." },
      { id: "C", text: "Toplumda yalnızca zenginlerin sorumluluk üstlenmesini sağlar." },
      { id: "D", text: "İhtiyaç sahiplerini toplumdan uzaklaştırmayı amaçlar." }
    ],
    answer: "A",
    explanation: "Zekât, belirli şartları taşıyan Müslümanların mallarından ihtiyaç sahiplerine pay ayırmasını sağlayan bir ibadettir. Böylece yardımlaşma ve toplumsal dayanışma güçlenir."
  },
  {
    id: "extra-din-005",
    grade: "8. sınıf",
    subject: "Din Kültürü",
    topic: "Zekât ve sadaka",
    difficulty: "Orta",
    question: "Zekât ile sadaka arasındaki temel farkı doğru açıklayan seçenek hangisidir?",
    options: [
      { id: "A", text: "Zekât belirli şartları olan bir ibadettir; sadaka ise gönüllü yardımları da kapsar." },
      { id: "B", text: "Sadaka yalnızca zenginlere, zekât ise herkese verilir." },
      { id: "C", text: "Zekât sadece güzel söz söylemekten, sadaka ise yalnızca para vermekten ibarettir." },
      { id: "D", text: "Zekât ve sadaka aynı şartlara bağlı, birbirinden farksız ibadetlerdir." }
    ],
    answer: "A",
    explanation: "Zekât, dinen belirlenen şartlara ve ölçülere bağlı mali bir ibadettir. Sadaka ise maddi yardımın yanı sıra güzel söz ve iyilik gibi gönüllü davranışları da içerebilir."
  },
  {
    id: "extra-din-006",
    grade: "8. sınıf",
    subject: "Din Kültürü",
    topic: "Zekât ve sadaka",
    difficulty: "Kolay",
    question: "Aşağıdaki davranışlardan hangisi maddi bir ödeme gerektirmeden sadaka kapsamında değerlendirilebilir?",
    options: [
      { id: "A", text: "Birine güler yüzle ve nazikçe davranmak" },
      { id: "B", text: "Bir arkadaşının eşyasını izinsiz almak" },
      { id: "C", text: "Yardım isteyen bir kişiyi küçümsemek" },
      { id: "D", text: "Ortak kullanılan alanı bilerek kirletmek" }
    ],
    answer: "A",
    explanation: "Sadaka yalnızca para veya mal vermekle sınırlı değildir. Güler yüz, güzel söz ve insanlara fayda sağlayan davranışlar da iyilik ve sadaka anlayışıyla ilişkilendirilir."
  },
  {
    id: "extra-din-007",
    grade: "8. sınıf",
    subject: "Din Kültürü",
    topic: "Hz. Muhammed'in örnekliği",
    difficulty: "Kolay",
    question: "Hz. Muhammed’in güvenilirliğiyle tanınması, günlük yaşamda hangi davranışa örnek olur?",
    options: [
      { id: "A", text: "Verdiği sözü tutmaya ve doğru sözlü olmaya" },
      { id: "B", text: "Çıkar sağlamak için gerçeği gizlemeye" },
      { id: "C", text: "Başkalarının haklarını önemsememeye" },
      { id: "D", text: "Hataları başkalarına yüklemeye" }
    ],
    answer: "A",
    explanation: "Hz. Muhammed, peygamberlik öncesinde de güvenilirliğiyle tanınmıştır. Onun örnekliğini izlemek, doğru sözlü olmak ve verilen sözleri yerine getirmek anlamına gelir."
  },
  {
    id: "extra-din-008",
    grade: "8. sınıf",
    subject: "Din Kültürü",
    topic: "Hz. Muhammed'in örnekliği",
    difficulty: "Orta",
    question: "Hz. Muhammed’in farklı görüşteki insanlarla ilişkilerinde adaletli davranması, günümüzde hangi tutumu destekler?",
    options: [
      { id: "A", text: "Karar verirken kişisel yakınlıktan bağımsız biçimde hakkı gözetmeyi" },
      { id: "B", text: "Yalnızca kendi grubundan olanlara adil davranmayı" },
      { id: "C", text: "Anlaşmazlıklarda karşı tarafı dinlememeyi" },
      { id: "D", text: "Hakkı korumak yerine güçlü olanı desteklemeyi" }
    ],
    answer: "A",
    explanation: "Adalet, kişiye veya gruba göre değişmeyen bir hak gözetme ilkesidir. Hz. Muhammed’in örnekliği, anlaşmazlıklarda tarafları dinlemeyi ve hakkaniyetli karar vermeyi öğütler."
  },
  {
    id: "extra-din-009",
    grade: "8. sınıf",
    subject: "Din Kültürü",
    topic: "Hz. Muhammed'in örnekliği",
    difficulty: "Orta",
    question: "Hz. Muhammed’in istişareye önem vermesinden çıkarılabilecek sonuç hangisidir?",
    options: [
      { id: "A", text: "Önemli konularda ilgili kişilerin görüşlerini almanın sağlıklı karar vermeye katkı sağladığı" },
      { id: "B", text: "Karar verirken başkalarının düşüncelerini dinlemenin gereksiz olduğu" },
      { id: "C", text: "Her konuda yalnızca en yaşlı kişinin karar vermesi gerektiği" },
      { id: "D", text: "Danışmanın kişinin sorumluluğunu tamamen ortadan kaldırdığı" }
    ],
    answer: "A",
    explanation: "İstişare, bir konuda bilgi ve görüş alışverişinde bulunmaktır. Farklı düşünceleri dinlemek daha isabetli karar vermeye yardımcı olur; kararın sorumluluğunu ise ortadan kaldırmaz."
  },
  {
    id: "extra-din-010",
    grade: "8. sınıf",
    subject: "Din Kültürü",
    topic: "Kur'an-ı Kerim",
    difficulty: "Kolay",
    question: "Kur’an-ı Kerim’in Hz. Muhammed’e indirilmeye başlandığı ay hangisidir?",
    options: [
      { id: "A", text: "Ramazan" },
      { id: "B", text: "Muharrem" },
      { id: "C", text: "Şevval" },
      { id: "D", text: "Zilkade" }
    ],
    answer: "A",
    explanation: "Kur’an’ın indirilmeye başlanması Ramazan ayıyla ilişkilidir. Bu nedenle Ramazan, Müslümanlar için Kur’an’ı okuma ve anlamı üzerinde düşünme bakımından da önem taşır."
  },
  {
    id: "extra-din-011",
    grade: "8. sınıf",
    subject: "Din Kültürü",
    topic: "Kur'an-ı Kerim",
    difficulty: "Orta",
    question: "Kur’an-ı Kerim’i anlamaya çalışarak okumak, aşağıdaki amaçlardan hangisine en doğrudan katkı sağlar?",
    options: [
      { id: "A", text: "Verdiği öğütleri kavrayıp günlük yaşama uygulamaya" },
      { id: "B", text: "Metindeki mesajları incelemeden yalnızca ezberlemeye" },
      { id: "C", text: "İnsanların birbirine soru sormasını engellemeye" },
      { id: "D", text: "Ahlaki davranışların önemini göz ardı etmeye" }
    ],
    answer: "A",
    explanation: "Kur’an’ı anlamak, onun mesajları üzerinde düşünmeyi ve öğütlerini hayata taşımayı kolaylaştırır. Okuma ve ezberleme değerli olsa da mesajı kavramak da önemlidir."
  },
  {
    id: "extra-din-012",
    grade: "8. sınıf",
    subject: "Din Kültürü",
    topic: "Kur'an-ı Kerim",
    difficulty: "Zor",
    question: "Kur’an-ı Kerim’in sure ve ayetlerden oluşmasıyla ilgili doğru ifade hangisidir?",
    options: [
      { id: "A", text: "Sureler ayetlerden oluşur; Kur’an’ın başında Fâtiha, sonunda Nâs suresi yer alır." },
      { id: "B", text: "Ayetler surelerden oluşur; Kur’an’ın başında Nâs, sonunda Fâtiha suresi yer alır." },
      { id: "C", text: "Kur’an’da sure bulunmaz; metin yalnızca cüzlerden oluşur." },
      { id: "D", text: "Her sure aynı sayıda ayetten oluşur." }
    ],
    answer: "A",
    explanation: "Kur’an-ı Kerim’in temel bölümleri sure ve ayetlerdir; ayetler sureleri oluşturur. Mushaf sıralamasında Fâtiha ilk, Nâs ise son suredir ve surelerin ayet sayıları farklıdır."
  },
  {
    id: "extra-din-013",
    grade: "8. sınıf",
    subject: "Din Kültürü",
    topic: "Din ve hayat",
    difficulty: "Kolay",
    question: "Dinî ve ahlaki değerlerin günlük hayattaki işlevlerinden biri hangisidir?",
    options: [
      { id: "A", text: "İnsanlara dürüstlük ve sorumluluk gibi ilkeler doğrultusunda yol göstermek" },
      { id: "B", text: "İnsanların birbirine karşı görevlerini önemsiz kılmak" },
      { id: "C", text: "Toplumsal yaşamda güven duygusunu azaltmak" },
      { id: "D", text: "İyilik yapmayı yalnızca karşılık beklenen durumlarla sınırlamak" }
    ],
    answer: "A",
    explanation: "Dinî ve ahlaki ilkeler, kişinin davranışlarına yön vererek dürüstlük ve sorumluluk gibi değerleri destekler. Bu değerler insanlar arasındaki güven ve dayanışmayı da güçlendirir."
  },
  {
    id: "extra-din-014",
    grade: "8. sınıf",
    subject: "Din Kültürü",
    topic: "Din ve hayat",
    difficulty: "Orta",
    question: "Bir öğrenci, arkadaşının özel eşyasını izinsiz almaktan kaçınıyor. Bu davranış öncelikle hangi ilkeyle açıklanır?",
    options: [
      { id: "A", text: "Başkalarının hakkına saygı gösterme" },
      { id: "B", text: "Kişisel çıkarı her şeyin üstünde tutma" },
      { id: "C", text: "Sorumluluğu başkasına bırakma" },
      { id: "D", text: "İnsanlarla iletişim kurmaktan kaçınma" }
    ],
    answer: "A",
    explanation: "Bir başkasının eşyasını izinsiz almamak, mülkiyet hakkına ve kişisel sınırlara saygıdır. Bu tutum, güvenli ve huzurlu bir toplumsal yaşamın temel davranışlarındandır."
  },
  {
    id: "extra-din-015",
    grade: "8. sınıf",
    subject: "Din Kültürü",
    topic: "Din ve hayat",
    difficulty: "Zor",
    question: "Bir öğrenci, okulda yere atılmış bir çöpü görüp geri dönüşüm kutusuna bırakıyor. Bu davranış dinî ve ahlaki sorumluluk açısından en iyi nasıl değerlendirilir?",
    options: [
      { id: "A", text: "Ortak çevreyi koruma ve başkalarına karşı sorumluluk bilinci taşır." },
      { id: "B", text: "Yalnızca kendisine doğrudan yarar sağladığında anlamlıdır." },
      { id: "C", text: "Çevreyi korumak bireysel davranışlarla ilişkisizdir." },
      { id: "D", text: "Başkalarının bıraktığı çöpleri görmezden gelmek daha doğru bir tutumdur." }
    ],
    answer: "A",
    explanation: "Çevre, insanların ortak yaşam alanıdır ve onu temiz tutmak herkesin sorumluluğudur. Küçük bir davranış bile çevrenin korunmasına katkı sağlayarak başkalarının hakkını gözetir."
  },
{
    id: "extra-eng-001",
    grade: "8. sınıf",
    subject: "İngilizce",
    topic: "Friendship",
    difficulty: "Kolay",
    question: "Mia: Would you like to come to my birthday party on Saturday?\nElla: ____",
    options: [
      { id: "A", text: "That sounds great. What time does it start?" },
      { id: "B", text: "I never eat birthday cake." },
      { id: "C", text: "I think the library is opposite the bank." },
      { id: "D", text: "You should do your homework first." }
    ],
    answer: "A",
    explanation: "Mia bir partiye davet ediyor; A seçeneği daveti kabul edip başlangıç saatini sorar."
  },
  {
    id: "extra-eng-002",
    grade: "8. sınıf",
    subject: "İngilizce",
    topic: "Teen Life",
    difficulty: "Orta",
    question: "Eren gets up at 7 a.m., goes to school by bus, and plays basketball with his friends after school. What can we say about his weekday routine?",
    options: [
      { id: "A", text: "He has a regular school day and does a sport after classes." },
      { id: "B", text: "He studies at home and never meets his friends." },
      { id: "C", text: "He goes to school in the evening." },
      { id: "D", text: "He spends his afternoons sleeping." }
    ],
    answer: "A",
    explanation: "Metinde Eren'in okula gittiği ve okuldan sonra arkadaşlarıyla basketbol oynadığı belirtiliyor."
  },
  {
    id: "extra-eng-003",
    grade: "8. sınıf",
    subject: "İngilizce",
    topic: "In the Kitchen",
    difficulty: "Orta",
    question: "First, wash and chop the tomatoes. Then put them in a bowl with some cheese. What should you do before adding the tomatoes to the bowl?",
    options: [
      { id: "A", text: "Wash and chop them." },
      { id: "B", text: "Bake them with the cheese." },
      { id: "C", text: "Put them in the freezer." },
      { id: "D", text: "Serve them with a spoon." }
    ],
    answer: "A",
    explanation: "Tarifte domatesleri kaseye koymadan önce yıkayıp doğramak gerektiği söyleniyor."
  },
  {
    id: "extra-eng-004",
    grade: "8. sınıf",
    subject: "İngilizce",
    topic: "On the Phone",
    difficulty: "Orta",
    question: "You call Alex, but his sister says he is not at home. You want Alex to call you back. What do you say?",
    options: [
      { id: "A", text: "Could you ask him to call me when he gets back?" },
      { id: "B", text: "Could you tell him the movie starts at eight?" },
      { id: "C", text: "Can you show me the way to the station?" },
      { id: "D", text: "Would you like to join our football team?" }
    ],
    answer: "A",
    explanation: "Alex evde olmadığı için arayan kişi, geri döndüğünde kendisini aramasını iletmesini ister."
  },
  {
    id: "extra-eng-005",
    grade: "8. sınıf",
    subject: "İngilizce",
    topic: "The Internet",
    difficulty: "Kolay",
    question: "A person you have never met online asks you to send your home address and password. What is the safest thing to do?",
    options: [
      { id: "A", text: "Do not share them and tell a trusted adult." },
      { id: "B", text: "Send them quickly so the person will trust you." },
      { id: "C", text: "Post them on your public profile." },
      { id: "D", text: "Ask the person to keep them secret from your family." }
    ],
    answer: "A",
    explanation: "Kişisel bilgileri ve şifreleri tanımadığımız kişilerle paylaşmamalı, durumu güvendiğimiz bir yetişkine anlatmalıyız."
  },
  {
    id: "extra-eng-006",
    grade: "8. sınıf",
    subject: "İngilizce",
    topic: "Adventures",
    difficulty: "Orta",
    question: "Liam enjoys exciting outdoor activities and wants to explore a cave with a guide. Which activity is he interested in?",
    options: [
      { id: "A", text: "Caving" },
      { id: "B", text: "Bowling" },
      { id: "C", text: "Sailing" },
      { id: "D", text: "Cycling" }
    ],
    answer: "A",
    explanation: "Mağarayı keşfetmeye dayanan etkinlik İngilizcede “caving” olarak adlandırılır."
  },
  {
    id: "extra-eng-007",
    grade: "8. sınıf",
    subject: "İngilizce",
    topic: "Tourism",
    difficulty: "Orta",
    question: "A museum sign says: “Open Tuesday–Sunday, 10 a.m.–5 p.m. Closed on Mondays.” When can visitors go to the museum?",
    options: [
      { id: "A", text: "On Wednesday at 11 a.m." },
      { id: "B", text: "On Monday at 2 p.m." },
      { id: "C", text: "On Sunday at 6 p.m." },
      { id: "D", text: "On Tuesday at 9 a.m." }
    ],
    answer: "A",
    explanation: "Müze salıdan pazara 10.00–17.00 arasında açık olduğundan çarşamba saat 11.00 uygundur."
  },
  {
    id: "extra-eng-008",
    grade: "8. sınıf",
    subject: "İngilizce",
    topic: "Chores",
    difficulty: "Kolay",
    question: "Your bedroom is untidy. Your clothes are on the floor and your bed is not made. What should you do?",
    options: [
      { id: "A", text: "Put your clothes away and make your bed." },
      { id: "B", text: "Set the table and wash the dishes." },
      { id: "C", text: "Take the rubbish outside and water the garden." },
      { id: "D", text: "Feed the cat and prepare dinner." }
    ],
    answer: "A",
    explanation: "Dağınık odayı toplamak için yerdeki kıyafetleri kaldırmak ve yatağı düzeltmek gerekir."
  },
  {
    id: "extra-eng-009",
    grade: "8. sınıf",
    subject: "İngilizce",
    topic: "Science",
    difficulty: "Zor",
    question: "Two identical plants receive the same amount of water. One gets sunlight every day, while the other stays in a dark cupboard. After two weeks, the plant in sunlight is taller. What is the best conclusion?",
    options: [
      { id: "A", text: "Sunlight may help a plant grow." },
      { id: "B", text: "Plants grow best without water." },
      { id: "C", text: "The cupboard plant received more sunlight." },
      { id: "D", text: "All plants grow at exactly the same speed." }
    ],
    answer: "A",
    explanation: "Deneyde su miktarı aynı tutulmuş, temel fark ışık olmuştur; gözlem ışığın bitki büyümesine yardımcı olabileceğini gösterir."
  },
  {
    id: "extra-eng-010",
    grade: "8. sınıf",
    subject: "İngilizce",
    topic: "Natural Forces",
    difficulty: "Orta",
    question: "You are indoors when an earthquake starts. What should you do?",
    options: [
      { id: "A", text: "Drop, take cover under a sturdy table, and hold on." },
      { id: "B", text: "Run to the elevator immediately." },
      { id: "C", text: "Stand next to a window and watch outside." },
      { id: "D", text: "Light a candle and search the building." }
    ],
    answer: "A",
    explanation: "Deprem sırasında kapalı alanda sağlam bir eşyanın altına çöküp kapanmak ve tutunmak güvenli davranıştır."
  },
];
