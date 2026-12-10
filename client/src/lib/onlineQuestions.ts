import type { Question } from "../data/questionBank";
import { apiErrorMessage, apiFetch } from "./api";

export type QuestionFilters = { subject: string; topic: string; difficulty: string };

export function canRequestOnlineQuestions() {
  if ((import.meta.env.VITE_API_BASE_URL ?? "").trim() || import.meta.env.DEV) return true;
  if (typeof window === "undefined") return false;
  const { protocol, hostname } = window.location;
  if (protocol !== "https:" && protocol !== "http:") return false;
  if (hostname === "appassets.androidplatform.net" || hostname.endsWith(".github.io")) return false;
  return true;
}

export async function fetchOnlineQuestion(filters: QuestionFilters, previousQuestion?: string): Promise<Question> {
  const query = new URLSearchParams({
    count: "1",
    subject: filters.subject,
    topic: filters.topic,
    difficulty: filters.difficulty,
  });
  if (previousQuestion) query.set("previous", previousQuestion.slice(0, 240));

  const response = await apiFetch(`api/coach/questions?${query.toString()}`, { method: "GET", cache: "no-store" });
  if (!response.ok) throw new Error(await apiErrorMessage(response, `Canlı soru servisi yanıt vermedi (HTTP ${response.status}).`));

  const payload = await response.json() as { questions?: Array<Partial<Question>> };
  const item = payload.questions?.[0];
  const labels = ["A", "B", "C", "D"];
  if (!item || typeof item.question !== "string" || !item.question.trim() || !Array.isArray(item.options) || item.options.length !== 4) {
    throw new Error("Canlı soru servisi geçerli bir soru döndürmedi.");
  }
  const options = item.options.map((option, index) => ({ id: labels[index], text: typeof option?.text === "string" ? option.text.trim() : "" }));
  const answer = String(item.answer ?? "").toUpperCase();
  if (options.some((option) => !option.text) || !labels.includes(answer)) throw new Error("Canlı soru servisi eksik şık veya cevap döndürdü.");
  const requestedDifficulty = ["Kolay", "Orta", "Zor"].includes(filters.difficulty) ? filters.difficulty : "Orta";

  return {
    id: typeof item.id === "string" && item.id ? item.id : `online-${Date.now()}`,
    grade: "8. sınıf",
    subject: typeof item.subject === "string" && item.subject.trim() ? item.subject.trim() : filters.subject,
    topic: typeof item.topic === "string" && item.topic.trim() ? item.topic.trim() : filters.topic,
    difficulty: (typeof item.difficulty === "string" && ["Kolay", "Orta", "Zor"].includes(item.difficulty) ? item.difficulty : requestedDifficulty) as Question["difficulty"],
    question: item.question.trim(),
    options,
    answer,
    explanation: typeof item.explanation === "string" ? item.explanation.trim() : "",
  };
}
