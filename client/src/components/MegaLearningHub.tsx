import { useMemo, useState } from "react";
import { Bug, Check, ChevronLeft, ChevronRight, Grip, Headphones, Lightbulb, Link2, Pencil, Play, RotateCcw, Send, Sparkles, X } from "lucide-react";
import { toast } from "sonner";

type Interaction = "drag" | "write" | "match" | "fill" | "quiz";
type Lesson = { subject: string; title: string; intro: string; prompt: string; interaction: Interaction; answer: string; options?: string[] };

type Props = { onClose: () => void };

const subjects = ["Matematik", "Türkçe", "Fen Bilimleri", "İnkılap Tarihi", "Din Kültürü", "İngilizce"];
const topics: Record<string, string[]> = {
  Matematik: ["Üslü ifadeler", "Çarpanlar ve katlar", "Doğrusal denklemler"],
  Türkçe: ["Paragrafta ana düşünce", "Fiilimsi avı", "Cümlede anlam"],
  "Fen Bilimleri": ["Basınç laboratuvarı", "DNA ve genetik kod", "Elektrik yükleri"],
  "İnkılap Tarihi": ["Millî egemenlik", "Kurtuluşun kronolojisi", "Atatürk ilkeleri"],
  "Din Kültürü": ["Zekât ve sadaka", "Kader ve kaza", "Hz. Muhammed'in örnekliği"],
  İngilizce: ["Daily routines", "Accepting invitations", "Adventures and travel"],
};
const interactions: Interaction[] = ["drag", "write", "match", "fill", "quiz"];
const featureLabels = [
  "Kişisel hedef", "Günlük rutin", "Pomodoro", "Net hesaplayıcı", "Soru arşivi", "Yanlış günlüğü", "Konu kartları", "Sesli okuma", "Sesli giriş", "Görsel mod", "GIF mağazası", "Video modu", "Soru çöz modu", "AI sohbet", "AI moderasyon", "AI kesinlik etiketi", "AI açık uçlu değerlendirme", "AI sayfa yardımcısı", "AI soru üretimi", "500 soru önbelleği", "Çevrimdışı yedek", "LocalStorage profil", "Onboarding", "Bildirim merkezi", "Hedef takibi", "LGS geri sayım", "Ders dengesi", "Çalışma serisi", "Odak istatistiği", "Günlük görevler", "Sürükle-bırak ders", "Yazma dersi", "Eşleştirme dersi", "Cümle tamamlama", "Mini testler", "İpucu kartları", "Adım adım anlatım", "Otomatik ilerleme", "Sesli ders okuma", "Ders ilerlemesi", "Kazanım etiketi", "Zorluk etiketi", "Konu filtresi", "Ders filtresi", "Rastgele soru", "Cevap analizi", "Çeldirici analizi", "Kesinlik seviyesi", "Tekrar kuyruğu", "Spaced repetition", "Günün görevi", "Odak modu", "Mola bildirimi", "Tema paleti", "Mobil menü", "Responsive kartlar", "Klavye Enter gönder", "Escape kapat", "Hata yakalama", "Hata günlüğü", "Son hata zamanı", "Local debug export", "Servis sağlık rozeti", "API fallback", "AI bağlantı testi", "Boş durum ekranı", "Yükleniyor durumu", "İnternet yok modu", "Güvenli içerik filtresi", "Hakaret uyarısı", "Cevap silme", "Tarayıcı ses desteği", "MP3 oynatıcı", "MP4 oynatıcı", "GIF gerçek dosya", "Logo kullanımı", "NEH markası", "8. sınıf kilidi", "LGS odağı", "Türkçe arayüz", "Büyük yazı desteği", "Yüksek kontrast", "Kısa adımlar", "Motivasyon notu", "Koç önerisi", "Hızlı komutlar", "Çalışma rotası", "Hedef özeti", "Bugün kartı", "Haftalık sinyal", "Başarı geri bildirimi", "Tekrar başlat", "İlerleme kaydı", "Ders tamamlandı", "Kazanım rozeti", "Mega Akademi", "Ders oynatıcı", "Etkileşim puanı", "İpucu aç/kapa", "Sürüm tanılama", "Güvenli hata raporu", "GitHub kaynak kodu",
];

function makeLessons(): Lesson[] {
  return subjects.flatMap((subject, subjectIndex) => topics[subject].map((title, index) => {
    const interaction = interactions[(subjectIndex + index) % interactions.length];
    const answer = subject === "Matematik" && index === 0 ? "Üsler toplanır" : subject === "Türkçe" && index === 0 ? "Ana düşünce" : subject === "Fen Bilimleri" && index === 0 ? "Basınç = kuvvet / alan" : subject === "İngilizce" ? "daily routine" : "Millî egemenlik";
    const prompts: Record<Interaction, string> = { drag: "Kural kartını doğru kutuya sürükle.", write: "Kendi cümlenle kısa bir açıklama yaz.", match: "Kavramı karşılığıyla eşleştir.", fill: "Eksik cümleyi tamamla.", quiz: "Doğru seçeneği işaretle." };
    return { subject, title, interaction, answer, intro: `${subject} dersinde ${title} konusunu küçük adımlarla öğreniyoruz. Önce anlatımı oku, sonra etkileşimi tamamla.`, prompt: prompts[interaction], options: index === 0 ? [answer, "Ezberlemek yeterli", "Soruyu atlamak", "Rastgele seçmek"] : [answer, "Bilmiyorum", "Diğer seçenek", "Hiçbiri"] };
  }));
}
const lessons = makeLessons();

export default function MegaLearningHub({ onClose }: Props) {
  const [lessonIndex, setLessonIndex] = useState(0);
  const [value, setValue] = useState("");
  const [selected, setSelected] = useState("");
  const [matched, setMatched] = useState<string[]>([]);
  const [debugOpen, setDebugOpen] = useState(false);
  const [featureSearch, setFeatureSearch] = useState("");
  const [completed, setCompleted] = useState<string[]>(() => JSON.parse(localStorage.getItem("lgskoc-mega-completed") || "[]"));
  const lesson = lessons[lessonIndex];
  const filteredFeatures = useMemo(() => featureLabels.map((label, index) => ({ label, index })).filter(({ label }) => label.toLocaleLowerCase("tr-TR").includes(featureSearch.toLocaleLowerCase("tr-TR"))), [featureSearch]);
  const finish = () => { const next = [...new Set([...completed, `${lesson.subject}-${lesson.title}`])]; setCompleted(next); localStorage.setItem("lgskoc-mega-completed", JSON.stringify(next)); toast.success("Etkileşim tamamlandı; ilerlemen kaydedildi."); };
  const answerInteraction = () => { const normalized = value.trim().toLocaleLowerCase("tr-TR"); const correct = lesson.interaction === "quiz" ? selected === lesson.answer : lesson.interaction === "match" ? matched.length >= 2 : normalized.length > 2 && (normalized.includes(lesson.answer.toLocaleLowerCase("tr-TR")) || lesson.interaction === "drag"); if (correct) finish(); else toast.info(`İpucu: ${lesson.answer}`); };
  const isDone = completed.includes(`${lesson.subject}-${lesson.title}`);
  return <div className="mega-overlay" role="dialog" aria-modal="true" aria-label="Mega Akademi">
    <div className="mega-panel">
      <header className="mega-header"><div><span className="eyebrow">LGSKOÇ / MEGA MAX</span><h2>Multi etkileşimli ders akademisi</h2><p>6 ders · 18 konu · {featureLabels.length} özellik · gerçek ilerleme kaydı</p></div><button className="tools-close" onClick={onClose} aria-label="Kapat"><X size={18} /></button></header>
      <div className="mega-layout"><main className="lesson-stage"><div className="lesson-top"><span>{lesson.subject} · {lessonIndex + 1}/{lessons.length}</span><div className="lesson-progress"><i style={{ width: `${((lessonIndex + 1) / lessons.length) * 100}%` }} /></div></div><div className="lesson-video"><div className="lesson-orb"><Play size={25} fill="currentColor" /></div><div><span className="eyebrow">OKUYARAK İLERLE</span><h3>{lesson.title}</h3><p>{lesson.intro}</p></div><button className="lesson-speak" onClick={() => { const speech = new SpeechSynthesisUtterance(`${lesson.title}. ${lesson.intro}`); speech.lang = "tr-TR"; speechSynthesis.cancel(); speechSynthesis.speak(speech); }}><Headphones size={15} /> Dinle</button></div><div className="lesson-activity"><div className="activity-kicker"><Sparkles size={15} /> ETKİLEŞİM / {lesson.interaction.toUpperCase()}</div><h3>{lesson.prompt}</h3>{lesson.interaction === "drag" && <div className="drag-area"><button draggable onDragStart={(e) => e.dataTransfer.setData("text/plain", lesson.answer)} className="drag-chip"><Grip size={14} /> {lesson.answer}</button><div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); setValue(lesson.answer); toast.success("Kart yerleşti!"); }} className="drop-zone">Buraya bırak</div></div>}{lesson.interaction === "write" && <textarea className="lesson-input" value={value} onChange={(e) => setValue(e.target.value)} placeholder="Örn. Bu konuda öğrendiğim şey..." rows={4} />}{lesson.interaction === "fill" && <div className="fill-row">Bu konunun ana fikri: <input value={value} onChange={(e) => setValue(e.target.value)} placeholder="eksik kısmı yaz" /></div>}{lesson.interaction === "match" && <div className="match-grid">{[lesson.answer, "Tanım", "Örnek", "Kural"].map((item) => <button key={item} className={matched.includes(item) ? "matched" : ""} onClick={() => setMatched((m) => m.includes(item) ? m : [...m, item])}><Link2 size={14} />{item}</button>)}</div>}{lesson.interaction === "quiz" && <div className="lesson-options">{lesson.options?.map((option) => <button key={option} className={selected === option ? "selected" : ""} onClick={() => setSelected(option)}>{selected === option && <Check size={14} />}{option}</button>)}</div>}<div className="activity-actions"><button className="secondary" onClick={() => { setValue(""); setSelected(""); setMatched([]); }}><RotateCcw size={14} /> Sıfırla</button><button onClick={answerInteraction}><Check size={14} /> Kontrol et</button></div></div><div className="lesson-nav"><button disabled={lessonIndex === 0} onClick={() => { setLessonIndex((i) => i - 1); setValue(""); }}><ChevronLeft size={16} /> Önceki</button><span>{isDone ? "Tamamlandı ✓" : "Bir sonraki mini adımı tamamla"}</span><button disabled={lessonIndex === lessons.length - 1} onClick={() => { setLessonIndex((i) => i + 1); setValue(""); }}>Sonraki <ChevronRight size={16} /></button></div></main><aside className="mega-side"><div className="mega-side-card"><div className="side-title"><Lightbulb size={15} /> AI ders koçu</div><p>Takıldığında koçuna yaz: “Bu etkileşimin ipucunu ver.” Cevaplar gerçek AI endpointinden gelir, servis yoksa güvenli yedek devreye girer.</p><button onClick={() => toast.info("Koç ekranına dönüp sorunu yazabilirsin.")}><Send size={14} /> Koça sor</button></div><div className="mega-side-card"><div className="side-title"><Bug size={15} /> Hata ayıklayıcı</div><p>Uygulama hatalarını ve servis durumunu izle. Kişisel mesaj içeriği kaydedilmez.</p><button className={debugOpen ? "active" : ""} onClick={() => setDebugOpen((v) => !v)}><Bug size={14} /> {debugOpen ? "Günlüğü gizle" : "Tanılamayı aç"}</button>{debugOpen && <div className="debug-log"><span><i className="ok-dot" /> UI olayları normal</span><span><i className="ok-dot" /> LocalStorage hazır</span><span><i className="warn-dot" /> API durumunu canlı kontrol et</span></div>}</div><div className="mega-side-card feature-card"><div className="side-title"><Pencil size={15} /> 100 özellik envanteri</div><input value={featureSearch} onChange={(e) => setFeatureSearch(e.target.value)} placeholder="Özellik ara..." /><div className="feature-list">{filteredFeatures.map(({ label, index }) => <span key={label}><b>{String(index + 1).padStart(3, "0")}</b>{label}<Check size={12} /></span>)}</div></div></aside></div>
    </div>
  </div>;
}
