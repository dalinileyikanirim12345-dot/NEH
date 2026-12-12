import { useEffect, useState } from "react";
import { ArrowUpRight, Award, Copy, ExternalLink, Share2, Star, Trophy } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../contexts/AuthContext";
import { isWebDistribution } from "../lib/platform";
import {
  addLeaderboardPoints,
  ensureLeaderboardProfile,
  subscribeLeaderboard,
  type LeaderboardEntry,
} from "../lib/leaderboard";

const SHARE_URL = "https://dalinileyikanirim12345-dot.github.io/";
const ADSENSE_CLIENT = "ca-pub-7791441496901644";
const ADSENSE_SCRIPT_ID = "neh-web-only-adsense";

type CommunityState = { points: number; shared: boolean; copied: boolean };

function WebAdSenseArea() {
  useEffect(() => {
    if (!isWebDistribution() || document.getElementById(ADSENSE_SCRIPT_ID)) return;

    const script = document.createElement("script");
    script.id = ADSENSE_SCRIPT_ID;
    script.async = true;
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
    script.crossOrigin = "anonymous";
    document.head.appendChild(script);

    return () => {
      script.remove();
      document.querySelectorAll(".google-auto-placed, ins.adsbygoogle, iframe[id^='google_ads_iframe']").forEach((ad) => ad.remove());
    };
  }, []);

  return (
    <aside className="community-ad-area" aria-label="Reklam alanı">
      <span className="community-card-kicker">REKLAM</span>
      <p>Google AdSense reklamları uygun olduğunda bu web sürümünde gösterilebilir.</p>
    </aside>
  );
}

function readState(storageKey: string): CommunityState {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "null") as Partial<CommunityState> | null;
    return {
      points: Math.max(0, Number(saved?.points) || 0),
      shared: Boolean(saved?.shared),
      copied: Boolean(saved?.copied),
    };
  } catch {
    return { points: 0, shared: false, copied: false };
  }
}

function getLevel(points: number) {
  if (points >= 200) return { title: "Efsane Öğrenci", next: "En yüksek seviyeye ulaştın.", start: 200, target: 200 };
  if (points >= 100) return { title: "Usta Öğrenci", next: `${200 - points} puan sonra Efsane Öğrenci`, start: 100, target: 200 };
  if (points >= 50) return { title: "Aktif Öğrenci", next: `${100 - points} puan sonra Usta Öğrenci`, start: 50, target: 100 };
  return { title: "Yeni Başlayan", next: `${50 - points} puan sonra Aktif Öğrenci`, start: 0, target: 50 };
}

function displayError() {
  return "Firebase lider tablosu okunamadı. Firestore kurallarında giriş yapmış kullanıcıların leaderboard koleksiyonunu okuyabildiğini kontrol et.";
}

export default function CommunityPromotion() {
  const { user } = useAuth();
  const storageKey = `neh-community-points-v2:${user?.uid ?? "guest"}`;
  const [state, setState] = useState<CommunityState>(() => readState(storageKey));
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(Boolean(user));
  const [leaderboardError, setLeaderboardError] = useState("");

  useEffect(() => {
    setState(readState(storageKey));
  }, [storageKey]);

  useEffect(() => {
    if (!user) {
      setEntries([]);
      setLeaderboardLoading(false);
      setLeaderboardError("");
      return;
    }

    let active = true;
    setLeaderboardLoading(true);
    setLeaderboardError("");
    void ensureLeaderboardProfile(user).catch(() => {
      if (active) setLeaderboardError(displayError());
    });
    const unsubscribe = subscribeLeaderboard(
      (nextEntries) => {
        if (!active) return;
        setEntries(nextEntries);
        setLeaderboardLoading(false);
        const ownEntry = nextEntries.find((entry) => entry.uid === user.uid);
        if (ownEntry) setState((current) => ({ ...current, points: ownEntry.points }));
      },
      () => {
        if (!active) return;
        setLeaderboardLoading(false);
        setLeaderboardError(displayError());
      },
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, [user]);

  if (!isWebDistribution()) return null;

  const ownEntry = user ? entries.find((entry) => entry.uid === user.uid) : undefined;
  const points = ownEntry?.points ?? state.points;
  const level = getLevel(points);
  const progress = level.target === level.start ? 100 : Math.min(100, Math.max(4, ((points - level.start) / (level.target - level.start)) * 100));

  const save = (next: CommunityState) => {
    setState(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      toast.error("Puan durumu bu tarayıcıda saklanamadı.");
    }
  };

  const awardPromotionPoints = async (amount: number) => {
    if (!user) {
      save({ ...state, points: state.points + amount });
      return;
    }
    try {
      await addLeaderboardPoints(user, amount);
    } catch {
      toast.error("Puan Firebase'e kaydedilemedi. Firestore bağlantısını kontrol et.");
    }
  };

  const shareOnWhatsApp = () => {
    const link = window.location.href.startsWith("http") ? window.location.href : SHARE_URL;
    const text = encodeURIComponent(`Öğrenci Hayatı LGS çalışma alanına göz at: ${link}`);
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
    if (!state.shared) {
      save({ ...state, shared: true });
      void awardPromotionPoints(15);
      toast.success("WhatsApp paylaşım penceresi açıldı; +15 tanıtım puanı kazandın.");
    } else {
      toast.info("WhatsApp paylaşım bağlantısı açıldı. Bu işlem için puanını daha önce aldın.");
    }
  };

  const copyLink = async () => {
    const link = window.location.href.startsWith("http") ? window.location.href : SHARE_URL;
    try {
      await navigator.clipboard.writeText(link);
      if (!state.copied) {
        save({ ...state, copied: true });
        void awardPromotionPoints(10);
        toast.success("Bağlantı kopyalandı; +10 tanıtım puanı kazandın.");
      } else {
        toast.success("Bağlantı kopyalandı. Bu işlem için puanını daha önce aldın.");
      }
    } catch {
      toast.error("Bağlantı kopyalanamadı. Tarayıcı izinlerini kontrol et.");
    }
  };

  return (
    <section className="community-promo" id="community-promo" aria-labelledby="community-promo-title">
      <div className="community-promo-header">
        <div className="community-promo-heading">
          <span className="community-promo-kicker"><Share2 size={13} /> FIREBASE TOPLULUĞU</span>
          <h2 id="community-promo-title">Puan ve Liderlik Merkezi</h2>
          <p>Doğru cevapladığın sorular Firebase hesabındaki puanına eklenir ve lider tablosunda görünür.</p>
        </div>
        <div className="community-points-badge" aria-live="polite">
          <span>Toplam puanın</span>
          <strong>{points} <small>puan</small></strong>
        </div>
      </div>

      <div className="community-promo-grid">
        <div className="community-promo-card community-actions-card">
          <span className="community-card-kicker">PAYLAŞ & DESTEKLE</span>
          <h3>Topluluğa katkı ver</h3>
            <p>Bağlantıyı paylaş veya projeyi GitHub’da yıldızlayarak destekle.</p>
          <div className="community-action-list">
            <button type="button" className="community-action-button community-whatsapp" onClick={shareOnWhatsApp}>
              <Share2 size={16} /> WhatsApp’ta paylaş <b>{state.shared ? "Tamamlandı" : "+15"}</b>
            </button>
            <button type="button" className="community-action-button" onClick={() => { void copyLink(); }}>
              <Copy size={16} /> Bağlantıyı kopyala <b>{state.copied ? "Tamamlandı" : "+10"}</b>
            </button>
            <a className="community-action-button" href="https://github.com/dalinileyikanirim12345-dot/dalinileyikanirim12345-dot.github.io" target="_blank" rel="noopener noreferrer">
              <Star size={16} /> GitHub’da yıldız ver <ExternalLink size={14} />
            </a>
          </div>
        </div>

        <div className="community-promo-card community-level-card">
          <div className="community-level-top">
            <span className="community-card-kicker">ÖĞRENME SEVİYEN</span>
            <Award size={20} aria-hidden="true" />
          </div>
          <h3>{level.title}</h3>
          <p>{level.next}</p>
          <div className="community-progress-track" role="progressbar" aria-label="Bir sonraki seviye ilerlemesi" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ width: `${progress}%` }} />
          </div>
          <div className="community-progress-meta"><span>Firebase puanın</span><strong>{points} puan</strong></div>
          <div className="community-points-rules"><span>Kolay <b>+3</b></span><span>Orta <b>+5</b></span><span>Zor <b>+10</b></span></div>
        </div>

        <div className="community-promo-card community-leaderboard-card">
          <div className="community-level-top">
            <span className="community-card-kicker">FIREBASE LİDER TABLOSU</span>
            <Trophy size={20} aria-hidden="true" />
          </div>
          <h3>Öğrenciler ve puanları</h3>
          {leaderboardLoading && <p className="community-board-status">Hesaplar yükleniyor…</p>}
          {!leaderboardLoading && leaderboardError && <p className="community-board-status community-board-error">{leaderboardError}</p>}
          {!leaderboardLoading && !leaderboardError && entries.length === 0 && <p className="community-board-status">İlk doğru cevabını verince Firebase lider tablosunda görüneceksin.</p>}
          {!leaderboardLoading && !leaderboardError && entries.length > 0 && <ol className="community-leaderboard-list">
            {entries.map((entry, index) => <li key={entry.id} className={entry.uid === user?.uid ? "is-current-user" : ""}>
              <span className="community-rank">{index + 1}</span>
              <span className="community-user-name">{entry.displayName}{entry.uid === user?.uid && <small>Sen</small>}</span>
              <strong>{entry.points} <small>puan</small></strong>
            </li>)}
          </ol>}
          <p className="community-board-note">Giriş yapan Firebase hesapları puanlarıyla birlikte listelenir.</p>
        </div>
      </div>

      <WebAdSenseArea />

      <p className="community-promo-note">Kolay soru +3, orta soru +5, zor soru +10 puandır. Puanlar doğru cevap verildiğinde giriş yapan Firebase hesabına kaydedilir.</p>
    </section>
  );
}
