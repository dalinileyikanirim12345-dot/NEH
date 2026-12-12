import type { ChatCompletionMessageParam, InitProgressReport, MLCEngineInterface } from "@mlc-ai/web-llm";

export type LocalAiStatus = "idle" | "downloading" | "preparing" | "ready" | "error";
export type LocalAiSnapshot = {
  status: LocalAiStatus;
  modelId?: string;
  downloadedBytes?: number;
  totalBytes?: number;
  speedBytesPerSecond?: number;
  etaSeconds?: number;
  error?: string;
};

export type LocalModel = {
  id: string;
  name: string;
  family: string;
  sizeMB: number;
  memoryMB: number;
  quality: 1 | 2 | 3 | 4;
  description: string;
  supportsThinkingToggle?: boolean;
  recommended?: boolean;
};

export const LOCAL_MODELS: LocalModel[] = [
  { id: "SmolLM2-360M-Instruct-q4f16_1-MLC", name: "SmolLM2 360M", family: "HuggingFace", sizeMB: 204, memoryMB: 376, quality: 1, description: "En küçük ve en hızlı. Türkçesi zayıf; eski telefonlar için." },
  { id: "Qwen2.5-0.5B-Instruct-q4f16_1-MLC", name: "Qwen2.5 0.5B", family: "Qwen", sizeMB: 278, memoryMB: 945, quality: 1, description: "Hafif ve hızlı. Kısa sohbet ve basit açıklamalar." },
  { id: "Qwen3-0.6B-q4f16_1-MLC", name: "Qwen3 0.6B", family: "Qwen", sizeMB: 335, memoryMB: 1403, quality: 2, description: "Boyut ve kalite dengesi. Çoğu cihaz için önerilen.", supportsThinkingToggle: true, recommended: true },
  { id: "Llama-3.2-1B-Instruct-q4f16_1-MLC", name: "Llama 3.2 1B", family: "Meta", sizeMB: 695, memoryMB: 879, quality: 2, description: "Düzenli ve anlaşılır cevaplar. Az bellek kullanır." },
  { id: "Qwen2.5-1.5B-Instruct-q4f16_1-MLC", name: "Qwen2.5 1.5B", family: "Qwen", sizeMB: 869, memoryMB: 1630, quality: 3, description: "Daha iyi Türkçe ve matematik. Orta seviye cihazlar." },
  { id: "Qwen3-1.7B-q4f16_1-MLC", name: "Qwen3 1.7B", family: "Qwen", sizeMB: 968, memoryMB: 2037, quality: 3, description: "Soru üretmede ve çözüm anlatmada belirgin şekilde daha iyi.", supportsThinkingToggle: true },
  { id: "gemma-2-2b-it-q4f16_1-MLC-1k", name: "Gemma 2 2B", family: "Google", sizeMB: 1471, memoryMB: 1583, quality: 3, description: "Akıcı anlatım. Kısa bağlam penceresi (1K)." },
  { id: "Qwen3-4B-q4f16_1-MLC", name: "Qwen3 4B", family: "Qwen", sizeMB: 2263, memoryMB: 3432, quality: 4, description: "En iyi kalite. Güçlü bilgisayar ve bol bellek gerekir.", supportsThinkingToggle: true },
];

const SELECTED_KEY = "neh-local-model";
const SYSTEM_PROMPT = "Sen 8. sınıf öğrencilerine LGS'ye hazırlıkta yardım eden sabırlı bir Türkçe çalışma öğretmenisin. Her zaman Türkçe cevap ver. Kısa, net ve adım adım anlat. Emin olmadığın bilgiyi uydurma.";

const state: LocalAiSnapshot = { status: "idle", modelId: readSelectedModelId() };
const listeners = new Set<(value: LocalAiSnapshot) => void>();
let engine: MLCEngineInterface | null = null;
let loadedModelId: string | null = null;
let loading: Promise<MLCEngineInterface> | null = null;
let queue: Promise<unknown> = Promise.resolve();

function readSelectedModelId() {
  if (typeof localStorage === "undefined") return undefined;
  const stored = localStorage.getItem(SELECTED_KEY) ?? undefined;
  return LOCAL_MODELS.some((model) => model.id === stored) ? stored : undefined;
}

function update(next: Partial<LocalAiSnapshot>, replace = false) {
  const base = replace ? { modelId: state.modelId } : state;
  const snapshot = { ...base, ...next } as LocalAiSnapshot;
  for (const key of Object.keys(state) as Array<keyof LocalAiSnapshot>) delete state[key];
  Object.assign(state, snapshot);
  const copy = { ...state };
  listeners.forEach((listener) => listener(copy));
}

export function getLocalAiState(): LocalAiSnapshot { return { ...state }; }
export function subscribeLocalAi(listener: (value: LocalAiSnapshot) => void) { listeners.add(listener); listener({ ...state }); return () => { listeners.delete(listener); }; }
export function localAiSupported() { return typeof navigator !== "undefined" && "gpu" in navigator; }
export function getModel(id?: string) { return LOCAL_MODELS.find((model) => model.id === id); }
export function getSelectedModel() { return getModel(state.modelId); }
export function getLocalModelLabel() { return getSelectedModel()?.name ?? "Yapay Öğretmen"; }

export async function isModelDownloaded(id: string) {
  const { hasModelInCache } = await import("@mlc-ai/web-llm");
  return hasModelInCache(id).catch(() => false);
}

export async function selectLocalModel(id: string) {
  const model = getModel(id);
  if (!model) throw new Error("Bilinmeyen model.");
  localStorage.setItem(SELECTED_KEY, id);
  update({ modelId: id }, true);
  return ensureEngine();
}

export async function removeLocalModel(id: string) {
  const { deleteModelAllInfoInCache } = await import("@mlc-ai/web-llm");
  if (loadedModelId === id && engine) {
    await engine.unload();
    engine = null;
    loadedModelId = null;
  }
  await deleteModelAllInfoInCache(id);
  if (state.modelId === id) {
    localStorage.removeItem(SELECTED_KEY);
    update({ status: "idle", modelId: undefined }, true);
  }
}

function ensureEngine(): Promise<MLCEngineInterface> {
  const modelId = state.modelId;
  if (!modelId) return Promise.reject(new Error("Henüz bir yapay zeka modeli seçilmedi. Model seçip indirdikten sonra yerel öğretmen çalışır."));
  if (!localAiSupported()) return Promise.reject(new Error("Bu tarayıcı WebGPU desteklemiyor. Chrome veya Edge'in güncel sürümünü dene."));
  if (engine && loadedModelId === modelId) return Promise.resolve(engine);
  if (loading) return loading;

  const model = getModel(modelId)!;
  const totalBytes = model.sizeMB * 1_000_000;
  let lastSample = { time: performance.now(), bytes: 0 };
  let speed: number | undefined;
  update({ status: "downloading", downloadedBytes: 0, totalBytes, error: undefined });

  const onProgress = (report: InitProgressReport) => {
    const fetching = /fetch/i.test(report.text) && report.progress < 1;
    if (!fetching) { update({ status: "preparing" }); return; }
    const downloadedBytes = Math.round(report.progress * totalBytes);
    const now = performance.now();
    const elapsed = (now - lastSample.time) / 1000;
    if (elapsed >= 1) {
      const instant = (downloadedBytes - lastSample.bytes) / elapsed;
      speed = speed === undefined ? instant : speed * 0.7 + instant * 0.3;
      lastSample = { time: now, bytes: downloadedBytes };
    }
    const etaSeconds = speed && speed > 0 ? Math.round((totalBytes - downloadedBytes) / speed) : undefined;
    update({ status: "downloading", downloadedBytes, totalBytes, speedBytesPerSecond: speed, etaSeconds });
  };

  loading = (async () => {
    const webllm = await import("@mlc-ai/web-llm");
    if (engine) { await engine.unload().catch(() => undefined); engine = null; loadedModelId = null; }
    const worker = new Worker(new URL("./localAi.worker.ts", import.meta.url), { type: "module" });
    const created = await webllm.CreateWebWorkerMLCEngine(worker, modelId, { initProgressCallback: onProgress });
    engine = created;
    loadedModelId = modelId;
    update({ status: "ready" }, true);
    return created;
  })().catch((cause) => {
    const message = cause instanceof Error ? cause.message : String(cause);
    const friendly = /memory|OOM|allocate/i.test(message)
      ? "Cihaz belleği bu model için yetmedi. Daha küçük bir model seç."
      : /quota|storage/i.test(message)
        ? "Tarayıcıda yeterli depolama alanı yok. Yer açıp tekrar dene."
        : `Model yüklenemedi: ${message}`;
    update({ status: "error", error: friendly }, true);
    throw new Error(friendly);
  }).finally(() => { loading = null; });

  return loading;
}

function stripThinking(text: string) {
  return text.replace(/<think>[\s\S]*?<\/think>/g, "").replace(/^[\s\S]*?<\/think>/, "").trim();
}

function runExclusive<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task, task);
  queue = run.catch(() => undefined);
  return run;
}

async function complete(messages: ChatCompletionMessageParam[], options: { onText?: (text: string) => void; maxTokens?: number; temperature?: number; json?: boolean } = {}) {
  const active = await ensureEngine();
  const model = getSelectedModel();
  return runExclusive(async () => {
    const extra = model?.supportsThinkingToggle ? { extra_body: { enable_thinking: false } } : {};
    const common = { messages, max_tokens: options.maxTokens ?? 700, temperature: options.temperature ?? 0.6, ...extra, ...(options.json ? { response_format: { type: "json_object" as const } } : {}) };
    if (!options.onText) {
      const result = await active.chat.completions.create({ ...common, stream: false });
      return stripThinking(result.choices[0]?.message?.content ?? "");
    }
    const stream = await active.chat.completions.create({ ...common, stream: true });
    let text = "";
    for await (const chunk of stream) {
      text += chunk.choices[0]?.delta?.content ?? "";
      options.onText(stripThinking(text));
    }
    return stripThinking(text);
  });
}

export async function localChat(message: string, history: Array<{ role: "user" | "assistant"; content: string }> = [], onText?: (text: string) => void): Promise<string> {
  const reply = await complete([{ role: "system", content: SYSTEM_PROMPT }, ...history.slice(-8), { role: "user", content: message }], { onText });
  if (!reply) throw new Error("Model boş cevap verdi. Tekrar dene.");
  return reply;
}

export type GeneratedQuestion = { id: string; grade: string; subject: string; topic: string; difficulty: string; question: string; options: Array<{ id: string; text: string }>; answer: string; explanation: string; source: "local" };

function extractJson(text: string) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("Model geçerli bir soru biçimi üretmedi.");
  return JSON.parse(text.slice(start, end + 1)) as Record<string, unknown>;
}

export async function generateLocalQuestion(subject: string, topic: string, difficulty: string, recentQuestions: string[] = []): Promise<GeneratedQuestion> {
  const avoid = recentQuestions.length ? `\nŞu sorulara benzemesin: ${recentQuestions.slice(-3).join(" | ")}` : "";
  const prompt = `8. sınıf LGS formatında, ${subject} dersi, "${topic}" konusunda, ${difficulty} zorlukta, 4 seçenekli (A, B, C, D) özgün bir çoktan seçmeli soru yaz. Tek bir doğru cevap olsun.${avoid}
Sadece şu JSON'u döndür:
{"question":"soru metni","options":{"A":"...","B":"...","C":"...","D":"..."},"answer":"A","explanation":"adım adım çözüm"}`;
  const raw = await complete([{ role: "system", content: SYSTEM_PROMPT }, { role: "user", content: prompt }], { maxTokens: 900, temperature: 0.8, json: true });
  const data = extractJson(raw);
  const optionsSource = data.options as Record<string, unknown> | Array<unknown> | undefined;
  const letters = ["A", "B", "C", "D"];
  const options = letters.map((id, index) => {
    const value = Array.isArray(optionsSource) ? optionsSource[index] : optionsSource?.[id];
    return { id, text: String(value ?? "").replace(/^[A-D][).:-]\s*/, "").trim() };
  });
  const answer = String(data.answer ?? "").trim().charAt(0).toUpperCase();
  const question = String(data.question ?? "").trim();
  if (!question || options.some((option) => !option.text) || !letters.includes(answer)) throw new Error("Model eksik bir soru üretti; soru bankasına geçildi.");
  return {
    id: `local-${crypto.randomUUID()}`,
    grade: "8",
    subject,
    topic,
    difficulty,
    question,
    options,
    answer,
    explanation: String(data.explanation ?? "").trim(),
    source: "local",
  };
}

export async function explainLocalQuestion(question: { question?: string; options?: Array<{ id: string; text: string }>; answer?: string; explanation: string }, selectedAnswer: string): Promise<string> {
  if (!state.modelId || !localAiSupported()) return question.explanation;
  const options = question.options?.map((option) => `${option.id}) ${option.text}`).join("\n") ?? "";
  const prompt = `Soru: ${question.question ?? ""}\n${options}\nDoğru cevap: ${question.answer ?? ""}\nÖğrencinin cevabı: ${selectedAnswer}\nKayıtlı çözüm: ${question.explanation}\n\nÖğrencinin neden yanıldığını kısaca söyle, sonra doğru cevaba giden çözümü numaralı adımlarla anlat.`;
  const reply = await complete([{ role: "system", content: SYSTEM_PROMPT }, { role: "user", content: prompt }], { maxTokens: 600, temperature: 0.3 });
  return reply || question.explanation;
}
