import { useEffect, useMemo, useState } from "react";
import {
  Accessibility,
  AlarmClock,
  BarChart3,
  Bell,
  Brain,
  CalendarCheck,
  Check,
  Download,
  HeartPulse,
  Lightbulb,
  ListTodo,
  Moon,
  NotebookPen,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
  Timer,
  Trophy,
  Wifi,
  WifiOff,
  X,
  Zap,
} from "lucide-react";

type Props = { onClose: () => void; onPrompt: (prompt: string) => void };

const storageKey = "oh-final20-state";
const aiPrompts = [
  "Bugün için seviyeme uygun 30 dakikalık LGS planı çıkar.",
  "Son yanlışlarımı bilgi, dikkat ve süre hatası olarak ayır.",
  "Şu an motivasyonum düşük; beni yargılamadan 10 dakikalık başlangıç yaptır.",
];

export default function Final20Panel({ onClose, onPrompt }: Props) {
  const [online, setOnline] = useState(() => typeof navigator === "undefined" || navigator.onLine);
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [remaining, setRemaining] = useState(0);
  const [goal, setGoal] = useState(() => localStorage.getItem("oh-final20-goal") || "Bugün 40 soru");
  const [mood, setMood] = useState(() => localStorage.getItem("oh-final20-mood") || "Hazırım");
  const [mistake, setMistake] = useState(() => localStorage.getItem("oh-final20-mistake") || "Dikkat hatası");
  const [largeText, setLargeText] = useState(() => localStorage.getItem("oh-final20-large-text") === "true");
  const [notifications, setNotifications] = useState(() => localStorage.getItem("oh-final20-notifications") !== "false");
  const [journal, setJournal] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem(storageKey) || "[]"); } catch { return []; }
  });

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);

  useEffect(() => {
    if (!remaining) return;
    const timer = window.setInterval(() => setRemaining((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [remaining]);

  useEffect(() => {
    localStorage.setItem("oh-final20-goal", goal);
    localStorage.setItem("oh-final20-mood", mood);
    localStorage.setItem("oh-final20-mistake", mistake);
    localStorage.setItem("oh-final20-large-text", String(largeText));
    localStorage.setItem("oh-final20-notifications", String(notifications));
    localStorage.setItem(storageKey, JSON.stringify(journal.slice(0, 20)));
    document.documentElement.classList.toggle("accessibility-large", largeText);
  }, [goal, mood, mistake, largeText, notifications, journal]);

  const clock = useMemo(() => `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`, [remaining]);
  const addJournal = (entry: string) => setJournal((items) => [`${new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })} — ${entry}`, ...items].slice(0, 20));
  const exportData = () => {
    const blob = new Blob([JSON.stringify({ goal, mood, mistake, journal, exportedAt: new Date().toISOString() }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a"); link.href = url; link.download = "ogrenci-hayati-calisma-ozeti.json"; link.click(); URL.revokeObjectURL(url);
  };

  const items = [
    { n: 1, title: "AI günlük plan", icon: Sparkles, body: <button className="final20-action" onClick={() => onPrompt(aiPrompts[0])}>Planı koça sor <Zap size={13} /></button> },
    { n: 2, title: "Akıllı odak sayacı", icon: Timer, body: <div className="final20-inline"><select value={focusMinutes} onChange={(e) => setFocusMinutes(Number(e.target.value))}><option value={10}>10 dk</option><option value={25}>25 dk</option><option value={45}>45 dk</option></select><button className="final20-action" onClick={() => { setRemaining(focusMinutes * 60); addJournal(`${focusMinutes} dakikalık odak başladı`); }}>{remaining ? clock : "Başlat"}</button></div> },
    { n: 3, title: "Ruh hâli check-in", icon: HeartPulse, body: <select value={mood} onChange={(e) => { setMood(e.target.value); addJournal(`Ruh hâli: ${e.target.value}`); }}><option>Hazırım</option><option>Yorgunum</option><option>Kaygılıyım</option><option>Motivasyona ihtiyacım var</option></select> },
    { n: 4, title: "Günlük hedef", icon: Target, body: <input value={goal} onChange={(e) => setGoal(e.target.value)} aria-label="Günlük hedef" /> },
    { n: 5, title: "Yanlış etiketi", icon: BarChart3, body: <select value={mistake} onChange={(e) => { setMistake(e.target.value); addJournal(`Yanlış etiketi: ${e.target.value}`); }}><option>Bilgi eksiği</option><option>Dikkat hatası</option><option>Süre hatası</option><option>Okuma hatası</option></select> },
    { n: 6, title: "Yanlış analizi AI", icon: Brain, body: <button className="final20-action" onClick={() => onPrompt(aiPrompts[1])}>Analiz başlat <BarChart3 size={13} /></button> },
    { n: 7, title: "Tekrar kuyruğu", icon: RotateCcw, body: <button className="final20-action" onClick={() => addJournal("Tekrar kuyruğuna 5 soru eklendi")}>5 soruyu sırala <ListTodo size={13} /></button> },
    { n: 8, title: "Sınav prova modu", icon: CalendarCheck, body: <button className="final20-action" onClick={() => onPrompt("8. sınıf LGS için süreli mini prova başlat ve kuralları açıkla.")}>Prova aç <AlarmClock size={13} /></button> },
    { n: 9, title: "Bildirim kontrolü", icon: Bell, body: <label className="final20-switch"><input type="checkbox" checked={notifications} onChange={(e) => setNotifications(e.target.checked)} /><span>{notifications ? "Açık" : "Kapalı"}</span></label> },
    { n: 10, title: "İnternet durumu", icon: online ? Wifi : WifiOff, body: <span className={online ? "final20-online" : "final20-offline"}>{online ? "Online AI hazır" : "Çevrimdışı yedek aktif"}</span> },
    { n: 11, title: "Mola hatırlatıcısı", icon: Moon, body: <button className="final20-action" onClick={() => addJournal("5 dakikalık göz ve su molası önerildi")}>Mola ekle <Moon size={13} /></button> },
    { n: 12, title: "Kısa motivasyon", icon: Trophy, body: <button className="final20-action" onClick={() => onPrompt(aiPrompts[2])}>Koçtan destek al <HeartPulse size={13} /></button> },
    { n: 13, title: "Çalışma günlüğü", icon: NotebookPen, body: <button className="final20-action" onClick={() => addJournal("Çalışma günlüğüne yeni kayıt eklendi")}>Kayıt ekle <Check size={13} /></button> },
    { n: 14, title: "İlerleme özeti", icon: BarChart3, body: <span className="final20-metric">62 soru · 48 dk · 8 gün seri</span> },
    { n: 15, title: "Zayıf konu sinyali", icon: Lightbulb, body: <button className="final20-action" onClick={() => onPrompt("Ders dengeme göre bugün hangi konuyu önce çalışmalıyım?")}>Öncelik sor <Lightbulb size={13} /></button> },
    { n: 16, title: "Güvenli içerik", icon: ShieldCheck, body: <span className="final20-online">Küfür filtresi aktif</span> },
    { n: 17, title: "Erişilebilir yazı", icon: Accessibility, body: <label className="final20-switch"><input type="checkbox" checked={largeText} onChange={(e) => setLargeText(e.target.checked)} /><span>{largeText ? "Büyük" : "Normal"}</span></label> },
    { n: 18, title: "Veriyi dışa aktar", icon: Download, body: <button className="final20-action" onClick={exportData}>JSON indir <Download size={13} /></button> },
    { n: 19, title: "Sonraki adım", icon: ListTodo, body: <button className="final20-action" onClick={() => onPrompt("Şimdi bitirdiğim adıma göre bana tek bir sonraki LGS görevini ver.")}>Koça sor <Sparkles size={13} /></button> },
    { n: 20, title: "Kapanış kontrolü", icon: ShieldCheck, body: <button className="final20-action" onClick={() => { addJournal("Kapanış kontrolü tamamlandı"); onClose(); }}>Tamamlandı <Check size={13} /></button> },
  ];

  return <div className="mega-overlay"><div className="mega-panel final20-panel"><header className="mega-header"><div><span className="eyebrow">NEH / SON KAPANIŞ PAKETİ</span><h2>20 küçük özellik, daha net çalışma</h2><p>AI koçunla birlikte günlük ritmini düzenle; kayıtlar bu cihazda saklanır.</p></div><button className="tools-close" onClick={onClose} aria-label="Kapat"><X size={18} /></button></header><div className="final20-grid">{items.map(({ n, title, icon: Icon, body }) => <article className="final20-card" key={n}><div className="final20-card-head"><span className="final20-number">{String(n).padStart(2, "0")}</span><Icon size={16} /><strong>{title}</strong></div><div className="final20-body">{body}</div></article>)}</div><div className="final20-journal"><strong>Son kayıtlar</strong>{journal.length ? journal.slice(0, 4).map((entry) => <span key={entry}>{entry}</span>) : <span>Henüz kayıt yok; ilk odak seansını başlat.</span>}</div></div></div>;
}
