import { questionBank, type Question } from "../data/questionBank";

const PACK_KEY = "neh-offline-question-pack-v3";
export const OFFLINE_PACK_SIZE = 200;

export function hasOfflineQuestionPack() {
  try {
    const saved = localStorage.getItem(PACK_KEY);
    return Boolean(saved && (JSON.parse(saved) as Question[]).length >= OFFLINE_PACK_SIZE);
  } catch {
    return false;
  }
}

export function saveOfflineQuestionPack() {
  const pack = Array.from({ length: OFFLINE_PACK_SIZE }, (_, index) => questionBank[Math.floor(index * questionBank.length / OFFLINE_PACK_SIZE)]);
  localStorage.setItem(PACK_KEY, JSON.stringify(pack));
  return pack.length;
}

export function getOfflineQuestion(subject = "Tümü", topic = "Tümü", difficulty = "Tümü", excludeId?: string): Question {
  let source = questionBank;
  try {
    const saved = localStorage.getItem(PACK_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Question[];
      if (parsed.length >= OFFLINE_PACK_SIZE) source = parsed;
    }
  } catch { /* The bundled bank remains usable if local storage is unavailable. */ }
  let available = source.filter((question) =>
    (subject === "Tümü" || question.subject === subject) &&
    (topic === "Tümü" || question.topic === topic) &&
    (difficulty === "Tümü" || question.difficulty === difficulty) &&
    question.id !== excludeId,
  );
  if (available.length === 0 && excludeId) return getOfflineQuestion(subject, topic, difficulty);
  if (available.length === 0) available = questionBank.filter((question) => (subject === "Tümü" || question.subject === subject) && (topic === "Tümü" || question.topic === topic) && (difficulty === "Tümü" || question.difficulty === difficulty));
  return available[Math.floor(Math.random() * available.length)];
}
