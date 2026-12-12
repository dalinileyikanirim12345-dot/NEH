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

export type LocalBackend = "webgpu-f16" | "webgpu-f32" | "cpu";

export type LocalModel = {
  id: string;
  name: string;
  family: string;
  sizeMB: number;
  memoryMB: number;
  quality: 1 | 2 | 3 | 4;
  description: string;
  webgpuF16: string;
  webgpuF32: string;
  cpu?: { repo: string; sizeMB: number };
  supportsThinkingToggle?: boolean;
  recommended?: boolean;
};

export const LOCAL_MODELS: LocalModel[] = [
  { id: "smollm2-360m", name: "SmolLM2 360M", family: "HuggingFace", sizeMB: 204, memoryMB: 376, quality: 1, description: "En küçük ve en hızlı. Türkçesi zayıf; eski telefonlar için.", webgpuF16: "SmolLM2-360M-Instruct-q4f16_1-MLC", webgpuF32: "SmolLM2-360M-Instruct-q4f32_1-MLC", cpu: { repo: "HuggingFaceTB/SmolLM2-360M-Instruct", sizeMB: 390 } },
  { id: "qwen2.5-0.5b", name: "Qwen2.5 0.5B", family: "Qwen", sizeMB: 278, memoryMB: 945, quality: 1, description: "Hafif ve hızlı. Kısa sohbet ve basit açıklamalar.", webgpuF16: "Qwen2.5-0.5B-Instruct-q4f16_1-MLC", webgpuF32: "Qwen2.5-0.5B-Instruct-q4f32_1-MLC", cpu: { repo: "onnx-community/Qwen2.5-0.5B-Instruct", sizeMB: 790 } },
  { id: "qwen3-0.6b", name: "Qwen3 0.6B", family: "Qwen", sizeMB: 335, memoryMB: 1403, quality: 2, description: "Boyut ve kalite dengesi. Çoğu cihaz için önerilen.", webgpuF16: "Qwen3-0.6B-q4f16_1-MLC", webgpuF32: "Qwen3-0.6B-q4f32_1-MLC", cpu: { repo: "onnx-community/Qwen3-0.6B-ONNX", sizeMB: 925 }, supportsThinkingToggle: true, recommended: true },
  { id: "llama3.2-1b", name: "Llama 3.2 1B", family: "Meta", sizeMB: 695, memoryMB: 879, quality: 2, description: "Düzenli ve anlaşılır cevaplar. Az bellek kullanır.", webgpuF16: "Llama-3.2-1B-Instruct-q4f16_1-MLC", webgpuF32: "Llama-3.2-1B-Instruct-q4f32_1-MLC" },
  { id: "qwen2.5-1.5b", name: "Qwen2.5 1.5B", family: "Qwen", sizeMB: 869, memoryMB: 1630, quality: 3, description: "Daha iyi Türkçe ve matematik. Orta seviye cihazlar.", webgpuF16: "Qwen2.5-1.5B-Instruct-q4f16_1-MLC", webgpuF32: "Qwen2.5-1.5B-Instruct-q4f32_1-MLC" },
  { id: "qwen3-1.7b", name: "Qwen3 1.7B", family: "Qwen", sizeMB: 968, memoryMB: 2037, quality: 3, description: "Soru üretmede ve çözüm anlatmada belirgin şekilde daha iyi.", webgpuF16: "Qwen3-1.7B-q4f16_1-MLC", webgpuF32: "Qwen3-1.7B-q4f32_1-MLC", supportsThinkingToggle: true },
  { id: "gemma2-2b", name: "Gemma 2 2B", family: "Google", sizeMB: 1471, memoryMB: 1583, quality: 3, description: "Akıcı anlatım. Kısa bağlam penceresi (1K).", webgpuF16: "gemma-2-2b-it-q4f16_1-MLC-1k", webgpuF32: "gemma-2-2b-it-q4f32_1-MLC-1k" },
  { id: "qwen3-4b", name: "Qwen3 4B", family: "Qwen", sizeMB: 2263, memoryMB: 3432, quality: 4, description: "En iyi kalite. Güçlü bilgisayar ve bol bellek gerekir.", webgpuF16: "Qwen3-4B-q4f16_1-MLC", webgpuF32: "Qwen3-4B-q4f32_1-MLC", supportsThinkingToggle: true },
];

const SELECTED_KEY = "neh-local-model";
const CPU_CACHE = "transformers-cache";
const SYSTEM_PROMPT = "Sen 8. sınıf öğrencilerine LGS'ye hazırlıkta yardım eden sabırlı bir Türkçe çalışma öğretmenisin. Her zaman Türkçe cevap ver. Kısa, net ve adım adım anlat. Emin olmadığın bilgiyi uydurma.";

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };
type CompleteOptions = { onText?: (text: string) => void; maxTokens?: number; temperature?: number; json?: boolean };
type Runner = { complete: (messages: ChatMessage[], options: CompleteOptions) => Promise<string>; unload: () => Promise<void> };

const state: LocalAiSnapshot = { status: "idle", modelId: readSelectedModelId() };
const listeners = new Set<(value: LocalAiSnapshot) => void>();
let runner: Runner | null = null;
let loadedModelId: string | null = null;
let loading: Promise<Runner> | null = null;
let queue: Promise<unknown> = Promise.resolve();
let backendPromise: Promise<LocalBackend> | null = null;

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
export function localAiSupported() { return typeof Worker !== "undefined" && typeof WebAssembly !== "undefined"; }
export function getModel(id?: string) { return LOCAL_MODELS.find((model) => model.id === id); }
export function getSelectedModel() { return getModel(state.modelId); }
export function getLocalModelLabel() { return getSelectedModel()?.name ?? "Yapay Öğretmen"; }

type GpuNavigator = Navigator & { gpu?: { requestAdapter: (options?: { powerPreference?: string }) => Promise<{ features: Set<string> } | null> } };

export function detectBackend(): Promise<LocalBackend> {
  backendPromise ??= (async () => {
    const gpu = (navigator as GpuNavigator).gpu;
    if (!gpu) return "cpu";
    try {
      const adapter = await gpu.requestAdapter({ powerPreference: "high-performance" });
      if (!adapter) return "cpu";
      return adapter.features.has("shader-f16") ? "webgpu-f16" : "webgpu-f32";
    } catch {
      return "cpu";
    }
  })();
  return backendPromise;
}

export function modelAvailableOn(model: LocalModel, backend: LocalBackend) { return backend !== "cpu" || Boolean(model.cpu); }
export function downloadSizeMB(model: LocalModel, backend: LocalBackend) { return backend === "cpu" ? model.cpu?.sizeMB ?? model.sizeMB : model.sizeMB; }
function webgpuId(model: LocalModel, backend: LocalBackend) { return backend === "webgpu-f16" ? model.webgpuF16 : model.webgpuF32; }

export async function isModelDownloaded(id: string) {
  const model = getModel(id);
  if (!model) return false;
  const backend = await detectBackend();
  if (backend === "cpu") {
    if (!model.cpu || typeof caches === "undefined") return false;
    const cache = await caches.open(CPU_CACHE);
    const keys = await cache.keys();
    return keys.some((request) => request.url.includes(model.cpu!.repo) && request.url.includes(".onnx"));
  }
  const { hasModelInCache } = await import("@mlc-ai/web-llm");
  return hasModelInCache(webgpuId(model, backend)).catch(() => false);
}

export async function selectLocalModel(id: string) {
  if (!getModel(id)) throw new Error("Bilinmeyen model.");
  localStorage.setItem(SELECTED_KEY, id);
  update({ modelId: id }, true);
  return ensureRunner();
}

export async function removeLocalModel(id: string) {
  const model = getModel(id);
  if (!model) return;
  if (loadedModelId === id && runner) {
    await runner.unload();
    runner = null;
    loadedModelId = null;
  }
  const backend = await detectBackend();
  if (backend === "cpu" && model.cpu && typeof caches !== "undefined") {
    const cache = await caches.open(CPU_CACHE);
    const keys = await cache.keys();
    await Promise.all(keys.filter((request) => request.url.includes(model.cpu!.repo)).map((request) => cache.delete(request)));
  } else if (backend !== "cpu") {
    const { deleteModelAllInfoInCache } = await import("@mlc-ai/web-llm");
    await deleteModelAllInfoInCache(webgpuId(model, backend));
  }
  if (state.modelId === id) {
    localStorage.removeItem(SELECTED_KEY);
    update({ status: "idle", modelId: undefined }, true);
  }
}

function createProgressTracker(totalBytes: number) {
  let lastSample = { time: performance.now(), bytes: 0 };
  let speed: number | undefined;
  return (downloadedBytes: number) => {
    const clamped = Math.min(downloadedBytes, totalBytes);
    const now = performance.now();
    const elapsed = (now - lastSample.time) / 1000;
    if (elapsed >= 1) {
      const instant = Math.max(0, (clamped - lastSample.bytes) / elapsed);
      speed = speed === undefined ? instant : speed * 0.7 + instant * 0.3;
      lastSample = { time: now, bytes: clamped };
    }
    const etaSeconds = speed && speed > 0 ? Math.round((totalBytes - clamped) / speed) : undefined;
    update({ status: "downloading", downloadedBytes: clamped, totalBytes, speedBytesPerSecond: speed, etaSeconds });
  };
}

function stripThinking(text: string) {
  return text.replace(/<think>[\s\S]*?<\/think>/g, "").replace(/^[\s\S]*?<\/think>/, "").trim();
}

async function createWebGpuRunner(model: LocalModel, backend: LocalBackend, totalBytes: number): Promise<Runner> {
  const webllm = await import("@mlc-ai/web-llm");
  const track = createProgressTracker(totalBytes);
  const onProgress = (report: InitProgressReport) => {
    if (/fetch/i.test(report.text) && report.progress < 1) track(Math.round(report.progress * totalBytes));
    else update({ status: "preparing" });
  };
  const worker = new Worker(new URL("./localAi.worker.ts", import.meta.url), { type: "module" });
  let engine: MLCEngineInterface;
  try {
    engine = await webllm.CreateWebWorkerMLCEngine(worker, webgpuId(model, backend), { initProgressCallback: onProgress });
  } catch (cause) {
    worker.terminate();
    throw cause;
  }
  return {
    async complete(messages, options) {
      const extra = model.supportsThinkingToggle ? { extra_body: { enable_thinking: false } } : {};
      const common = { messages: messages as ChatCompletionMessageParam[], max_tokens: options.maxTokens ?? 700, temperature: options.temperature ?? 0.6, ...extra, ...(options.json ? { response_format: { type: "json_object" as const } } : {}) };
      if (!options.onText) {
        const result = await engine.chat.completions.create({ ...common, stream: false });
        return stripThinking(result.choices[0]?.message?.content ?? "");
      }
      const stream = await engine.chat.completions.create({ ...common, stream: true });
      let text = "";
      for await (const chunk of stream) {
        text += chunk.choices[0]?.delta?.content ?? "";
        options.onText(stripThinking(text));
      }
      return stripThinking(text);
    },
    async unload() { await engine.unload().catch(() => undefined); worker.terminate(); },
  };
}

async function createCpuRunner(model: LocalModel, totalBytes: number): Promise<Runner> {
  const worker = new Worker(new URL("./localAiCpu.worker.ts", import.meta.url), { type: "module" });
  const track = createProgressTracker(totalBytes);
  const pending = new Map<string, { resolve: (text: string) => void; reject: (error: Error) => void; onText?: (text: string) => void }>();

  await new Promise<void>((resolve, reject) => {
    worker.onmessage = (event: MessageEvent) => {
      const data = event.data as { type: string; loaded?: number; message?: string };
      if (data.type === "progress") {
        if ((data.loaded ?? 0) >= totalBytes * 0.98) update({ status: "preparing" });
        else track(data.loaded ?? 0);
      } else if (data.type === "ready") resolve();
      else if (data.type === "error") reject(new Error(data.message));
    };
    worker.onerror = (event) => reject(new Error(event.message || "İşlemci modeli başlatılamadı."));
    worker.postMessage({ type: "load", repo: model.cpu!.repo });
  }).catch((cause) => { worker.terminate(); throw cause; });

  worker.onmessage = (event: MessageEvent) => {
    const data = event.data as { type: string; id?: string; text?: string; message?: string };
    const job = data.id ? pending.get(data.id) : undefined;
    if (!job) return;
    if (data.type === "token") job.onText?.(stripThinking(data.text ?? ""));
    else if (data.type === "done") { pending.delete(data.id!); job.resolve(stripThinking(data.text ?? "")); }
    else if (data.type === "error") { pending.delete(data.id!); job.reject(new Error(data.message)); }
  };

  return {
    complete(messages, options) {
      const id = crypto.randomUUID();
      return new Promise<string>((resolve, reject) => {
        pending.set(id, { resolve, reject, onText: options.onText });
        worker.postMessage({ type: "generate", id, messages, maxTokens: Math.min(options.maxTokens ?? 500, 500), temperature: options.temperature ?? 0.6 });
      });
    },
    async unload() { worker.terminate(); pending.forEach((job) => job.reject(new Error("Model kapatıldı."))); pending.clear(); },
  };
}

function friendlyError(cause: unknown) {
  const message = cause instanceof Error ? cause.message : String(cause);
  if (/memory|OOM|allocate|out of range/i.test(message)) return "Cihaz belleği bu model için yetmedi. Daha küçük bir model seç.";
  if (/quota|storage/i.test(message)) return "Tarayıcıda yeterli depolama alanı yok. Yer açıp tekrar dene.";
  if (/fetch|network|Failed to load/i.test(message)) return "Model dosyaları indirilemedi. İnternet bağlantını kontrol edip tekrar dene.";
  return `Model yüklenemedi: ${message}`;
}

function ensureRunner(): Promise<Runner> {
  const modelId = state.modelId;
  if (!modelId) return Promise.reject(new Error("Henüz bir yapay zeka modeli seçilmedi. Model seçip indirdikten sonra yerel öğretmen çalışır."));
  if (runner && loadedModelId === modelId) return Promise.resolve(runner);
  if (loading) return loading;

  const model = getModel(modelId)!;
  loading = (async () => {
    const backend = await detectBackend();
    if (!modelAvailableOn(model, backend)) throw new Error(`${model.name} bu cihazda çalışamaz (WebGPU gerekli). SmolLM2, Qwen2.5 0.5B veya Qwen3 0.6B seç.`);
    const totalBytes = downloadSizeMB(model, backend) * 1_000_000;
    update({ status: "downloading", downloadedBytes: 0, totalBytes, error: undefined });
    if (runner) { await runner.unload(); runner = null; loadedModelId = null; }
    let created: Runner;
    if (backend === "cpu") created = await createCpuRunner(model, totalBytes);
    else {
      try {
        created = await createWebGpuRunner(model, backend, totalBytes);
      } catch (cause) {
        if (!model.cpu) throw cause;
        backendPromise = Promise.resolve("cpu");
        update({ status: "downloading", downloadedBytes: 0, totalBytes: model.cpu.sizeMB * 1_000_000 });
        created = await createCpuRunner(model, model.cpu.sizeMB * 1_000_000);
      }
    }
    runner = created;
    loadedModelId = modelId;
    update({ status: "ready" }, true);
    return created;
  })().catch((cause) => {
    const message = friendlyError(cause);
    update({ status: "error", error: message }, true);
    throw new Error(message);
  }).finally(() => { loading = null; });

  return loading;
}

async function complete(messages: ChatMessage[], options: CompleteOptions = {}) {
  const active = await ensureRunner();
  const run = queue.then(() => active.complete(messages, options), () => active.complete(messages, options));
  queue = run.catch(() => undefined);
  return run;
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
  return { id: `local-${crypto.randomUUID()}`, grade: "8", subject, topic, difficulty, question, options, answer, explanation: String(data.explanation ?? "").trim(), source: "local" };
}

export async function explainLocalQuestion(question: { question?: string; options?: Array<{ id: string; text: string }>; answer?: string; explanation: string }, selectedAnswer: string): Promise<string> {
  if (!state.modelId) return question.explanation;
  const options = question.options?.map((option) => `${option.id}) ${option.text}`).join("\n") ?? "";
  const prompt = `Soru: ${question.question ?? ""}\n${options}\nDoğru cevap: ${question.answer ?? ""}\nÖğrencinin cevabı: ${selectedAnswer}\nKayıtlı çözüm: ${question.explanation}\n\nÖğrencinin neden yanıldığını kısaca söyle, sonra doğru cevaba giden çözümü numaralı adımlarla anlat.`;
  const reply = await complete([{ role: "system", content: SYSTEM_PROMPT }, { role: "user", content: prompt }], { maxTokens: 600, temperature: 0.3 });
  return reply || question.explanation;
}
