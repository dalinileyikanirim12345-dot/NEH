# LGSKoç — Teslim Durumu

## LGSKoç neon sohbet kokpitinin çalışır ilk sürümü

- [x] Türkçe LGS hazırlığı için sohbet merkezli, kırmızı/siyah/neon mavi/neon yeşil görsel sistem uygulanacak.
- [x] Öğrencilerin LGS dersleri, konu anlatımı, soru çözümü ve çalışma planı hakkında metin tabanlı yanıt alabileceği yazılı sohbet akışı oluşturulacak.
- [x] Öğrencinin sesli soru iletebilmesi ve koç yanıtını sesli olarak dinleyebilmesi için mikrofon ve konuşma kontrolleri eklenecek.
- [x] Konu özeti, kavram haritası veya motivasyon görseli isteme ve görüntüleme için görsel üretim modu eklenecek.
- [x] WhatsApp/SMS'te kullanılan hazır GIF mantığında, GIF Mağazası içinde “kahkaha”, “alkış”, “tebrik”, “mola” gibi aramalarla hazır GIF bulunup seçilerek sohbete gönderilecek; GIF modu kendi GIF'ini üretmeyecek.
- [x] AI'ın kendi videosunu üretmesi gerektiğinde ayrı bir “Video üret” modu seçilecek ve video akışı GIF aramasından ayrı tutulacak.
- [x] Yanıtların yaş grubuna uygun, sıcak ve anlaşılır emoji kullanımıyla sunulması sağlanacak.
- [x] Günün mini testi, konu tekrarı, yanlış analizi ve soru çözümü gibi hazır aksiyonlara tek tıkla erişim sağlanacak.
- [x] Çözülen soru, çalışma süresi, tamamlanan görev ve konu ilerlemesini gösteren günlük ilerleme paneli eklenecek.
- [x] Öğrencinin hedefi, dersleri, zorlandığı konular ve günlük uygunluğuna göre öneri sunan bugünün rotası paneli eklenecek.
- [x] Express sunucusunda Manus LLM ve Image Service için güvenli proxy uçları hazırlanacak; servis yoksa ürün akışı fallback yanıtla bozulmayacak.
- [x] `/manus-routes.json` ile kaynak rota manifesti tanımlanacak ve TypeScript tanılamaları aktif tutulacak.

## Sonraki iterasyon

- [ ] Gerçek kullanıcı hesabına bağlı sohbet geçmişi ve hedef/konu tablolarını Drizzle ile kalıcılaştır.
- [ ] Gerçek medya depolama akışıyla üretilen görselleri ve GIF çıktısını sakla.
- [ ] Koç yanıtlarında soru fotoğrafı yükleme ve multimodal çözüm desteği ekle.
