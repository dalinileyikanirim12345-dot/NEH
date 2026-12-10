import { useState, type FormEvent, type ReactNode } from "react";
import { createUserWithEmailAndPassword, sendPasswordResetEmail, signInWithEmailAndPassword } from "firebase/auth";
import { KeyRound, Mail, ShieldCheck, Sparkles } from "lucide-react";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/contexts/AuthContext";

type AuthMode = "login" | "signup";

function messageForAuthError(error: unknown) {
  const code = typeof error === "object" && error !== null && "code" in error ? String(error.code) : "";
  const messages: Record<string, string> = {
    "auth/email-already-in-use": "Bu e-posta ile bir hesap zaten var. Giriş yapmayı dene.",
    "auth/invalid-email": "E-posta adresini kontrol et.",
    "auth/invalid-credential": "E-posta veya şifre doğru değil.",
    "auth/user-disabled": "Bu hesap devre dışı bırakılmış.",
    "auth/too-many-requests": "Çok fazla deneme yapıldı. Biraz bekleyip tekrar dene.",
    "auth/weak-password": "Şifre en az 6 karakter olmalı.",
    "auth/network-request-failed": "İnternet bağlantısını kontrol edip tekrar dene.",
    "auth/operation-not-allowed": "Firebase Console'da E-posta/Şifre girişini etkinleştirmen gerekiyor.",
  };
  return messages[code] ?? "İşlem tamamlanamadı. Firebase ayarlarını ve internet bağlantını kontrol et.";
}

export default function AuthGate({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (mode === "signup") await createUserWithEmailAndPassword(auth, email.trim(), password);
      else await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (reason) {
      setError(messageForAuthError(reason));
    } finally {
      setBusy(false);
    }
  };

  const resetPassword = async () => {
    setError("");
    setNotice("");
    if (!email.trim()) {
      setError("Önce e-posta adresini yaz, sonra şifre sıfırlama bağlantısını iste.");
      return;
    }
    setBusy(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setNotice("Şifre sıfırlama bağlantısı e-posta adresine gönderildi.");
    } catch (reason) {
      setError(messageForAuthError(reason));
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <main className="auth-loading" aria-live="polite"><span className="auth-spinner" /> Hesap kontrol ediliyor…</main>;
  if (user) return <>{children}</>;

  return <main className="auth-page">
    <section className="auth-card" aria-labelledby="auth-title">
      <div className="auth-brand"><span className="auth-brand-icon"><Sparkles size={20} /></span><span>ÖĞRENCİ HAYATI <b>/ NEH</b></span></div>
      <div className="auth-heading"><span className="eyebrow">8. SINIF · LGS ÇALIŞMA ALANI</span><h1 id="auth-title">{mode === "login" ? "Koçuna giriş yap" : "Hesabını oluştur"}</h1><p>{mode === "login" ? "Çalışma alanına devam etmek için e-posta ve şifreni kullan." : "Hedeflerini ve deneme kayıtlarını hesabınla kullanmaya başla."}</p></div>
      <form className="auth-form" onSubmit={submit}>
        <label htmlFor="auth-email"><span><Mail size={15} /> E-posta</span><input id="auth-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="ornek@eposta.com" required /></label>
        <label htmlFor="auth-password"><span><KeyRound size={15} /> Şifre</span><input id="auth-password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="En az 6 karakter" minLength={6} required /></label>
        {error && <p className="auth-error" role="alert">{error}</p>}
        {notice && <p className="auth-notice" role="status">{notice}</p>}
        <button className="auth-submit" type="submit" disabled={busy}>{busy ? "Bekle…" : mode === "login" ? "Giriş yap" : "Hesap oluştur"}</button>
      </form>
      {mode === "login" && <button type="button" className="auth-link auth-reset" onClick={resetPassword} disabled={busy}>Şifremi unuttum</button>}
      <div className="auth-switch">{mode === "login" ? "İlk kez mi geliyorsun?" : "Zaten hesabın var mı?"}<button type="button" className="auth-link" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); setNotice(""); }}>{mode === "login" ? "Hesap oluştur" : "Giriş yap"}</button></div>
      <p className="auth-privacy"><ShieldCheck size={15} /> Oturum Firebase tarafından doğrulanır. Şifren uygulamada saklanmaz.</p>
    </section>
  </main>;
}
