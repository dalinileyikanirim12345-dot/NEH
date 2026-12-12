import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { browserLocalPersistence, indexedDBLocalPersistence, onAuthStateChanged, setPersistence, signOut, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";

type AuthContextValue = { user: User | null; loading: boolean; offlineGuest: boolean; enterOfflineGuest: () => void; logout: () => Promise<void> };
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [offlineGuest, setOfflineGuest] = useState(() => {
    try { return localStorage.getItem("neh-offline-guest") === "true"; } catch { return false; }
  });

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    let disposed = false;
    void setPersistence(auth, indexedDBLocalPersistence)
      .catch(() => setPersistence(auth, browserLocalPersistence))
      .catch(() => undefined)
      .finally(() => {
        if (disposed) return;
        unsubscribe = onAuthStateChanged(auth, (nextUser) => {
          if (nextUser) {
            try { localStorage.removeItem("neh-offline-guest"); } catch { /* Guest preference storage can be unavailable. */ }
            setOfflineGuest(false);
          }
          setUser(nextUser);
          setLoading(false);
        });
      });
    return () => {
      disposed = true;
      unsubscribe?.();
    };
  }, []);

  const enterOfflineGuest = useCallback(() => {
    try { localStorage.setItem("neh-offline-guest", "true"); } catch { /* Current session can still enter guest mode. */ }
    setOfflineGuest(true);
  }, []);
  const logout = useCallback(async () => {
    try { localStorage.removeItem("neh-offline-guest"); } catch { /* Sign-out should still proceed. */ }
    setOfflineGuest(false);
    await signOut(auth);
  }, []);
  const value = useMemo(() => ({ user, loading, offlineGuest, enterOfflineGuest, logout }), [user, loading, offlineGuest, enterOfflineGuest, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
