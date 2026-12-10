import type { Conversation, Engine, Message } from "@litert-lm/core";

const MODEL_URI = "hf://litert-community/Qwen3-0.6B/Qwen3-0.6B_dynamic_wi4b32_afp32.litertlm";
const SYSTEM_PROMPT = `Sen NEH Öğrenci Hayatı uygulamasının LGS çalışma koçusun. Türkçe, sade ve 8. sınıf öğrencisine uygun konuş. Sorulara doğrudan, kısa ve öğretici yanıt ver. Bilmediğin müfredat bilgisini uydurma. Matematik çözümlerinde adımları kontrol et.`;

type LocalAiState = "idle" | "loading" | "ready" | "error";
let enginePromise: Promise<Engine> | undefined;
let currentState: LocalAiState = "idle";
const listeners = new Set<(state: LocalAiState) => void>();

function setState(state: LocalAiState) {
  currentState = state;
  listeners.forEach((listener) => listener(state));
}

export function getLocalAiState() {
  return currentState;
}

export function subscribeLocalAi(listener: (state: LocalAiState) => void) {
  listeners.add(listener);
  listener(currentState);
  return () => { listeners.delete(listener); };
}

export function localAiSupported() {
  return typeof navigator !== "undefined" && "gpu" in navigator && Boolean(globalThis.isSecureContext);
}

async function getEngine() {
  if (!localAiSupported()) {
    throw new Error("Bu cihaz veya tarayıcı WebGPU desteklemiyor. Güncel Chrome/Edge ya da WebGPU destekli Android WebView deneyin.");
  }
  if (!localStorage.getItem("neh-local-model-approved")) {
    const approved = window.confirm("Yerel AI modelini ilk kez indirmek için yaklaşık 344 MB internet gerekir. İndirme yalnızca şimdi onay verirsen başlar. Devam edilsin mi?");
    if (!approved) throw new Error("Model indirilmedi. Sohbet için yerel modeli ilk kullanımda indirmen gerekir.");
    localStorage.setItem("neh-local-model-approved", "true");
  }
  if (!enginePromise) {
    setState("loading");
    enginePromise = import("@litert-lm/core")
      .then(({ Engine }) => Engine.create({ model: MODEL_URI, mainExecutorSettings: { maxNumTokens: 2048 } }))
      .then((engine) => {
        setState("ready");
        return engine;
      })
      .catch((error) => {
        enginePromise = undefined;
        setState("error");
        throw new Error(`Yerel model yüklenemedi. İlk kullanımda yaklaşık 344 MB indirme gerekir. ${error instanceof Error ? error.message : ""}`);
      });
  }
  return enginePromise;
}

function messageText(message: Message) {
  if (typeof message.content === "string") return message.content.trim();
  return (message.content ?? []).filter((part) => part.type === "text").map((part) => part.text).join("\n").trim();
}

async function runPrompt(prompt: string, history: Array<{ role: "user" | "assistant"; content: string }> = []) {
  const engine = await getEngine();
  const conversation = await engine.createConversation({
    preface: {
      extra_context: { enable_thinking: false },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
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

export async function generateLocalQuestion(subject: string, topic: string, difficulty: string): Promise<GeneratedQuestion> {
  const prompt = `Aşağıdaki ölçütlerle özgün, 8. sınıf LGS düzeyinde tek bir çoktan seçmeli soru hazırla. Sadece geçerli JSON döndür; markdown kullanma. Şema: {"subject":"...","topic":"...","difficulty":"Kolay|Orta|Zor","question":"...","options":[{"id":"A","text":"..."},{"id":"B","text":"..."},{"id":"C","text":"..."},{"id":"D","text":"..."}],"answer":"A|B|C|D","explanation":"Kısa çözüm"}. Ders: ${subject}. Ünite: ${topic}. Zorluk: ${difficulty}. Tek doğru seçenek olsun; diğer seçenekler makul çeldirici olsun.`;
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
