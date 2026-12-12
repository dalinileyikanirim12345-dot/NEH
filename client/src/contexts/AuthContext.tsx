import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

export type LocalUser = { uid: string; displayName: string; email: string | null };
type AuthContextValue = { user: LocalUser | null; loading: boolean; offlineGuest: boolean; enterOfflineGuest: (name?: string) => void; logout: () => Promise<void> };
const AuthContext = createContext<AuthContextValue | null>(null);

function readUser(): LocalUser | null {
  try {
    const name = localStorage.getItem("neh-local-name");
    return name ? { uid: "local-device", displayName: name, email: null } : null;
  } catch { return null; }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<LocalUser | null>(() => readUser());
  const [offlineGuest, setOfflineGuest] = useState(true);
  const enterOfflineGuest = useCallback((name = "Öğrenci") => {
    const safeName = name.trim() || "Öğrenci";
    try { localStorage.setItem("neh-local-name", safeName); localStorage.setItem("neh-offline-guest", "true"); } catch { /* cihaz depolaması kapalı olabilir */ }
    setUser({ uid: "local-device", displayName: safeName, email: null });
    setOfflineGuest(true);
  }, []);
  const logout = useCallback(async () => {
    try { localStorage.removeItem("neh-local-name"); localStorage.removeItem("neh-offline-guest"); } catch { /* yerel çıkış yine tamamlanır */ }
    setUser(null);
  }, []);
  const value = useMemo(() => ({ user, loading: false, offlineGuest, enterOfflineGuest, logout }), [user, offlineGuest, enterOfflineGuest, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
