import "dotenv/config";
import express, { type NextFunction, type Request, type Response } from "express";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { registerOAuthRoutes } from "./oauth";
import { publicPlatformScript } from "./publicConfig";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";

const FIREBASE_PROJECT_ID = process.env.FIREBASE_PROJECT_ID || "hersey-dahil-ba45c";
const firebaseJwks = createRemoteJWKSet(new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"));
const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_GROQ_MODEL = "openai/gpt-oss-20b";
const requestWindows = new Map<string, { startedAt: number; count: number }>();

type AuthenticatedRequest = Request & { firebaseUid?: string };
type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

const coachSystemPrompt = `Sen LGSKoç'sun ve yalnızca 8. sınıf LGS öğrencilerine koçluk yaparsın. Türkçe, sade ve yaşa uygun konuş; çocukların anlamayacağı teknik veya klavye biçimli gösterimler kullanma. Her yanıtta önce öğrencinin ne istediğini veya nerede takıldığını tek cümlede anladığını göster, sonra doğrudan çözüm ver.

Yanıt kuralları: Gereksiz motivasyon cümlesi, boş övgü ve hazır yanıtları tekrarlama. En fazla 6 kısa cümle veya 3 numaralı adım kullan. Bilgi eksikse tek bir net soru sor; tahmin edip kesin konuşma. Ders sorularında konu adını ve kuralı belirt, ardından öğrencinin hemen yapacağı tek mini alıştırmayı ver. Matematikte işlemleri satır satır kontrol et ve sonucu yerine koyarak doğrula; üslü ifadeleri 2³ gibi üst simgelerle, köklü ifadeleri √ gibi öğrenci yazımıyla göster.

Çoktan seçmeli soruda öğrencinin seçimini, doğru cevabı, kısa çözümü, seçilen şıkkın nedenini, diğer şıkların elenme nedenini ve 'Kesin', 'Güçlü olasılık' veya 'Belirsiz' düzeyini açıkla. Soru veya seçenekler eksikse bunu söyle. Açık uçlu yanıtta 'Doğru', 'Kısmen doğru' veya 'Yanlış' sınıflandırması yap; doğru kısmı, eksik kısmı ve örnek cevabı ayır. Konu dışı veya öğrencinin seviyesinin üstünde uzun yanıt verme.`;

const moderationWarning = "Bu mesajda uygun olmayan bir ifade olduğu için otomatik olarak silindi. LGSKoç'ta saygılı bir dil kullanalım.";
const blockedModerationTerms = ["amk", "aq", "amina koyayim", "orospu", "siktir", "sikik", "sikmek", "sikeyim", "fuck", "shit", "bitch", "pic", "piç", "pezevenk", "yavşak", "şerefsiz", "serefsiz", "gerizekalı", "gerizekali", "dangalak", "salak", "aptal", "mal herif", "bok kafalı", "bok kafali"];

function containsOffensiveLanguage(value: string) {
  const normalized = value.toLocaleLowerCase("tr-TR").normalize("NFKC").replace(/[ıİ]/g, "i").replace(/[şŞ]/g, "s").replace(/[ğĞ]/g, "g").replace(/[üÜ]/g, "u").replace(/[öÖ]/g, "o").replace(/[çÇ]/g, "c").replace(/[^a-z0-9]+/g, " ").trim();
  return blockedModerationTerms.some((term) => {
    const cleanTerm = term.toLocaleLowerCase("tr-TR").normalize("NFKC").replace(/[ıİ]/g, "i").replace(/[şŞ]/g, "s").replace(/[ğĞ]/g, "g").replace(/[üÜ]/g, "u").replace(/[öÖ]/g, "o").replace(/[çÇ]/g, "c");
    return normalized.split(" ").includes(cleanTerm) || normalized === cleanTerm || normalized.includes(` ${cleanTerm} `);
  });
}

function requireFirebaseUser(req: Request, res: Response, next: NextFunction) {
  void (async () => {
    const authorization = req.get("authorization") ?? "";
    const token = authorization.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
    if (!token) return res.status(401).json({ error: "Devam etmek için Firebase hesabınla giriş yap." });
    try {
      const { payload } = await jwtVerify(token, firebaseJwks, {
        issuer: `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`,
        audience: FIREBASE_PROJECT_ID,
      });
      (req as AuthenticatedRequest).firebaseUid = String(payload.sub ?? "");
      if (!(req as AuthenticatedRequest).firebaseUid) return res.status(401).json({ error: "Firebase oturumu doğrulanamadı. Yeniden giriş yap." });
      next();
    } catch {
      return res.status(401).json({ error: "Firebase oturumu geçersiz veya süresi dolmuş. Yeniden giriş yap." });
    }
  })();
}

function allowRequest(userId: string, route: string, limit: number) {
  const now = Date.now();
  const key = `${userId}:${route}`;
  const previous = requestWindows.get(key);
  if (!previous || now - previous.startedAt >= 60_000) {
    requestWindows.set(key, { startedAt: now, count: 1 });
    return true;
  }
  if (previous.count >= limit) return false;
  previous.count += 1;
  return true;
}

async function callGroq(messages: ChatMessage[]) {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) throw new Error("GROQ_API_KEY_MISSING");
  const response = await fetch(GROQ_ENDPOINT, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: process.env.GROQ_MODEL || DEFAULT_GROQ_MODEL, messages, temperature: 0.6 }),
    signal: AbortSignal.timeout(45_000),
  });
  if (!response.ok) {
    const error = new Error(`GROQ_HTTP_${response.status}`);
    Object.assign(error, { status: response.status });
    throw error;
  }
  const data = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) throw new Error("GROQ_EMPTY_RESPONSE");
  return content;
}

function parseJsonResponse(content: string): unknown {
  const cleaned = content.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  try { return JSON.parse(cleaned); } catch {
    const first = cleaned.indexOf("[");
    const last = cleaned.lastIndexOf("]");
    if (first >= 0 && last > first) return JSON.parse(cleaned.slice(first, last + 1));
    const objectStart = cleaned.indexOf("{");
    const objectEnd = cleaned.lastIndexOf("}");
    if (objectStart >= 0 && objectEnd > objectStart) return JSON.parse(cleaned.slice(objectStart, objectEnd + 1));
    throw new Error("GROQ_INVALID_JSON");
  }
}

function normaliseGeneratedQuestion(raw: any, index: number, defaults: { subject: string; topic: string; difficulty: string }) {
  const question = typeof raw?.question === "string" ? raw.question.trim() : typeof raw?.text === "string" ? raw.text.trim() : "";
  const rawOptions = raw?.options;
  const labels = ["A", "B", "C", "D"];
  const options = Array.isArray(rawOptions)
    ? rawOptions.slice(0, 4).map((option: any, optionIndex: number) => ({
        id: String(option?.id ?? labels[optionIndex]).toUpperCase(),
        text: typeof option === "string" ? option.trim() : String(option?.text ?? "").trim(),
      }))
    : rawOptions && typeof rawOptions === "object"
      ? labels.map((id) => ({ id, text: String(rawOptions[id] ?? rawOptions[id.toLowerCase()] ?? "").trim() }))
      : [];
  const answerText = String(raw?.answer ?? "").trim().toUpperCase();
  const answer = answerText.match(/\b[A-D]\b/)?.[0] ?? answerText.slice(0, 1);
  if (!question || options.length !== 4 || options.some((option: { text: string }) => !option.text) || !labels.includes(answer)) return null;
  const difficulty = ["Kolay", "Orta", "Zor"].includes(raw?.difficulty) ? raw.difficulty : defaults.difficulty;
  return {
    id: `ai-${Date.now()}-${index}`,
    grade: "8. sınıf",
    subject: typeof raw.subject === "string" && raw.subject.trim() ? raw.subject.trim() : defaults.subject,
    topic: typeof raw.topic === "string" && raw.topic.trim() ? raw.topic.trim() : defaults.topic,
    difficulty,
    question,
    options,
    answer,
    explanation: typeof raw.explanation === "string" ? raw.explanation.trim() : "",
    source: "groq",
  };
}

async function callManusApi(path: string, init: RequestInit) {
  const baseUrl = process.env.MANUS_API_URL;
  const apiKey = process.env.MANUS_API_KEY;
  if (!baseUrl || !apiKey) return null;
  return fetch(`${baseUrl}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", ...(init.headers ?? {}) },
  });
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  app.set("trust proxy", 1);
  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ limit: "2mb", extended: true }));
  const allowedOrigins = new Set((process.env.CORS_ORIGINS || "https://dalinileyikanirim12345-dot.github.io,https://appassets.androidplatform.net,neh://app,http://localhost:3000,http://localhost:3001,http://localhost:4173").split(",").map((origin) => origin.trim()).filter(Boolean));
  app.use((req, res, next) => {
    const origin = req.get("origin");
    const sameOrigin = origin ? (() => { try { return new URL(origin).host === req.get("host"); } catch { return false; } })() : false;
    if (!origin || allowedOrigins.has(origin) || sameOrigin) res.setHeader("Access-Control-Allow-Origin", origin || "*");
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    if (req.method === "OPTIONS") return res.sendStatus(204);
    next();
  });
  app.get("/api/health", (_req, res) => res.json({ status: "ok", provider: "groq", aiConfigured: Boolean(process.env.GROQ_API_KEY) }));
  app.get("/api/coach/questions", requireFirebaseUser, async (req: AuthenticatedRequest, res) => {
    const userId = req.firebaseUid ?? "";
    if (!allowRequest(userId, "questions", 30)) return res.status(429).json({ error: "Bir dakikada çok fazla soru istendi. Biraz bekleyip yeniden dene." });
    const requested = Number(req.query.count ?? 1);
    const count = Number.isFinite(requested) ? Math.max(1, Math.min(20, Math.floor(requested))) : 1;
    const subjectParam = typeof req.query.subject === "string" ? req.query.subject : "Tümü";
    const topicParam = typeof req.query.topic === "string" ? req.query.topic : "Tümü";
    const difficultyParam = typeof req.query.difficulty === "string" ? req.query.difficulty : "Tümü";
    const subject = subjectParam === "Tümü" ? "8. sınıf LGS derslerinden uygun bir ders" : subjectParam.slice(0, 80);
    const topic = topicParam === "Tümü" ? "müfredata uygun farklı bir ünite" : topicParam.slice(0, 100);
    const difficulty = ["Kolay", "Orta", "Zor"].includes(difficultyParam) ? difficultyParam : "Orta";
    const previousQuestion = typeof req.query.previous === "string" ? req.query.previous.trim().slice(0, 240) : "";
    try {
      const content = await callGroq([
        { role: "system", content: "Sen 8. sınıf LGS soru editörüsün. Müfredata uygun, özgün, doğru cevabı ve çözümü kontrol edilmiş çoktan seçmeli sorular yaz. Açıklama alanında 4-7 somut çözüm adımı ver. Yalnızca JSON döndür; açıklama veya markdown ekleme." },
        { role: "user", content: `Tam olarak ${count} adet özgün LGS sorusu oluştur. Ders: ${subject}. Ünite: ${topic}. Zorluk: ${difficulty}. Daha önceki şablonları tekrar etme. ${previousQuestion ? `Özellikle şu son sorudan farklı bir kazanım/ifade ve sayılar kullan: ${previousQuestion}` : ""} JSON biçimi: {"questions":[{"subject":"...","topic":"...","difficulty":"Kolay|Orta|Zor","question":"...","options":[{"id":"A","text":"..."},{"id":"B","text":"..."},{"id":"C","text":"..."},{"id":"D","text":"..."}],"answer":"A","explanation":"4-7 numaralı adımda ayrıntılı çözüm"}]}. Her soruda yalnızca bir doğru seçenek olsun; çözümü matematiksel ve bilgi yönünden kontrol et.` },
      ]);
      const parsed = parseJsonResponse(content) as any;
      const items = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.questions) ? parsed.questions : [];
      const questions = items.slice(0, count).map((item: any, index: number) => normaliseGeneratedQuestion(item, index, { subject: subjectParam, topic: topicParam, difficulty })).filter(Boolean);
      if (!questions.length) throw new Error("GROQ_INVALID_QUESTIONS");
      return res.json({ questions, source: "groq", count: questions.length });
    } catch (error) {
      const message = error instanceof Error ? error.message : "UNKNOWN";
      if (message === "GROQ_API_KEY_MISSING") return res.status(503).json({ error: "Canlı AI soru üretimi için sunucuda GROQ_API_KEY ayarlanmalı." });
      const status = Number((error as { status?: number })?.status);
      console.warn(`[LGSKoç] Groq question generation failed (${status || message.slice(0, 80)}).`);
      return res.status(502).json({ error: "AI bu isteğe soru üretemedi. Biraz sonra yeniden dene." });
    }
  });
  app.get("/api/platform/config.js", (_req, res) => {
    res.set("Cache-Control", "no-store").type("application/javascript").send(publicPlatformScript());
  });
  app.post("/api/coach/chat", requireFirebaseUser, async (req: AuthenticatedRequest, res) => {
    const userId = req.firebaseUid ?? "";
    if (!allowRequest(userId, "chat", 40)) return res.status(429).json({ error: "Bir dakikada çok fazla mesaj gönderildi. Biraz bekleyip yeniden dene." });
    const message = typeof req.body?.message === "string" ? req.body.message.trim().slice(0, 2000) : "";
    if (!message) return res.status(400).json({ error: "Mesaj gerekli." });
    if (containsOffensiveLanguage(message)) return res.status(422).json({ error: moderationWarning, moderated: true });
    const history = Array.isArray(req.body?.history)
      ? req.body.history.slice(-8).filter((item: any) => ["assistant", "user"].includes(item?.role) && typeof item?.content === "string").map((item: any) => ({ role: item.role, content: item.content.slice(0, 2000) })) as ChatMessage[]
      : [];
    try {
      const reply = await callGroq([{ role: "system", content: coachSystemPrompt }, ...history, { role: "user", content: message }]);
      return res.json({ reply, source: "groq" });
    } catch (error) {
      const message = error instanceof Error ? error.message : "UNKNOWN";
      if (message === "GROQ_API_KEY_MISSING") return res.status(503).json({ error: "Canlı koç için sunucuda GROQ_API_KEY ayarlanmalı. Hazır yerel yanıt kullanılmıyor." });
      const status = Number((error as { status?: number })?.status);
      console.warn(`[LGSKoç] Groq chat failed (${status || message.slice(0, 80)}).`);
      return res.status(502).json({ error: "AI servisi şu anda yanıt vermedi. Biraz sonra yeniden dene." });
    }
  });
  app.post("/api/coach/image", requireFirebaseUser, async (req: AuthenticatedRequest, res) => {
    if (!allowRequest(req.firebaseUid ?? "", "image", 10)) return res.status(429).json({ error: "Görsel isteği sınırına ulaşıldı. Biraz bekleyip yeniden dene." });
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
    } catch {
      console.warn("[LGSKoç] Image service unavailable.");
    }
    return res.status(503).json({ error: "Görsel üretim servisi yapılandırılmamış." });
  });
  registerOAuthRoutes(app);
  app.use("/api/trpc", createExpressMiddleware({ router: appRouter, createContext }));
  app.use("/api", (_req, res) => res.status(404).json({ error: "Sayfa veya API yolu bulunamadı.", code: 404 }));
  if (process.env.NODE_ENV === "development") await setupVite(app, server);
  else serveStatic(app);

  const port = Number(process.env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  server.on("error", (error) => { console.error("Server failed:", error.message); process.exit(1); });
  server.listen(port, "0.0.0.0", () => console.log(`Server listening on port ${port}`));
}

startServer().catch((error) => { console.error(error); process.exit(1); });
