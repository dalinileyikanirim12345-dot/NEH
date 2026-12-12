export type LeaderboardEntry = { id: string; uid: string; displayName: string; name: string; points: number; solved: number };
export type LeaderboardUser = { uid: string; displayName?: string | null };
const KEY = "neh-local-leaderboard";
function read(): LeaderboardEntry[] { try { return JSON.parse(localStorage.getItem(KEY) || "[]") as LeaderboardEntry[]; } catch { return []; } }
function write(items: LeaderboardEntry[]) { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* yerel kayıt kapalı olabilir */ } }
export async function ensureLeaderboardProfile(user: LeaderboardUser) { const current = read(); if (!current.some((item) => item.uid === user.uid)) { current.push({ id: user.uid, uid: user.uid, displayName: user.displayName || "Öğrenci", name: user.displayName || "Öğrenci", points: 0, solved: 0 }); write(current); } return current; }
export async function addLeaderboardPoints(user: LeaderboardUser, points: number, solved = 1) { const current = await ensureLeaderboardProfile(user); const item = current.find((entry) => entry.uid === user.uid); if (item) { item.points += points; item.solved += solved; } write(current.sort((a, b) => b.points - a.points)); return current; }
export async function getLeaderboard() { return read().sort((a, b) => b.points - a.points); }
export function subscribeLeaderboard(onChange: (items: LeaderboardEntry[]) => void, onError?: () => void) { void onError; onChange(read()); return () => undefined; }
