export type LocalAiStatus = "idle" | "downloading" | "preparing" | "ready" | "error";
export type LocalAiSnapshot = { status: LocalAiStatus; downloadedBytes?: number; totalBytes?: number; speedBytesPerSecond?: number; etaSeconds?: number; error?: string };
const state: LocalAiSnapshot = { status: "ready" };
const listeners = new Set<(value: LocalAiSnapshot) => void>();
export function getLocalAiState() { return state; }
export function subscribeLocalAi(listener: (value: LocalAiSnapshot) => void) { listeners.add(listener); listener(state); return () => { listeners.delete(listener); }; }
export function localAiSupported() { return false; }
export async function localChat(_message: string, _history: Array<{ role: "user" | "assistant"; content: string }> = [], _onText?: (text: string) => void): Promise<string> { throw new Error("Çevrimdışı öğretmen yedeği kullanılacak."); }
export type GeneratedQuestion = { id: string; grade: string; subject: string; topic: string; difficulty: string; question: string; options: Array<{ id: string; text: string }>; answer: string; explanation: string; source: "local" };
export async function generateLocalQuestion(_subject: string, _topic: string, _difficulty: string, _recentQuestions: string[] = []): Promise<GeneratedQuestion> { throw new Error("Cihaz modeli indirilmedi; doğrulanmış soru bankası kullanılacak."); }
export async function explainLocalQuestion(question: { explanation: string }, _selectedAnswer: string): Promise<string> { return question.explanation; }
