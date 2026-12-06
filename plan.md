# LGSKoç — Uygulama Planı

## Uygulama yaklaşımı

LGSKoç, öğrencinin her gün açtığında doğrudan çalışmaya başlayabildiği, sohbet merkezli bir LGS koçudur. React arayüzü sohbet, hızlı görevler, günlük ilerleme ve kişiselleştirilmiş önerileri tek ekranda birleştirir. Express sunucusu `/api/coach/chat` ve `/api/coach/image` uçları üzerinden Manus servislerine bağlanır; servis erişilemezse ürün deneyimi kırılmasın diye kısa ve anlaşılır yerel fallback yanıtları kullanır. Sesli etkileşim ilk sürümde tarayıcı Speech Recognition ve Speech Synthesis API'leriyle çalışır; GIF modu 3 saniyelik CSS animasyonlu motivasyon kartı olarak gösterilir.

## Proje yapısı

- `client/src/pages/Home.tsx`: Sohbet ekranı, hızlı görevler, ilerleme paneli ve mod etkileşimleri.
- `client/src/index.css`: Neon siyah/kırmızı/mavi/yeşil tasarım sistemi, responsive düzen ve mikro animasyonlar.
- `server/_core/index.ts`: Express sağlık kontrolü, platform servislerine proxy olan koç uçları ve Vite/static sunumu.
- `public/manus-routes.json`: Kaynak rotalarının Webdev manifesti.
- `plan.md`, `TODO.md`: Onaylanmış tasarım ve teslim durumu.

## Tasarım sistemi

### Tasarım hareketi

**Neon Study Command Center**: gece çalışan bir sınav hazırlık laboratuvarı; sportif skor tabelası ile sakin bir çalışma masasını birleştirir.

### Alternatif stiller

- **Digital arcade dashboard** — 0.04 olasılık; daha oyunbaz, skor odaklı ve renkli bir komuta ekranı.
- **Quiet midnight notebook** — 0.05 olasılık; daha dingin, editoryal ve az kontrastlı bir ders günlüğü.
- **Neon Study Command Center** — 0.07 olasılık; yüksek kontrastlı, enerjik ve odaklanmayı güçlendiren çalışma kokpiti. **Seçildi.**

### Temel ilkeler

1. Kırmızı enerji, neon mavi yönlendirme, neon yeşil başarı sinyali; her renk bir eylem anlamı taşır.
2. Kartlar süs değil, ilerlemeyi ve bir sonraki kararı görünür kılan çalışma araçlarıdır.
3. Sohbet akışı bir mesajlaşma ekranı değil, koçun öğrenciyi bir sonraki küçük adıma taşıdığı bir ritimdir.
4. Mobilde içerik kaybolmaz; yan panel alt bölümlere dönüşür ve composer her zaman erişilebilir kalır.

### Renk felsefesi

Mat siyah zemin gece çalışma hissini ve dikkat ekonomisini temsil eder. Kırmızı LGSKoç’un cesaret ve harekete geçme imzasıdır. Neon mavi bilgi, bağlantı ve etkileşim noktalarını; neon yeşil ise tamamlanan görevleri, seriyi ve doğru yönde ilerlemeyi kodlar. Soluk gri metinler kontrastı düşürmeden uzun okuma sağlar.

### Yerleşim paradigması

Sol tarafta sabit bir “kontrol kulesi”, ortada genişleyen canlı koç sohbeti, sağda dar bir “bugünün rotası” rayı bulunur. Büyük merkezî grid yerine konuşma akışını ve farklı genişlikteki bilgi raylarını öne çıkarır. 1024px altında rota paneli sohbetin altına geçer; 760px altında sol kule kompakt üst bara dönüşür.

### İmza öğeleri

- Kırmızı çerçeveli, radar çizgili LGSKoç markası.
- AI durumunu gösteren neon nabız noktası ve `AI AKTİF` etiketi.
- İlerleme verilerini gerçek çalışma sinyali gibi sunan ince çizgi grafikler ve yüzde göstergeleri.

### Etkileşim felsefesi

Her tıklama ya mesajı üretir ya da öğrencinin bir sonraki çalışma kararını netleştirir. Hızlı görevler composer'a hazır bir niyet taşır; öğrenci isterse göndermeden düzenler. Sesli modda aynı yanıt ekranda kalır, fakat koç sesi ayrıca oynatılır. Görsel ve GIF modları mesaj akışında kart olarak görünür; bağlam kaybolmaz.

### Animasyon

Animasyonlar kısa ve amaçlıdır: AI noktası sürekli ama düşük yoğunlukta nefes alır, gönderilen mesaj 180ms yukarı doğru yerleşir, neon grafik çizgisi ekran açılışında bir kez çizilir, GIF kartı tam 3 saniyelik döngüyle parlayıp sakinleşir. Hover durumları 160ms ile sınırlı tutulur; yoğun titreşim veya sürekli hareket kullanılmaz.

### Tipografi sistemi

Başlıklarda geometrik, yoğun bir sans-serif; gövde metninde okunaklı sistem sans-serif; durum etiketleri ve metriklerde monospaced küçük harf kullanılır. Başlıklar sıkı satır aralığıyla, açıklamalar 1.55 satır aralığıyla yazılır. `letter-spacing` sadece uppercase teknik etiketlerde kullanılır.

### Marka özü ve ses

**Konumlandırma:** LGS öğrencisinin her günkü çalışma kararını küçülten, sıcak ama disiplinli kişisel AI koçu. Kişilik: enerjik, net, destekleyici.

- Başlık örneği: “Bugün küçük bir adım, sınav günü büyük fark.”
- CTA örneği: “İlk 10 soruyu birlikte açalım.”

### Wordmark ve imza rengi

Wordmark, `LGS` bölümünü kırmızı bir radar çerçevesi içinde; `Koç` bölümünü neon yeşil bir sinyal çizgisiyle birleştirir. İmza marka rengi **#ff314a elektrik kırmızısıdır**; mavi ve yeşil yalnızca anlamlı durum vurgularında kullanılır.

## Servis ve veri notları

İlk sürümde veritabanı altyapısı hazır ve korunur. Sohbet servis uçları kullanıcı kimliğine bağlı kalıcı kayıt eklemeden çalışır; sonraki iterasyonda mesaj geçmişi, hedefler ve konu bazlı ilerleme için Drizzle tabloları eklenebilir. Platform API anahtarı yalnızca sunucuda okunur; tarayıcıya aktarılmaz. GIF modu üretim yapmaz; WhatsApp/SMS tarzı hazır GIF kütüphanesinde arama ve seçim sunar. AI üretimi gereken akış ayrı “Video üret” moduna ayrılmıştır.
