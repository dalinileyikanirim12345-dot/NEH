import { useEffect, useMemo, useState } from "react";
import { Check, Clock3, RotateCcw, Target, X } from "lucide-react";
import { toast } from "sonner";

type StudyToolsProps = { onClose: () => void };
type Subject = { name: string; max: number; correct: number; wrong: number };
const subjectNames = ["Matematik", "Fen Bilimleri", "Türkçe", "T.C. İnkılap Tarihi", "Din Kültürü", "İngilizce"];

export default function StudyTools({ onClose }: StudyToolsProps) {
  const [tab, setTab] = useState<"pomodoro" | "calculator" | "tasks">("pomodoro");
  const [duration, setDuration] = useState(25);
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [tasks, setTasks] = useState<string[]>(() => JSON.parse(localStorage.getItem("lgskoc-tasks") || "[]"));
  const [task, setTask] = useState("");
  const [subjects, setSubjects] = useState<Subject[]>(() => subjectNames.map((name, index) => ({ name, max: index < 3 ? 20 : 10, correct: 0, wrong: 0 })));

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setSeconds((value) => {
      if (value <= 1) {
        setRunning(false);
        toast.success("Odak oturumu tamamlandı. 5 dakikalık mola zamanı!");
        return 0;
      }
      return value - 1;
    }), 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  useEffect(() => localStorage.setItem("lgskoc-tasks", JSON.stringify(tasks)), [tasks]);

  const formattedTime = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const totals = useMemo(() => subjects.reduce((sum, subject) => ({ correct: sum.correct + subject.correct, wrong: sum.wrong + subject.wrong }), { correct: 0, wrong: 0 }), [subjects]);
  const net = totals.correct - totals.wrong / 3;
  const estimatedScore = Math.round(Math.max(100, Math.min(500, 100 + (net / 90) * 400)));

  const selectDuration = (value: number) => { setDuration(value); setSeconds(value * 60); setRunning(false); };
  const updateSubject = (index: number, key: "correct" | "wrong", value: number) => setSubjects((current) => current.map((subject, subjectIndex) => subjectIndex === index ? { ...subject, [key]: Math.max(0, Math.min(subject.max, value || 0)) } : subject));

  return <div className="tools-overlay" role="dialog" aria-modal="true" aria-label="Çalışma araçları">
    <div className="tools-panel">
      <div className="tools-header"><div><span className="eyebrow">ÖĞRENCİ HAYATI LGS</span><h2>Çalışma araçları</h2><p>Odaklan, hedefini takip et, netini hesapla.</p></div><button className="tools-close" onClick={onClose} aria-label="Kapat"><X size={18} /></button></div>
      <div className="tools-tabs"><button className={tab === "pomodoro" ? "active" : ""} onClick={() => setTab("pomodoro")}><Clock3 size={15} /> Pomodoro</button><button className={tab === "calculator" ? "active" : ""} onClick={() => setTab("calculator")}><Target size={15} /> Net & puan</button><button className={tab === "tasks" ? "active" : ""} onClick={() => setTab("tasks")}><Check size={15} /> Günlük plan</button></div>
      {tab === "pomodoro" && <div className="tool-card pomodoro-tool"><span className="eyebrow">DERİN ODAK</span><div className="pomo-modes"><button className={duration === 25 ? "selected" : ""} onClick={() => selectDuration(25)}>25 dk ders</button><button className={duration === 45 ? "selected" : ""} onClick={() => selectDuration(45)}>45 dk etüt</button><button className={duration === 5 ? "selected" : ""} onClick={() => selectDuration(5)}>5 dk mola</button></div><strong className="pomo-clock">{formattedTime}</strong><div className="pomo-actions"><button onClick={() => setRunning((value) => !value)}>{running ? "Durdur" : "Başlat"}</button><button className="secondary" onClick={() => { setRunning(false); setSeconds(duration * 60); }}><RotateCcw size={14} /> Sıfırla</button></div><p>Oturum bitince odak istatistiklerine eklenir ve mola bildirimi gösterilir.</p></div>}
      {tab === "calculator" && <div className="tool-card"><div className="calculator-table">{subjects.map((subject, index) => <div className="calculator-row" key={subject.name}><span>{subject.name}<small>{subject.max} soru</small></span><input aria-label={`${subject.name} doğru`} type="number" min="0" max={subject.max} value={subject.correct} onChange={(event) => updateSubject(index, "correct", Number(event.target.value))} /><input aria-label={`${subject.name} yanlış`} type="number" min="0" max={subject.max} value={subject.wrong} onChange={(event) => updateSubject(index, "wrong", Number(event.target.value))} /><b>{(subject.correct - subject.wrong / 3).toFixed(2)} net</b></div>)}</div><div className="score-result"><span>Tahmini LGS puanı</span><strong>{estimatedScore}</strong><small>Toplam net: {net.toFixed(2)} / 90 · 3 yanlış 1 doğruyu götürür</small></div></div>}
      {tab === "tasks" && <div className="tool-card"><form className="task-form" onSubmit={(event) => { event.preventDefault(); if (!task.trim()) return; setTasks((current) => [...current, task.trim()]); setTask(""); }}><input value={task} onChange={(event) => setTask(event.target.value)} placeholder="Örn. 20 paragraf sorusu çöz" /><button>Ekle</button></form><ul className="task-list">{tasks.map((item, index) => <li key={`${item}-${index}`}><span>{item}</span><button onClick={() => setTasks((current) => current.filter((_, taskIndex) => taskIndex !== index))} aria-label="Görevi sil"><Check size={14} /></button></li>)}{tasks.length === 0 && <li className="empty-task">Bugünün planına ilk görevini ekle.</li>}</ul></div>}
    </div>
  </div>;
}
