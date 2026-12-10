import { useState, type FormEvent, type ReactNode } from "react";
import { createUserWithEmailAndPassword, sendPasswordResetEmail, signInWithEmailAndPassword } from "firebase/auth";
import { ArrowRight, BookOpenCheck, Check, Eye, EyeOff, KeyRound, LockKeyhole, Mail, ShieldCheck, Sparkles } from "lucide-react";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/contexts/AuthContext";

type AuthMode = "login" | "signup";

function messageForAuthError(error: unknown) {
  const code = typeof error === "object" && error !== null && "code" in error ? String(error.code) : "";
  const messages: Record<string, string> = {
    "auth/email-already-in-use": "Bu e-posta ile bir hesap zaten var. Giriş yapmayı deneyebilirsin.",
    "auth/invalid-email": "E-posta adresini kontrol et.",
    "auth/invalid-credential": "E-posta veya şifre doğru değil. Bilgilerini kontrol edip yeniden dene.",
    "auth/invalid-login-credentials": "E-posta veya şifre doğru değil. Bilgilerini kontrol edip yeniden dene.",
    "auth/user-not-found": "Bu e-posta ile kayıtlı bir hesap bulunamadı. Yeni hesap oluşturabilirsin.",
    "auth/wrong-password": "Şifre doğru değil. Tekrar dene veya şifreni sıfırla.",
    "auth/user-disabled": "Bu hesap devre dışı bırakılmış. Proje yöneticisiyle iletişime geç.",
    "auth/too-many-requests": "Çok fazla deneme yapıldı. Birkaç dakika bekleyip yeniden dene.",
    "auth/weak-password": "Şifre en az 6 karakter olmalı.",
    "auth/network-request-failed": "Bağlantı kurulamadı. İnternet bağlantını kontrol edip yeniden dene.",
    "auth/operation-not-allowed": "E-posta/şifre girişi Firebase Console'da etkin değil. Authentication > Sign-in method bölümünden açılmalı.",
    "auth/unauthorized-domain": "Bu site Firebase'de yetkili değil. Firebase Console > Authentication > Settings > Authorized domains bölümüne dalinileyikanirim12345-dot.github.io adresini ekle.",
    "auth/invalid-api-key": "Firebase API anahtarı geçersiz. Firebase yapılandırmasını kontrol etmek gerekiyor.",
  };
  return messages[code] ?? "İşlem tamamlanamadı. İnternet bağlantını ve Firebase Authentication ayarlarını kontrol edip yeniden dene.";
}

export default function AuthGate({ children }: { children: ReactNode }) {
  const { user, loading, offlineGuest, enterOfflineGuest } = useAuth();
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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

  const switchMode = () => {
    setMode(mode === "login" ? "signup" : "login");
    setError("");
    setNotice("");
  };

  if (loading) return <main className="auth-loading" aria-live="polite"><span className="auth-spinner" /> Hesabın kontrol ediliyor…</main>;
  if (user || offlineGuest) return <>{children}</>;

  return <main className="auth-page">
    <div className="auth-shell">
      <section className="auth-showcase" aria-label="Öğrenci Hayatı hakkında">
        <div className="auth-brand"><span className="auth-brand-icon"><Sparkles size={19} /></span><span>ÖĞRENCİ HAYATI <b>/ NEH</b></span></div>
        <div className="auth-showcase-copy">
          <span className="auth-kicker"><span /> LGS ÇALIŞMA ALANIN</span>
          <h1>Her gün küçük bir adım.<br /><em>Büyük bir ilerleme.</em></h1>
          <p>Planını kur, hedefini takip et ve takıldığın soruları kişisel çalışma koçunla çöz.</p>
        </div>
        <div className="auth-preview" aria-hidden="true">
          <div className="auth-preview-top"><span><BookOpenCheck size={16} /> BUGÜNÜN PLANI</span><span className="auth-preview-live"><i /> HAZIR</span></div>
          <div className="auth-progress-title"><strong>Günlük soru hedefi</strong><b>0 <small>/ 120</small></b></div>
          <div className="auth-progress-track"><i /></div>
          <div className="auth-progress-meta"><span>Bugün başlayabilirsin</span><span>%0</span></div>
          <div className="auth-preview-bottom"><span><Check size={14} /> Kendi hızında çalış</span><span><Check size={14} /> İlerlemeni kaydet</span></div>
        </div>
        <p className="auth-showcase-foot"><LockKeyhole size={14} /> Hesabın Firebase ile güvenli biçimde korunur.</p>
        <div className="auth-orbit auth-orbit-one" /><div className="auth-orbit auth-orbit-two" />
      </section>

      <section className="auth-panel" aria-labelledby="auth-title">
        <div className="auth-mobile-brand"><span className="auth-brand-icon"><Sparkles size={18} /></span><span>ÖĞRENCİ HAYATI <b>/ NEH</b></span></div>
        <div className="auth-heading">
          <span className="auth-step">{mode === "login" ? "TEKRAR HOŞ GELDİN" : "YENİ HESAP"}</span>
          <h2 id="auth-title">{mode === "login" ? "Çalışma alanına gir" : "Hesabını oluştur"}</h2>
          <p>{mode === "login" ? "Devam etmek için e-posta adresinle giriş yap." : "Kişisel çalışma alanını birkaç adımda hazırla."}</p>
        </div>

        <form className="auth-form" onSubmit={submit}>
          <label htmlFor="auth-email"><span>E-posta adresi</span><div className="auth-input-wrap"><Mail size={17} /><input id="auth-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="ornek@eposta.com" required /></div></label>
          <label htmlFor="auth-password"><span>Şifre</span><div className="auth-input-wrap"><KeyRound size={17} /><input id="auth-password" type={showPassword ? "text" : "password"} autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={mode === "login" ? "Şifreni gir" : "En az 6 karakter"} minLength={6} required /><button className="auth-visibility" type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
          {error && <p className="auth-message auth-error" role="alert"><span>!</span>{error}</p>}
          {notice && <p className="auth-message auth-notice" role="status"><Check size={16} />{notice}</p>}
          <button className="auth-submit" type="submit" disabled={busy}>{busy ? <><span className="auth-button-spinner" /> İşleniyor…</> : <>{mode === "login" ? "Giriş yap" : "Hesap oluştur"}<ArrowRight size={17} /></>}</button>
        </form>

        {mode === "login" && <button type="button" className="auth-reset" onClick={resetPassword} disabled={busy}>Şifremi unuttum</button>}
        <div className="auth-switch"><span>{mode === "login" ? "Hesabın yok mu?" : "Zaten hesabın var mı?"}</span><button type="button" onClick={switchMode}>{mode === "login" ? "Ücretsiz hesap oluştur" : "Giriş yap"}</button></div>
        <button type="button" className="auth-offline-guest" onClick={enterOfflineGuest}>Hesapsız, cihazda çevrimdışı devam et</button>
        <p className="auth-offline-note">200 hazır soru ve yerel çalışma araçları açılır. Misafir ilerlemesi bu cihazda kalır; Firebase hesabına eşitlenmez.</p>
        <div className="auth-security"><ShieldCheck size={16} /><span>Şifren uygulamada saklanmaz.<br /><small>Oturum doğrulaması Firebase tarafından yapılır.</small></span></div>
      </section>
    </div>
    <footer className="auth-footer">ÖĞRENCİ HAYATI <span>·</span> LGS İÇİN KİŞİSEL ÇALIŞMA ALANI</footer>
  </main>;
}
