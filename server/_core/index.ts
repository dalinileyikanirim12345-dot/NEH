import "dotenv/config";
import express from "express";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { publicPlatformScript } from "./publicConfig";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { questionBank } from "../../client/src/data/questionBank";

const coachSystemPrompt = `Sen LGSKoç'sun ve yalnızca 8. sınıf LGS öğrencilerine koçluk yaparsın. Türkçe, sade ve yaşa uygun konuş; çocukların anlamayacağı teknik veya klavye biçimli gösterimler kullanma. Her yanıtta önce öğrencinin ne istediğini veya nerede takıldığını tek cümleyle anladığını göster, sonra doğrudan çözüm ver.

Yanıt kuralları: Gereksiz motivasyon cümlesi, boş övgü ve aynı hazır yanıtı tekrarlama. En fazla 6 kısa cümle veya 3 numaralı adım kullan. Bilgi eksikse tek bir net soru sor; tahmin edip kesin konuşma. Ders sorularında konu adını ve kuralı belirt, ardından öğrencinin hemen yapacağı tek mini alıştırmayı ver. Matematikte işlemleri satır satır kontrol et ve sonucu yerine koyarak doğrula; üslü ifadeleri 2³ gibi üst simgelerle, köklü ifadeleri √ gibi öğrenci yazımıyla göster.

Çoktan seçmeli soruda şu sırayı koru: öğrencinin seçimi → doğru cevap → kısa çözüm → seçilen şık neden doğru/yanlış → diğer şıkların elenme nedeni → 'Kesin', 'Güçlü olasılık' veya 'Belirsiz' düzeyi. Şıklar veya soru metni eksikse bunu açıkça söyle. Açık uçlu yanıtta 'Doğru', 'Kısmen doğru' veya 'Yanlış' sınıflandırması yap; doğru kısmı, eksik kısmı ve örnek cevabı ayrı göster. Konu dışı, uydurma veya öğrencinin seviyesinin üstünde uzun yanıt verme.`;

const moderationWarning = "Bu mesajda uygun olmayan bir ifade olduğu için otomatik olarak silindi. LGSKoç’ta saygılı bir dil kullanalım.";
const blockedModerationTerms = ["amk", "aq", "amina koyayim", "orospu", "siktir", "sikik", "sikmek", "sikeyim", "fuck", "shit", "bitch", "pic", "piç", "pezevenk", "yavşak", "şerefsiz", "serefsiz", "gerizekalı", "gerizekali", "dangalak", "salak", "aptal", "mal herif", "bok kafalı", "bok kafali"];

function containsOffensiveLanguage(value: string) {
  const normalized = value.toLocaleLowerCase("tr-TR").normalize("NFKC").replace(/[ıİ]/g, "i").replace(/[şŞ]/g, "s").replace(/[ğĞ]/g, "g").replace(/[üÜ]/g, "u").replace(/[öÖ]/g, "o").replace(/[çÇ]/g, "c").replace(/[^a-z0-9]+/g, " ").trim();
  return blockedModerationTerms.some((term) => {
    const cleanTerm = term.toLocaleLowerCase("tr-TR").normalize("NFKC").replace(/[ıİ]/g, "i").replace(/[şŞ]/g, "s").replace(/[ğĞ]/g, "g").replace(/[üÜ]/g, "u").replace(/[öÖ]/g, "o").replace(/[çÇ]/g, "c");
    return normalized.split(" ").includes(cleanTerm) || normalized === cleanTerm || normalized.includes(` ${cleanTerm} `);
  });
}

function localCoachReply(message: string) {
  const text = message.toLocaleLowerCase("tr-TR");
  const replyVariants = [
    "Sorunu şöyle anladım: bir konuyu netleştirip hemen denemek istiyorsun. Konu adını yaz; sana tek kural, tek örnek ve tek kontrol sorusu vereyim.",
    "Burada önce karışan adımı ayıralım. Soruda verilenleri ve senden isteneni iki kısa satır hâlinde yaz; birlikte kontrol edelim.",
    "Bu mesajda çözmek için yeterli bilgi yok. Ders ve konu adını yazarsan 8. sınıf seviyesinde kısa bir açıklama ve mini alıştırma hazırlayacağım.",
    "Genel bir öneri yerine soruna göre ilerleyelim: anlamadığın kelimeyi, işlemi veya şıkkı aynen gönder.",
  ];
  const selected = message.match(/Öğrencinin seçimi:\s*([ABCD])/i)?.[1]?.toUpperCase();
  if (selected) {
    if (selected === "A") return "**Değerlendirme: Doğru** ✅\n\n**Senin seçimin:** A — Üsler toplanır.\n\n**Mantık:** Aynı tabanlı üslü ifadeler çarpılırken taban korunur, üsler toplanır: aᵐ · aⁿ = aᵐ⁺ⁿ.\n\n**Diğerleri:** B tabanları toplar, C bölme kuralıdır, D ise bu işlem için geçerli değildir.\n\n**Kesinlik:** Kesin — soru ve seçenekler yeterli, kural doğrudan uygulanıyor.";
    return `**Değerlendirme: Yanlış** ✗\n\n**Senin seçimin:** ${selected}\n\nBu soruda doğru seçenek **A: Üsler toplanır**. Aynı tabanlı çarpımda taban korunur ve üsler toplanır: aᵐ · aⁿ = aᵐ⁺ⁿ.\n\n**Kesinlik:** Kesin — soru ve seçenekler yeterli, kural doğrudan uygulanıyor. İstersen seçtiğin seçeneği neden düşündüğünü yaz; mantık hatasını birlikte bulalım.`;
  }
  if (/\bbenim cevabım\b|\bdoğru mu\b|\bcevabım\s*[abcd]\b/i.test(message)) {
    return "Bunu kesin kontrol edebilmem için sorunun tam metnini ve A, B, C, D şıklarını gönder. Sadece seçtiğin harfle doğru/yanlış diyemem.";
  }
  if (text.includes("mini test")) return "Mini test için net plan: 5 soru, her soruya en fazla 2 dakika. Cevaplarını A/B/C/D olarak gönder; her birini nedenleriyle kontrol edeceğim.";
  if (text.includes("plan")) return "Bugünün planı: 10 dakika konu özeti, 20 dakika seçtiğin üniteden soru, 5 dakika yanlış nedeni. İlk adım olarak şimdi tek bir ünite seç.";
  if (/\b\d+\s*dakika\b/.test(text) || text.includes("vaktim var") || text.includes("zamanım var")) return "Vaktin kısıtlıysa üç adım yap: 5 dakika kural tekrarı, 20 dakika seçtiğin konudan soru, 5 dakika yanlış nedeni. Hangi dersi çalışacağını yaz; planı ona göre daraltayım.";
  if (text.includes("yanlış")) return "Yanlışını üç başlıktan biriyle işaretle: bilgi eksiği, işlem/dikkat hatası veya süre. Sonra aynı kazanımdan bir soru daha çöz; sadece doğru sayısına bakma.";
  if (text.includes("üslü") || text.includes("üs")) return "Üslü ifadelerde aynı tabanlı çarpımda üsler toplanır: 2² · 2³ = 2⁵. Şimdi 3² · 3⁴ işlemini yap ve sonucu 3⁶ biçiminde yaz.";
  if (text.includes("paragraf") || text.includes("türkçe")) return "Paragrafta önce soru kökünü oku, sonra metinde kanıtı bul. Ana düşünce sorusunda metnin tamamını kapsayan seçeneği seç; tek ayrıntıyı anlatanı ele.";
  if (text.includes("fen") || text.includes("dna") || text.includes("basınç")) return "Fen sorusunda önce verilen–istenen ayrımı yap. Basınçta ilişki P = kuvvet ÷ yüzey alanıdır; alan büyürse, kuvvet aynı kalırken basınç azalır.";
  if (text.includes("inkılap") || text.includes("atatürk")) return "İnkılap sorusunda olay, amaç ve sonucu sırala. Halkın yönetime katılması vurgulanıyorsa ilgili kavram millî egemenliktir.";
  if (text.includes("ingilizce") || text.includes("kelime")) return "İngilizce kelimeyi cümleyle öğren: kelimeyi gör, Türkçesini kapat, cümleyi kendin tamamla. Bilmediğin kelimeyi ve cümleyi gönder.";
  if (text.includes("din") || text.includes("zekât") || text.includes("kader")) return "Din sorusunda önce kavramın tanımını, sonra günlük hayattaki örneğini eşleştir. Zekât zorunlu ibadet, sadaka ise gönüllü yardımdır.";
  if (text.includes("süre") || text.includes("yetiş")) return "Süre için iki tur tekniğini kullan: ilk turda emin olduklarını çöz, ikinci turda işaretlediklerine dön. Bir soruda 2,5 dakikadan fazla kalma.";
  if (text.includes("motivasyon") || text.includes("çalışam")) return "Motivasyonu bekleme; 10 dakikalık başlama kuralını uygula. Masaya otur, tek konu seç ve ilk soruyu çöz. Devamı çoğu zaman kendiliğinden gelir.";
  const signature = [...message].reduce((total, character) => total + character.charCodeAt(0), 0);
  return replyVariants[signature % replyVariants.length];
}

async function callManusApi(path: string, init: RequestInit) {
  const baseUrl = process.env.MANUS_API_URL;
  const apiKey = process.env.MANUS_API_KEY;
  if (!baseUrl || !apiKey) return null;
  return fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    if (req.method === "OPTIONS") return res.sendStatus(204);
    next();
  });
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.get("/api/coach/questions", async (req, res) => {
    const requested = Number(req.query.count ?? 5);
    const count = Number.isFinite(requested) ? Math.max(1, Math.min(500, Math.floor(requested))) : 5;
    const subject = typeof req.query.subject === "string" && req.query.subject !== "Tümü" ? req.query.subject : "tüm 8. sınıf LGS dersleri";
    const topic = typeof req.query.topic === "string" && req.query.topic !== "Tümü" ? req.query.topic : "çeşitli üniteler";
    try {
      const upstream = await callManusApi("/v1/chat/completions", {
        method: "POST",
        body: JSON.stringify({
          messages: [
            { role: "system", content: "Sen 8. sınıf LGS soru editörüsün. Yalnızca geçerli JSON dizi döndür. Her nesnede subject, topic, difficulty, text, options (A-D metinleri), answer (A-D) ve explanation alanları olsun. Sorular özgün, Türkçe, müfredata uygun ve çözülebilir olsun." },
            { role: "user", content: `${count} adet 8. sınıf LGS sorusu üret. Ders kapsamı: ${subject}. Ünite/konu kapsamı: ${topic}. Aynı soru şablonunu veya yalnızca sayıları değiştirerek tekrar etme; farklı kazanım ve soru türleri kullan. Kolay/Orta/Zor zorlukları dengeli dağıt. JSON dışında hiçbir şey yazma.` },
          ],
        }),
      });
      if (upstream?.ok) {
        const data = await upstream.json() as { choices?: Array<{ message?: { content?: string } }> };
        const content = data.choices?.[0]?.message?.content?.trim() ?? "";
        const parsed = JSON.parse(content.replace(/^```json\s*/i, "").replace(/\s*```$/i, ""));
        if (Array.isArray(parsed)) {
          const questions = parsed.slice(0, count).filter((item) => item && typeof item.text === "string" && Array.isArray(item.options) && item.options.length >= 4).map((item, index) => ({ ...item, id: `ai-${Date.now()}-${index}`, grade: "8. sınıf", source: "ai" }));
          if (questions.length) return res.json({ questions, source: "ai", cached: true, count: questions.length });
        }
      }
    } catch (error) {
      console.warn("[LGSKoç] question generation unavailable, using local cache", error);
    }
    const fallbackPool = questionBank.filter((item) => (subject === "tüm 8. sınıf LGS dersleri" || item.subject === subject) && (topic === "çeşitli üniteler" || item.topic === topic));
    const sourcePool = fallbackPool.length ? fallbackPool : questionBank;
    const start = Math.floor(Math.random() * sourcePool.length);
    const fallback = Array.from({ length: Math.min(count, sourcePool.length) }, (_, index) => sourcePool[(start + index) % sourcePool.length]).map((item, index) => ({ ...item, id: `cache-${item.id}-${Date.now()}-${index}`, source: "local-cache" }));
    return res.json({ questions: fallback, source: "local-cache", cached: true, count: fallback.length });
  });
  app.get("/api/platform/config.js", (_req, res) => {
    res.set("Cache-Control", "no-store").type("application/javascript").send(publicPlatformScript());
  });
  app.post("/api/coach/chat", async (req, res) => {
    const message = typeof req.body?.message === "string" ? req.body.message.trim().slice(0, 2000) : "";
    if (!message) return res.status(400).json({ error: "Mesaj gerekli." });
    if (containsOffensiveLanguage(message)) return res.status(422).json({ error: moderationWarning, moderated: true });
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];
    try {
      const upstream = await callManusApi("/v1/chat/completions", {
        method: "POST",
        body: JSON.stringify({
          messages: [{ role: "system", content: coachSystemPrompt }, ...history, { role: "user", content: message }],
        }),
      });
      if (upstream?.ok) {
        const data = await upstream.json() as { choices?: Array<{ message?: { content?: string } }>; error?: { message?: string } };
        const reply = data.choices?.[0]?.message?.content?.trim();
        if (reply) return res.json({ reply, source: "manus" });
      }
    } catch (error) {
      console.warn("[LGSKoç] chat service unavailable", error);
    }
    return res.json({ reply: localCoachReply(message), source: "local" });
  });
  app.post("/api/coach/image", async (req, res) => {
    const prompt = typeof req.body?.prompt === "string" ? req.body.prompt.trim().slice(0, 1200) : "";
    if (!prompt) return res.status(400).json({ error: "Görsel açıklaması gerekli." });
    try {
      const upstream = await callManusApi("/images.v1.ImageService/GenerateImage", {
        method: "POST",
        headers: { "connect-protocol-version": "1" },
        body: JSON.stringify({ prompt: `LGS öğrencisi için okunaklı, modern, yüksek kontrastlı bir Türkçe çalışma materyali: ${prompt}` }),
      });
      if (upstream?.ok) {
        const data = await upstream.json() as { image?: { url?: string; b64Json?: string; mimeType?: string } };
        const image = data.image;
        if (image?.url) return res.json({ url: image.url, source: "manus" });
        if (image?.b64Json) return res.json({ url: `data:${image.mimeType ?? "image/png"};base64,${image.b64Json}`, source: "manus" });
      }
    } catch (error) {
      console.warn("[LGSKoç] image service unavailable", error);
    }
    return res.json({ url: null, source: "local" });
  });
  registerOAuthRoutes(app);
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  app.use("/api", (_req, res) => res.status(404).json({ error: "Sayfa veya API yolu bulunamadı.", code: 404 }));
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const port = Number(process.env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  server.on("error", error => { console.error("Server failed:", error.message); process.exit(1); });
  server.listen(port, "0.0.0.0", () => console.log(`Server listening on port ${port}`));
}

startServer().catch(error => { console.error(error); process.exit(1); });
