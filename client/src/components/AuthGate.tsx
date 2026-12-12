import { useState, type ReactNode } from "react";
import { useAuth } from "@/contexts/AuthContext";

export default function AuthGate({ children }: { children: ReactNode }) {
  const { user, loading, enterOfflineGuest } = useAuth();
  const [name, setName] = useState(() => localStorage.getItem("neh-local-name") || "");
  if (loading) return <div className="auth-loading">Hazırlanıyor…</div>;
  if (user) return <>{children}</>;
  return <main className="auth-gate"><section className="auth-card"><span className="eyebrow">ÖĞRENCİ HAYATI / NEH</span><h1>Çalışmaya hazır mısın?</h1><p>Giriş hesabı gerekmez. Adını yaz; bilgiler bu cihazda saklanır ve uygulama çevrimdışı da çalışır.</p><input value={name} onChange={(event) => setName(event.target.value)} placeholder="Adın" aria-label="Adın" onKeyDown={(event) => { if (event.key === "Enter") enterOfflineGuest(name); }} /><button onClick={() => enterOfflineGuest(name)}>Yerel olarak devam et</button></section></main>;
}
