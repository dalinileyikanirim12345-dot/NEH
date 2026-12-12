import { AutoModelForCausalLM, AutoTokenizer, TextStreamer, type PreTrainedModel, type PreTrainedTokenizer, type Tensor } from "@huggingface/transformers";

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };
type Incoming =
  | { type: "load"; repo: string }
  | { type: "generate"; id: string; messages: ChatMessage[]; maxTokens: number; temperature: number };

let tokenizer: PreTrainedTokenizer | null = null;
let model: PreTrainedModel | null = null;
const fileBytes = new Map<string, number>();

const post = (message: unknown) => (self as unknown as Worker).postMessage(message);

function onProgress(event: { status: string; file?: string; loaded?: number; total?: number }) {
  if (event.status !== "progress" || !event.file) return;
  fileBytes.set(event.file, event.loaded ?? 0);
  let loaded = 0;
  fileBytes.forEach((value) => { loaded += value; });
  post({ type: "progress", loaded });
}

async function load(repo: string) {
  fileBytes.clear();
  tokenizer = await AutoTokenizer.from_pretrained(repo, { progress_callback: onProgress });
  model = await AutoModelForCausalLM.from_pretrained(repo, { dtype: "q4", device: "wasm", progress_callback: onProgress });
  post({ type: "ready" });
}

async function generate(id: string, messages: ChatMessage[], maxTokens: number, temperature: number) {
  if (!tokenizer || !model) throw new Error("Model yüklenmedi.");
  const templateOptions = { add_generation_prompt: true, return_dict: true, enable_thinking: false } as Parameters<PreTrainedTokenizer["apply_chat_template"]>[1];
  const inputs = tokenizer.apply_chat_template(messages, templateOptions) as unknown as { input_ids: Tensor; attention_mask: Tensor };
  let text = "";
  const streamer = new TextStreamer(tokenizer, {
    skip_prompt: true,
    skip_special_tokens: true,
    callback_function: (chunk: string) => { text += chunk; post({ type: "token", id, text }); },
  });
  await model.generate({ ...inputs, max_new_tokens: maxTokens, do_sample: temperature > 0, temperature: Math.max(temperature, 0.01), top_p: 0.9, repetition_penalty: 1.1, streamer });
  post({ type: "done", id, text });
}

self.onmessage = async (event: MessageEvent<Incoming>) => {
  const data = event.data;
  try {
    if (data.type === "load") await load(data.repo);
    else await generate(data.id, data.messages, data.maxTokens, data.temperature);
  } catch (cause) {
    post({ type: "error", id: data.type === "generate" ? data.id : undefined, message: cause instanceof Error ? cause.message : String(cause) });
  }
};
