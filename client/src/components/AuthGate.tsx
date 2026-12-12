import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { createUserWithEmailAndPassword, GoogleAuthProvider, RecaptchaVerifier, sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPhoneNumber, signInWithPopup, updateProfile, type ConfirmationResult, type UserCredential } from "firebase/auth";
import { ArrowRight, BookOpenCheck, Check, ChevronLeft, ChevronRight, Eye, EyeOff, KeyRound, LockKeyhole, Mail, Phone, ShieldCheck, Sparkles, UserRound } from "lucide-react";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/contexts/AuthContext";
import { isWebDistribution } from "../lib/platform";

type AuthMode = "login" | "signup";

const showcaseSlides = [
  { kicker: "LGS ÇALIŞMA ALANIN", title: "Her gün küçük bir adım.", highlight: "Büyük bir ilerleme.", description: "Planını kur, hedefini takip et ve takıldığın soruları kişisel çalışma koçunla çöz." },
  { kicker: "MEGA AKADEMİ", title: "Konuyu öğren.", highlight: "Örneği çöz.", description: "Ders akışında konu özeti, çözümlü örnek ve hazır olduğunda açılan mini testlerle ilerle." },
  { kicker: "YAPAY ÖĞRETMEN 0.5", title: "Kendi cihazında çalışan", highlight: "AI çalışma koçu.", description: "Webde ilk kullanımda yaklaşık 343 MB model indirilir; tamamlanınca desteklenen cihazlarda çevrimdışı kullanılabilir." },
  { kicker: "SORU ALANI", title: "Filtrele, düşün,", highlight: "çözümü adım adım gör.", description: "Ders, ünite ve zorluk seç; doğru yanıtta kısa ipucu, yanlış yanıtta ayrıntılı çözüm al." },
  { kicker: "UYGULAMA SÜRÜMLERİ", title: "Daha kapsamlı deneyim", highlight: "APK veya EXE ile.", description: "Web sürümünün yanında GitHub’daki Android ve Windows paketlerini, sürüm notlarıyla birlikte incele." },
] as const;

function toE164PhoneNumber(value: string) {
  const trimmed = value.trim();
  const digits = trimmed.replace(/\D/g, "");
  if (trimmed.startsWith("+")) return `+${digits}`;
  if (digits.startsWith("00")) return `+${digits.slice(2)}`;
  if (digits.startsWith("90")) return `+${digits}`;
  if (digits.startsWith("0")) return `+90${digits.slice(1)}`;
  return `+90${digits}`;
}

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
    "auth/unauthorized-domain": "Bu site Firebase'de yetkili değil. Firebase Console > Authentication > Settings > Authorized domains bölümüne uygulamayı açtığın alan adını ekle.",
    "auth/invalid-api-key": "Firebase API anahtarı geçersiz. Firebase yapılandırmasını kontrol etmek gerekiyor.",
    "auth/invalid-phone-number": "Telefon numarasını ülke koduyla birlikte kontrol et. Türkiye numaraları +90 ile başlamalı.",
    "auth/missing-phone-number": "Önce telefon numaranı yaz.",
    "auth/invalid-verification-code": "SMS kodu yanlış. Mesajdaki kodu kontrol edip yeniden dene.",
    "auth/code-expired": "SMS kodunun süresi doldu. Yeni kod iste.",
    "auth/captcha-check-failed": "Google robot kontrolü tamamlanamadı. Sayfayı yenileyip tekrar dene.",
    "auth/quota-exceeded": "SMS gönderim sınırına ulaşıldı. Bir süre sonra tekrar dene.",
    "auth/popup-blocked": "Google giriş penceresi tarayıcı tarafından engellendi. Açılır pencerelere izin verip tekrar dene.",
    "auth/popup-closed-by-user": "Google giriş penceresi kapatıldı; giriş tamamlanmadı.",
    "auth/operation-not-supported-in-this-environment": "Bu uygulama ortamı Google açılır girişini desteklemiyor. Web sürümünden deneyebilirsin.",
  };
  return messages[code] ?? "İşlem tamamlanamadı. İnternet bağlantını ve Firebase Authentication ayarlarını kontrol edip yeniden dene.";
}

export default function AuthGate({ children }: { children: ReactNode }) {
  const { user, loading, offlineGuest, enterOfflineGuest } = useAuth();
  const slides = isWebDistribution() ? showcaseSlides : showcaseSlides.slice(0, 4);
  const [mode, setMode] = useState<AuthMode>("login");
  const [authMethod, setAuthMethod] = useState<"email" | "phone">("email");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [smsCode, setSmsCode] = useState("");
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [humanVerified, setHumanVerified] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showcaseSlide, setShowcaseSlide] = useState(0);
  const recaptchaMountRef = useRef<HTMLDivElement>(null);
  const recaptchaVerifierRef = useRef<RecaptchaVerifier | null>(null);
  const emailCaptchaMountRef = useRef<HTMLDivElement>(null);
  const emailCaptchaVerifierRef = useRef<RecaptchaVerifier | null>(null);

  useEffect(() => () => {
    recaptchaVerifierRef.current?.clear();
    emailCaptchaVerifierRef.current?.clear();
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setShowcaseSlide((current) => (current + 1) % slides.length), 7500);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  useEffect(() => {
    const mount = emailCaptchaMountRef.current;
    if (authMethod !== "email" || loading || user || offlineGuest || !mount) return;
    setHumanVerified(false);
    const verifier = new RecaptchaVerifier(auth, mount, {
      size: "normal",
      callback: () => { setHumanVerified(true); setError(""); },
      "expired-callback": () => setHumanVerified(false),
      "error-callback": () => setHumanVerified(false),
    });
    emailCaptchaVerifierRef.current = verifier;
    void verifier.render().catch(() => {
      setError("Google reCAPTCHA yüklenemedi. Firebase Console'daki yetkili alan adlarını kontrol et.");
    });
    return () => {
      verifier.clear();
      if (emailCaptchaVerifierRef.current === verifier) emailCaptchaVerifierRef.current = null;
    };
  }, [authMethod, loading, mode, offlineGuest, user]);

  const storeNameParts = (givenName: string, familyName: string) => {
    try {
      localStorage.setItem("oh-profile-name", givenName);
      localStorage.setItem("oh-profile-last-name", familyName);
    } catch { /* Firebase profile remains the source of truth. */ }
  };

  const storeDisplayName = (displayName: string | null) => {
    const parts = displayName?.trim().split(/\s+/) ?? [];
    if (parts[0]) storeNameParts(parts[0], parts.slice(1).join(" "));
  };

  useEffect(() => {
    storeDisplayName(user?.displayName ?? null);
  }, [user?.displayName]);

  const clearRecaptchaVerifier = () => {
    recaptchaVerifierRef.current?.clear();
    recaptchaVerifierRef.current = null;
  };

  const requestPhoneCode = async () => {
    const normalized = toE164PhoneNumber(phoneNumber);
    if (!/^\+[1-9]\d{7,14}$/.test(normalized)) {
      setError("Geçerli bir telefon numarası yaz. Örnek: +90 532 123 45 67");
      return;
    }
    if (!recaptchaMountRef.current) {
      setError("Google robot doğrulaması yüklenemedi. Sayfayı yenileyip yeniden dene.");
      return;
    }
    setBusy(true);
    setError("");
    setNotice("");
    try {
      clearRecaptchaVerifier();
      const verifier = new RecaptchaVerifier(auth, recaptchaMountRef.current, { size: "normal" });
      recaptchaVerifierRef.current = verifier;
      const result = await signInWithPhoneNumber(auth, normalized, verifier);
      setConfirmationResult(result);
      setNotice(`Doğrulama kodu ${normalized} numarasına gönderildi.`);
    } catch (reason) {
      clearRecaptchaVerifier();
      setError(messageForAuthError(reason));
    } finally {
      setBusy(false);
    }
  };

  const verifyPhoneCode = async () => {
    if (!confirmationResult || !smsCode.trim()) {
      setError("SMS ile gelen doğrulama kodunu yaz.");
      return;
    }
    setBusy(true);
    setError("");
    setNotice("");
    const givenName = firstName.trim();
    const familyName = lastName.trim();
    if (mode === "signup") storeNameParts(givenName, familyName);
    try {
      const credential = await confirmationResult.confirm(smsCode.trim());
      if (mode === "signup") await updateProfile(credential.user, { displayName: `${givenName} ${familyName}` });
    } catch (reason) {
      setError(messageForAuthError(reason));
    } finally {
      setBusy(false);
    }
  };

  const resetPhoneCode = () => {
    clearRecaptchaVerifier();
    setConfirmationResult(null);
    setSmsCode("");
    setError("");
    setNotice("");
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    if (mode === "signup" && (!firstName.trim() || !lastName.trim())) {
      setError("Lütfen adını ve soyadını yaz.");
      return;
    }
    if (authMethod === "email" && !humanVerified) {
      setError("Devam etmek için Google reCAPTCHA robot kontrolünü tamamla.");
      return;
    }
    if (authMethod === "phone") {
      if (confirmationResult) await verifyPhoneCode();
      else await requestPhoneCode();
      return;
    }
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (mode === "signup") {
        const givenName = firstName.trim();
        const familyName = lastName.trim();
        let previousFirstName: string | null = null;
        let previousLastName: string | null = null;
        try {
          previousFirstName = localStorage.getItem("oh-profile-name");
          previousLastName = localStorage.getItem("oh-profile-last-name");
          localStorage.setItem("oh-profile-name", givenName);
          localStorage.setItem("oh-profile-last-name", familyName);
        } catch { /* Firebase profile remains the source of truth. */ }
        let credential: UserCredential;
        try {
          credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
        } catch (reason) {
          try {
            if (previousFirstName === null) localStorage.removeItem("oh-profile-name");
            else localStorage.setItem("oh-profile-name", previousFirstName);
            if (previousLastName === null) localStorage.removeItem("oh-profile-last-name");
            else localStorage.setItem("oh-profile-last-name", previousLastName);
          } catch { /* Storage may be unavailable. */ }
          throw reason;
        }
        await updateProfile(credential.user, { displayName: `${givenName} ${familyName}` });
      } else await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (reason) {
      setError(messageForAuthError(reason));
    } finally {
      setBusy(false);
    }
  };

  const signInWithGoogle = async () => {
    if (busy) return;
    if (authMethod === "email" && !humanVerified) {
      setError("Google ile devam etmeden önce reCAPTCHA robot kontrolünü tamamla.");
      return;
    }
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result: UserCredential = await signInWithPopup(auth, new GoogleAuthProvider());
      if (mode === "signup" && result.user.displayName) {
        const [givenName, ...rest] = result.user.displayName.trim().split(/\s+/);
        storeNameParts(givenName, rest.join(" "));
      }
    } catch (reason) {
      setError(messageForAuthError(reason));
    } finally {
      setBusy(false);
    }
  };

  const resetPassword = async () => {
    setError("");
    setNotice("");
    if (!humanVerified) {
      setError("Şifre sıfırlama için Google reCAPTCHA robot kontrolünü tamamla.");
      return;
    }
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
    clearRecaptchaVerifier();
    setMode(mode === "login" ? "signup" : "login");
    setError("");
    setNotice("");
    setHumanVerified(false);
    setConfirmationResult(null);
    setSmsCode("");
  };

  const switchAuthMethod = (method: "email" | "phone") => {
    clearRecaptchaVerifier();
    setAuthMethod(method);
    setConfirmationResult(null);
    setSmsCode("");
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
          <span className="auth-kicker"><span /> {slides[showcaseSlide].kicker}</span>
          <h1 aria-live="polite">{slides[showcaseSlide].title}<br /><em>{slides[showcaseSlide].highlight}</em></h1>
          <p>{slides[showcaseSlide].description}</p>
        </div>
        <div className="auth-preview" aria-hidden="true">
          <div className="auth-preview-top"><span><BookOpenCheck size={16} /> BUGÜNÜN PLANI</span><span className="auth-preview-live"><i /> HAZIR</span></div>
          <div className="auth-progress-title"><strong>Günlük soru hedefi</strong><b>0 <small>/ 120</small></b></div>
          <div className="auth-progress-track"><i /></div>
          <div className="auth-progress-meta"><span>Bugün başlayabilirsin</span><span>%0</span></div>
          <div className="auth-preview-bottom"><span><Check size={14} /> Kendi hızında çalış</span><span><Check size={14} /> İlerlemeni kaydet</span></div>
        </div>
        <div className="auth-carousel-controls" role="group" aria-label="Tanıtım slaytları">
          <button type="button" aria-label="Önceki tanıtım slaytı" onClick={() => setShowcaseSlide((current) => (current + showcaseSlides.length - 1) % showcaseSlides.length)}><ChevronLeft size={16} /></button>
          <div className="auth-carousel-dots">{slides.map((slide, index) => <button key={slide.kicker} type="button" className={`auth-carousel-dot ${showcaseSlide === index ? "active" : ""}`} aria-label={`${index + 1}. tanıtım slaytı: ${slide.kicker}`} aria-current={showcaseSlide === index ? "true" : undefined} onClick={() => setShowcaseSlide(index)} />)}</div>
          <button type="button" aria-label="Sonraki tanıtım slaytı" onClick={() => setShowcaseSlide((current) => (current + 1) % slides.length)}><ChevronRight size={16} /></button>
        </div>
        <p className="auth-showcase-foot"><LockKeyhole size={14} /> Hesabın Firebase ile güvenli biçimde korunur.</p>
        <div className="auth-orbit auth-orbit-one" /><div className="auth-orbit auth-orbit-two" />
      </section>

      <section className="auth-panel" aria-labelledby="auth-title">
        <div className="auth-mobile-brand"><span className="auth-brand-icon"><Sparkles size={18} /></span><span>ÖĞRENCİ HAYATI <b>/ NEH</b></span></div>
        <div className="auth-heading">
          <span className="auth-step">{mode === "login" ? "TEKRAR HOŞ GELDİN" : "YENİ HESAP"}</span>
          <h2 id="auth-title">{mode === "login" ? "Çalışma alanına gir" : "Hesabını oluştur"}</h2>
          <p>{mode === "login" ? "E-posta, telefon veya Google hesabınla giriş yap." : "Kişisel çalışma alanını birkaç adımda hazırla."}</p>
        </div>

        <div className="auth-method-switch" role="group" aria-label="Giriş yöntemi">
          <button type="button" className={authMethod === "email" ? "active" : ""} onClick={() => switchAuthMethod("email")}><Mail size={16} /> E-posta</button>
          <button type="button" className={authMethod === "phone" ? "active" : ""} onClick={() => switchAuthMethod("phone")}><Phone size={16} /> Telefon / SMS</button>
        </div>
        <form className="auth-form" onSubmit={submit}>
          {mode === "signup" && <div className="auth-name-grid">
            <label htmlFor="auth-first-name"><span>Ad</span><div className="auth-input-wrap"><UserRound size={17} /><input id="auth-first-name" type="text" autoComplete="given-name" value={firstName} onChange={(event) => setFirstName(event.target.value)} placeholder="Adın" maxLength={40} required /></div></label>
            <label htmlFor="auth-last-name"><span>Soyad</span><div className="auth-input-wrap"><UserRound size={17} /><input id="auth-last-name" type="text" autoComplete="family-name" value={lastName} onChange={(event) => setLastName(event.target.value)} placeholder="Soyadın" maxLength={60} required /></div></label>
          </div>}
          {authMethod === "email" ? <>
            <label htmlFor="auth-email"><span>E-posta adresi</span><div className="auth-input-wrap"><Mail size={17} /><input id="auth-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="ornek@eposta.com" required /></div></label>
            <label htmlFor="auth-password"><span>Şifre</span><div className="auth-input-wrap"><KeyRound size={17} /><input id="auth-password" type={showPassword ? "text" : "password"} autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={mode === "login" ? "Şifreni gir" : "En az 6 karakter"} minLength={6} required /><button className="auth-visibility" type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
            <div className="auth-recaptcha auth-recaptcha-email"><div ref={emailCaptchaMountRef} /><span className="auth-recaptcha-note" aria-live="polite">{humanVerified ? "Google doğrulaması tamamlandı." : "Giriş ve kayıt için Google robot kontrolü"}</span></div>
          </> : <>
            <label htmlFor="auth-phone"><span>Telefon numarası</span><div className="auth-input-wrap"><Phone size={17} /><input id="auth-phone" type="tel" autoComplete="tel" value={phoneNumber} onChange={(event) => setPhoneNumber(event.target.value)} placeholder="+90 532 123 45 67" disabled={!!confirmationResult} required /></div></label>
            {!confirmationResult ? <div className="auth-recaptcha"><div ref={recaptchaMountRef} /></div> : <><label htmlFor="auth-sms-code"><span>SMS doğrulama kodu</span><div className="auth-input-wrap"><ShieldCheck size={17} /><input id="auth-sms-code" type="text" inputMode="numeric" autoComplete="one-time-code" value={smsCode} onChange={(event) => setSmsCode(event.target.value)} placeholder="SMS kodunu yaz" maxLength={10} required /></div></label><button type="button" className="auth-resend-code" onClick={resetPhoneCode}>Yeni kod iste</button></>}
          </>}
          {error && <p className="auth-message auth-error" role="alert"><span>!</span>{error}</p>}
          {notice && <p className="auth-message auth-notice" role="status"><Check size={16} />{notice}</p>}
          <button className="auth-submit" type="submit" disabled={busy}>{busy ? <><span className="auth-button-spinner" /> İşleniyor…</> : authMethod === "phone" ? confirmationResult ? <>Kodu doğrula<ArrowRight size={17} /></> : <>SMS kodu gönder<ArrowRight size={17} /></> : <>{mode === "login" ? "Giriş yap" : "Hesap oluştur"}<ArrowRight size={17} /></>}</button>
          <button type="button" className="auth-google-button" onClick={signInWithGoogle} disabled={busy}><span className="auth-google-mark">G</span> Google ile {mode === "login" ? "giriş yap" : "devam et"}</button>
        </form>

        {mode === "login" && authMethod === "email" && <button type="button" className="auth-reset" onClick={resetPassword} disabled={busy}>Şifremi unuttum</button>}
        <div className="auth-switch"><span>{mode === "login" ? "Hesabın yok mu?" : "Zaten hesabın var mı?"}</span><button type="button" onClick={switchMode}>{mode === "login" ? "Ücretsiz hesap oluştur" : "Giriş yap"}</button></div>
        <button type="button" className="auth-offline-guest" onClick={enterOfflineGuest}>Hesapsız, cihazda çevrimdışı devam et</button>
        <p className="auth-offline-note">200 hazır soru ve yerel çalışma araçları açılır. Misafir ilerlemesi bu cihazda kalır; Firebase hesabına eşitlenmez.</p>
        <div className="auth-security"><ShieldCheck size={16} /><span>Şifren uygulamada saklanmaz.<br /><small>Oturum doğrulaması Firebase tarafından yapılır.</small></span></div>
        {isWebDistribution() && <div className="platform-download-card">
          <span className="platform-download-kicker">WEB SÜRÜMÜ / DAHA HAFİF DENEYİM</span>
          <p>Bu site temel çalışma alanıdır; paketli Android ve Windows sürümleri yerel AI modeli ve çevrimdışı kaynaklarla daha kapsamlı bir deneyim sunar. Webde bazı özellikler internet bağlantısına ve tarayıcı desteğine bağlı olabilir.</p>
          <div className="platform-download-links">
            <a href="https://github.com/dalinileyikanirim12345-dot/NEH/releases/latest" target="_blank" rel="noopener noreferrer">Android APK ve indirme seçenekleri</a>
            <a href="https://github.com/dalinileyikanirim12345-dot/NEH/releases/latest" target="_blank" rel="noopener noreferrer">Windows EXE ve tam ZIP (parçalı indirme)</a>
          </div>
          <a className="platform-release-link" href="https://github.com/dalinileyikanirim12345-dot/NEH/releases/latest" target="_blank" rel="noopener noreferrer">GitHub’daki tüm sürümleri ve notları gör</a>
        </div>}
      </section>
    </div>
    <footer className="auth-footer">ÖĞRENCİ HAYATI <span>·</span> LGS İÇİN KİŞİSEL ÇALIŞMA ALANI</footer>
  </main>;
}
