import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  type Unsubscribe,
} from "firebase/firestore";
import type { User } from "firebase/auth";
import { db } from "@/lib/firebase";

export const QUESTION_POINTS = {
  Kolay: 3,
  Orta: 5,
  Zor: 10,
} as const;

export type QuestionDifficulty = keyof typeof QUESTION_POINTS;

export type LeaderboardEntry = {
  id: string;
  uid: string;
  displayName: string;
  points: number;
};

export function pointsForDifficulty(difficulty: string) {
  return QUESTION_POINTS[difficulty as QuestionDifficulty] ?? QUESTION_POINTS.Orta;
}

export function getLeaderboardDisplayName(user: Pick<User, "displayName" | "email" | "uid">) {
  const displayName = user.displayName?.trim();
  if (displayName) return displayName.slice(0, 80);
  const emailName = user.email?.split("@")[0]?.trim();
  if (emailName) return emailName.slice(0, 80);
  return `Öğrenci ${user.uid.slice(0, 6)}`;
}

function leaderboardRef(uid: string) {
  return doc(db, "leaderboard", uid);
}

function notifyLeaderboardUpdated() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event("neh-leaderboard-updated"));
}

export async function ensureLeaderboardProfile(user: User) {
  const ref = leaderboardRef(user.uid);
  const displayName = getLeaderboardDisplayName(user);
  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(ref);
    if (snapshot.exists()) {
      transaction.update(ref, { uid: user.uid, displayName });
      return;
    }
    transaction.set(ref, {
      uid: user.uid,
      displayName,
      points: 0,
      updatedAt: new Date().toISOString(),
    });
  });
}

export async function addLeaderboardPoints(user: User | null, amount: number) {
  if (!user || !Number.isFinite(amount) || amount <= 0) return 0;
  const points = Math.round(amount);
  const ref = leaderboardRef(user.uid);
  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(ref);
    const current = snapshot.exists() ? Math.max(0, Number(snapshot.data().points) || 0) : 0;
    transaction.set(ref, {
      uid: user.uid,
      displayName: getLeaderboardDisplayName(user),
      points: current + points,
      updatedAt: new Date().toISOString(),
    }, { merge: true });
  });
  notifyLeaderboardUpdated();
  return points;
}

function toEntry(id: string, data: Record<string, unknown>): LeaderboardEntry {
  return {
    id,
    uid: typeof data.uid === "string" && data.uid ? data.uid : id,
    displayName: typeof data.displayName === "string" && data.displayName.trim() ? data.displayName.trim() : "Öğrenci",
    points: Math.max(0, Number(data.points) || 0),
  };
}

export function subscribeLeaderboard(
  onChange: (entries: LeaderboardEntry[]) => void,
  onError?: (error: unknown) => void,
): Unsubscribe {
  const leaderboardQuery = query(collection(db, "leaderboard"), orderBy("points", "desc"));
  return onSnapshot(
    leaderboardQuery,
    (snapshot) => onChange(snapshot.docs.map((item) => toEntry(item.id, item.data() as Record<string, unknown>))),
    (error) => onError?.(error),
  );
}

export async function readLeaderboard() {
  const snapshot = await getDocs(query(collection(db, "leaderboard"), orderBy("points", "desc")));
  return snapshot.docs.map((item) => toEntry(item.id, item.data() as Record<string, unknown>));
}
