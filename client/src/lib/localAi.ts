import type { Conversation, Engine, Message } from "@litert-lm/core";

const MODEL_URL = "https://huggingface.co/litert-community/Qwen3-0.6B/resolve/8d42ab5f1db14cad987fac57aeb17d070f9e180d/Qwen3-0.6B_dynamic_wi4b32_afp32.litertlm?download=true";
const MODEL_CACHE_NAME = "neh-litert-model-v2";
const PREVIOUS_MODEL_CACHE_NAME = "neh-litert-model-v1";
const MODEL_APPROVAL_KEY = "neh-local-model-approved-v2";
const SYSTEM_PROMPT = `Sen NEH Öğrenci Hayatı uygulamasının LGS çalışma koçusun. Türkçe, sade ve 8. sınıf öğrencisine uygun konuş. Sorulara doğrudan, kısa ve öğretici yanıt ver. Bilmediğin müfredat bilgisini uydurma. Matematik çözümlerinde adımları kontrol et.`;

export type LocalAiStatus = "idle" | "downloading" | "preparing" | "ready" | "error";
export type LocalAiSnapshot = { status: LocalAiStatus; downloadedBytes?: number; totalBytes?: number; speedBytesPerSecond?: number; etaSeconds?: number; error?: string };
let enginePromise: Promise<Engine> | undefined;
let currentState: LocalAiSnapshot = { status: "idle" };
const listeners = new Set<(state: LocalAiSnapshot) => void>();

function setState(state: LocalAiSnapshot) {
  currentState = state;
  listeners.forEach((listener) => listener(state));
}

export function getLocalAiState() {
  return currentState;
}

export function subscribeLocalAi(listener: (state: LocalAiSnapshot) => void) {
  listeners.add(listener);
  listener(currentState);
  return () => { listeners.delete(listener); };
}

export function localAiSupported() {
  return typeof navigator !== "undefined" && "gpu" in navigator && Boolean(globalThis.isSecureContext);
}

function withMeasuredProgress(response: Response): ReadableStream<Uint8Array> {
  if (!response.body) throw new Error("Tarayıcı model dosyasını akış olarak sunamadı.");
  const length = Number(response.headers.get("content-length"));
  const totalBytes = Number.isFinite(length) && length > 0 ? length : undefined;
  const startedAt = performance.now();
  let downloadedBytes = 0;
  let lastUpdate = 0;
  return response.body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      downloadedBytes += chunk.byteLength;
      const now = performance.now();
      if (now - lastUpdate >= 350) {
        const elapsed = (now - startedAt) / 1000;
        const speedBytesPerSecond = elapsed > 0 ? downloadedBytes / elapsed : undefined;
        const remaining = totalBytes && speedBytesPerSecond ? (totalBytes - downloadedBytes) / speedBytesPerSecond : undefined;
        setState({ status: "downloading", downloadedBytes, totalBytes, speedBytesPerSecond, etaSeconds: remaining && remaining > 0 && remaining < 7 * 86400 ? remaining : undefined });
        lastUpdate = now;
      }
      controller.enqueue(chunk);
    },
    flush() { setState({ status: "preparing", downloadedBytes, totalBytes }); },
  }));
}

async function getEngine() {
  if (!localAiSupported()) {
    throw new Error("Bu cihaz veya tarayıcı WebGPU desteklemiyor. Güncel Chrome/Edge deneyin. Hazır soru bankası çevrimdışı kullanılabilir.");
  }
  const bundledModelUrl = import.meta.env.VITE_BUNDLED_MODEL_URL as string | undefined;
  if (!bundledModelUrl && !localStorage.getItem(MODEL_APPROVAL_KEY)) {
    const approved = window.confirm("Qwen3-0.6B INT4 yerel AI modeli yaklaşık 343 MB veri indirir ve cihazda ek bellek kullanır. İndirme yalnızca şimdi onay verirsen başlar. Devam edilsin mi?");
    if (!approved) throw new Error("Model indirilmedi. Hazır soru bankasını çevrimdışı kullanabilir veya daha sonra AI modelini indirebilirsin.");
    localStorage.setItem(MODEL_APPROVAL_KEY, "true");
    if ("caches" in window) await caches.delete(PREVIOUS_MODEL_CACHE_NAME).catch(() => false);
  }
  if (!enginePromise) {
    setState({ status: "downloading", downloadedBytes: 0 });
    enginePromise = (async () => {
      try {
        const bundled = bundledModelUrl;
        let response: Response | undefined;
        let cacheWrite: Promise<void> = Promise.resolve();
        if (!bundled && "caches" in window) {
          try {
            const cache = await caches.open(MODEL_CACHE_NAME);
            response = await cache.match(MODEL_URL);
            if (response?.body) setState({ status: "preparing" });
          } catch { /* Browser cache can be disabled or out of space. */ }
        }
        if (!response) {
          response = await fetch(bundled || MODEL_URL, { cache: "force-cache" });
          if (!response.ok) throw new Error(`Model dosyası alınamadı (HTTP ${response.status}).`);
          const length = Number(response.headers.get("content-length"));
          if (length > 0) setState({ status: "downloading", downloadedBytes: 0, totalBytes: length });
          if (!bundled && "caches" in window) {
            cacheWrite = caches.open(MODEL_CACHE_NAME).then((cache) => cache.put(MODEL_URL, response!.clone())).catch(() => undefined);
          }
          response = new Response(withMeasuredProgress(response), { headers: response.headers });
        }
        const model = response.body;
        if (!model) throw new Error("Model akışı kullanılamıyor.");
        const { Engine } = await import("@litert-lm/core");
        const engine = await Engine.create({ model, mainExecutorSettings: { maxNumTokens: 2048 } });
        await cacheWrite;
        if (!bundled && "caches" in window) await caches.delete(PREVIOUS_MODEL_CACHE_NAME).catch(() => false);
        setState({ status: "ready" });
        return engine;
      } catch (error) {
        enginePromise = undefined;
        const message = error instanceof Error ? error.message : String(error);
        setState({ status: "error", error: message });
        throw new Error(`Yerel model yüklenemedi. İnternet bağlantısını, boş depolama alanını ve WebGPU desteğini kontrol et. ${message}`);
      }
    })();
  }
  return enginePromise;
}

function messageText(message: Message) {
  if (typeof message.content === "string") return message.content.trim();
  return (message.content ?? []).filter((part) => part.type === "text").map((part) => part.text).join("\n").trim();
}

async function runPrompt(prompt: string, history: Array<{ role: "user" | "assistant"; content: string }> = [], systemPrompt = SYSTEM_PROMPT) {
  const engine = await getEngine();
  const conversation = await engine.createConversation({
    preface: {
      extra_context: { enable_thinking: false },
      messages: [
        { role: "system", content: systemPrompt },
        ...history.slice(-6).map((item) => ({ role: item.role, content: item.content })),
      ],
    },
    sessionConfig: { maxOutputTokens: 600 },
    prefillPrefaceOnInit: true,
  });
  try {
    const response = await conversation.sendMessage(prompt);
    return messageText(response);
  } finally {
    await conversation.delete();
  }
}

export async function localChat(message: string, history: Array<{ role: "user" | "assistant"; content: string }> = []) {
  const reply = await runPrompt(message, history);
  if (!reply) throw new Error("Yerel model boş yanıt verdi. Bir kez daha deneyin.");
  return reply;
}

export type GeneratedQuestion = {
  id: string;
  grade: string;
  subject: string;
  topic: string;
  difficulty: string;
  question: string;
  options: Array<{ id: string; text: string }>;
  answer: string;
  explanation: string;
  source: "local";
};

export async function generateLocalQuestion(subject: string, topic: string, difficulty: string, recentQuestions: string[] = []): Promise<GeneratedQuestion> {
  const recent = recentQuestions.slice(-5).map((item) => item.slice(0, 220)).join("\n---\n");
  const prompt = `Aşağıdaki ölçütlerle özgün, 8. sınıf LGS düzeyinde tek bir çoktan seçmeli soru hazırla. Sadece geçerli JSON döndür; markdown kullanma. Şema: {"subject":"...","topic":"...","difficulty":"Kolay|Orta|Zor","question":"...","options":[{"id":"A","text":"..."},{"id":"B","text":"..."},{"id":"C","text":"..."},{"id":"D","text":"..."}],"answer":"A|B|C|D","explanation":"Çözümü 4-7 numaralı, matematiksel/bilgisel olarak tutarlı adımda açıkla; verilenleri ve yöntemi göster."}. Ders: ${subject}. Ünite: ${topic}. Zorluk: ${difficulty}. Tek doğru seçenek olsun; diğer seçenekler makul çeldirici olsun. Önceki soruları kopyalama veya çok benzerini üretme. Son sorular: ${recent || "yok"}`;
  const raw = await runPrompt(prompt);
  const json = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "");
  const start = json.indexOf("{");
  const end = json.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("Model geçerli soru biçimi döndürmedi. Yeniden deneyin.");
  const value = JSON.parse(json.slice(start, end + 1)) as Partial<GeneratedQuestion>;
  const labels = ["A", "B", "C", "D"];
  if (!value.question || !Array.isArray(value.options) || value.options.length !== 4 || value.options.some((option) => !option?.text) || !labels.includes(String(value.answer).toUpperCase())) {
    throw new Error("Model eksik soru üretti. Yeniden deneyin.");
  }
  return {
    id: `local-${Date.now()}`,
    grade: "8. sınıf",
    subject: value.subject || subject,
    topic: value.topic || topic,
    difficulty: value.difficulty || difficulty,
    question: value.question,
    options: value.options.map((option, index) => ({ id: labels[index], text: option.text })),
    answer: String(value.answer).toUpperCase(),
    explanation: value.explanation || "",
    source: "local",
  };
}

export async function explainLocalQuestion(question: { subject: string; topic: string; question: string; options: Array<{ id: string; text: string }>; answer: string; explanation: string }, selectedAnswer: string) {
  const choices = question.options.map((option) => `${option.id}) ${option.text}`).join("\n");
  const systemPrompt = "Sen 8. sınıf öğrencisine sabırla ders anlatan LGS öğretmenisin. Cevabı kesin olan soruda, doğru cevap anahtarını değiştirmeden öğretici ve ayrıntılı bir çözüm yaz. 5-7 numaralı adım kullan; her adım somut ve soruya bağlı olsun. Verilmeyen bilgi veya işlem sonucu uydurma. Türkçe ve anlaşılır yaz.";
  const prompt = `Ders: ${question.subject}. Ünite: ${question.topic}.\nSoru: ${question.question}\nŞıklar:\n${choices}\nÖğrencinin yanlış seçimi: ${selectedAnswer}\nDoğru cevap anahtarı: ${question.answer}\nDoğrulanmış kısa çözüm: ${question.explanation || "Kısa açıklama yok."}\n\nDoğru cevabı sabit tutarak çözümü adım adım genişlet. Önce soruda verilenleri ve isteneni ayır, sonra uygulanacak kural/yöntemi açıkla, işlemleri göster ve doğru şıkkı doğrula. Öğrencinin seçiminin neden yanlış olduğunu yalnızca soru ve verilen çözümden güvenle çıkarılabiliyorsa belirt; emin değilsen seçenek hakkında ek iddia kurma. En az 5 anlamlı adım yaz.`;
  const reply = await runPrompt(prompt, [], systemPrompt);
  if (!reply) throw new Error("Yerel model ayrıntılı çözüm üretemedi.");
  return reply;
}
