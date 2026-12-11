import { useEffect, useState } from "react";
import { ArrowUpRight, Award, Copy, ExternalLink, Share2, Star, Trophy } from "lucide-react";
import { toast } from "sonner";
import { isWebDistribution } from "../lib/platform";

const STORAGE_KEY = "neh-community-points-v1";
const SHARE_URL = "https://dalinileyikanirim12345-dot.github.io/NEH/";
const ADSENSE_CLIENT = "ca-pub-7791441496901644";
const ADSENSE_SCRIPT_ID = "neh-web-only-adsense";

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

type CommunityState = { points: number; shared: boolean; copied: boolean };

function readState(): CommunityState {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") as Partial<CommunityState> | null;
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
  if (points >= 200) return { title: "Efsane Katkıcı", next: "En yüksek seviyeye ulaştın.", start: 200, target: 200 };
  if (points >= 100) return { title: "Usta Destekçi", next: `${200 - points} puan sonra Efsane Katkıcı`, start: 100, target: 200 };
  if (points >= 50) return { title: "Aktif Destekçi", next: `${100 - points} puan sonra Usta Destekçi`, start: 50, target: 100 };
  return { title: "Yeni Başlayan", next: `${50 - points} puan sonra Aktif Destekçi`, start: 0, target: 50 };
}

export default function CommunityPromotion() {
  const [state, setState] = useState<CommunityState>(readState);

  if (!isWebDistribution()) return null;

  const level = getLevel(state.points);
  const progress = level.target === level.start ? 100 : Math.min(100, Math.max(4, ((state.points - level.start) / (level.target - level.start)) * 100));

  const save = (next: CommunityState) => {
    setState(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      toast.error("Puanlar bu tarayıcıda saklanamadı. Tarayıcı depolama ayarlarını kontrol et.");
    }
  };

  const shareOnWhatsApp = () => {
    const link = window.location.href.startsWith("http") ? window.location.href : SHARE_URL;
    const text = encodeURIComponent(`Öğrenci Hayatı LGS çalışma alanına göz at: ${link}`);
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
    if (!state.shared) {
      save({ ...state, shared: true, points: state.points + 15 });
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
        save({ ...state, copied: true, points: state.points + 10 });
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
          <span className="community-promo-kicker"><Share2 size={13} /> WEB TOPLULUĞU</span>
          <h2 id="community-promo-title">Puan, Paylaşım ve Liderlik Merkezi</h2>
          <p>Öğrenci Hayatı’nı arkadaşlarınla paylaş, destekçi rozetlerini aç ve web topluluğuna katıl.</p>
        </div>
        <div className="community-points-badge" aria-live="polite">
          <span>Toplam puanın</span>
          <strong>{state.points} <small>puan</small></strong>
        </div>
      </div>

      <div className="community-promo-grid">
        <div className="community-promo-card community-actions-card">
          <span className="community-card-kicker">PAYLAŞ & DESTEKLE</span>
          <h3>Topluluğa katkı ver</h3>
          <p>Paylaşım bağlantısını başlat veya projeyi GitHub’da incele.</p>
          <div className="community-action-list">
            <button type="button" className="community-action-button community-whatsapp" onClick={shareOnWhatsApp}>
              <Share2 size={16} /> WhatsApp’ta paylaş <b>{state.shared ? "Tamamlandı" : "+15"}</b>
            </button>
            <button type="button" className="community-action-button" onClick={() => { void copyLink(); }}>
              <Copy size={16} /> Bağlantıyı kopyala <b>{state.copied ? "Tamamlandı" : "+10"}</b>
            </button>
            <a className="community-action-button" href="https://github.com/dalinileyikanirim12345-dot/NEH" target="_blank" rel="noopener noreferrer">
              <Star size={16} /> GitHub projesini incele <ExternalLink size={14} />
            </a>
          </div>
        </div>

        <div className="community-promo-card community-level-card">
          <div className="community-level-top">
            <span className="community-card-kicker">DESTEKÇİ SEVİYEN</span>
            <Award size={20} aria-hidden="true" />
          </div>
          <h3>{level.title}</h3>
          <p>{level.next}</p>
          <div className="community-progress-track" role="progressbar" aria-label="Bir sonraki rozet ilerlemesi" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ width: `${progress}%` }} />
          </div>
          <div className="community-progress-meta"><span>Paylaşım puanların</span><strong>{state.points} puan</strong></div>
        </div>

        <div className="community-promo-card community-local-board">
          <div className="community-level-top">
            <span className="community-card-kicker">CİHAZINDAKİ LİDERLİK</span>
            <Trophy size={20} aria-hidden="true" />
          </div>
          <h3>Bu tarayıcıdaki puanın</h3>
          <div className="community-local-row"><span><b>Sen</b><small>Yalnızca bu cihazda saklanır</small></span><strong>{state.points} puan</strong></div>
          <a className="community-github-link" href="https://github.com/dalinileyikanirim12345-dot/NEH/stargazers" target="_blank" rel="noopener noreferrer">GitHub destekçilerini gör <ArrowUpRight size={14} /></a>
        </div>
      </div>

      <WebAdSenseArea />

      <p className="community-promo-note">Puanlar bu tarayıcıda saklanan tanıtım rozetleridir; gerçek paylaşım veya GitHub yıldızı doğrulanmaz. Kişisel puanın başka kullanıcılara gönderilmez.</p>
    </section>
  );
}
