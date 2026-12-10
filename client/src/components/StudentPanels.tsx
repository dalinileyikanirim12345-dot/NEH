import { useState, type FormEvent } from "react";
import { BarChart3, Check, Target, Trash2, X } from "lucide-react";
import { toast } from "sonner";

type StudentPanelsProps = { page: "Hedefim" | "Deneme analizleri"; onClose: () => void };
type Goals = { dailyQuestions: number; dailyMinutes: number; weeklyExams: number };
type Subject = "Türkçe" | "Matematik" | "Fen Bilimleri" | "İnkılap Tarihi" | "Din Kültürü" | "İngilizce";
type Exam = { id: string; date: string; correct: Record<Subject, number>; wrong: Record<Subject, number> };

const subjects: Subject[] = ["Türkçe", "Matematik", "Fen Bilimleri", "İnkılap Tarihi", "Din Kültürü", "İngilizce"];
const questionCounts: Record<Subject, number> = { Türkçe: 20, Matematik: 20, "Fen Bilimleri": 20, "İnkılap Tarihi": 10, "Din Kültürü": 10, İngilizce: 10 };
const defaultGoals: Goals = { dailyQuestions: 120, dailyMinutes: 60, weeklyExams: 2 };
const emptyScores = () => Object.fromEntries(subjects.map((subject) => [subject, 0])) as Record<Subject, number>;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? { ...fallback, ...JSON.parse(value) } : fallback;
  } catch {
    return fallback;
  }
}

function today() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

const net = (exam: Exam) => subjects.reduce((sum, subject) => sum + exam.correct[subject] - exam.wrong[subject] / 3, 0);

export default function StudentPanels({ page, onClose }: StudentPanelsProps) {
  const [goals, setGoals] = useState<Goals>(() => readStorage("neh-student-goals", defaultGoals));
  const [exams, setExams] = useState<Exam[]>(() => {
    try { return JSON.parse(localStorage.getItem("neh-trial-exams") || "[]") as Exam[]; } catch { return []; }
  });
  const [date, setDate] = useState(today);
  const [correct, setCorrect] = useState<Record<Subject, number>>(emptyScores);
  const [wrong, setWrong] = useState<Record<Subject, number>>(emptyScores);

  const saveGoals = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    localStorage.setItem("neh-student-goals", JSON.stringify(goals));
    window.dispatchEvent(new Event("neh-goals-updated"));
    toast.success("Hedeflerin bu tarayıcıya kaydedildi.");
  };
  const addExam = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const exam = { id: crypto.randomUUID(), date, correct, wrong };
    const next = [exam, ...exams].sort((a, b) => b.date.localeCompare(a.date));
    setExams(next);
    localStorage.setItem("neh-trial-exams", JSON.stringify(next));
    setCorrect(emptyScores());
    setWrong(emptyScores());
    toast.success("Deneme sonucunuz kaydedildi.");
  };
  const removeExam = (id: string) => {
    const next = exams.filter((exam) => exam.id !== id);
    setExams(next);
    localStorage.setItem("neh-trial-exams", JSON.stringify(next));
  };

  return <div className="tools-overlay student-panel-overlay" role="dialog" aria-modal="true" aria-label={page}>
    <section className="tools-panel student-panel">
      <header className="tools-header"><div><span className="eyebrow">ÖĞRENCİ HAYATI / NEH</span><h2>{page}</h2><p>{page === "Hedefim" ? "Çalışma hedeflerini belirle; bu cihazda saklanır." : "Deneme sonuçlarını kaydet, netlerini ders ders takip et."}</p></div><button className="tools-close" onClick={onClose} aria-label="Kapat"><X size={18} /></button></header>
      {page === "Hedefim" ? <form className="student-goal-form" onSubmit={saveGoals}>
        <div className="student-panel-intro"><Target size={20} /><div><strong>Kendi temponda ilerle</strong><span>Hedefler yalnızca bu tarayıcıda saklanır.</span></div></div>
        <label>Günlük soru hedefi<input type="number" min="1" max="500" value={goals.dailyQuestions} onChange={(event) => setGoals({ ...goals, dailyQuestions: Number(event.target.value) })} /></label>
        <label>Günlük odak süresi (dakika)<input type="number" min="5" max="600" step="5" value={goals.dailyMinutes} onChange={(event) => setGoals({ ...goals, dailyMinutes: Number(event.target.value) })} /></label>
        <label>Haftalık deneme hedefi<input type="number" min="1" max="14" value={goals.weeklyExams} onChange={(event) => setGoals({ ...goals, weeklyExams: Number(event.target.value) })} /></label>
        <button className="student-save-button" type="submit"><Check size={15} /> Hedefleri kaydet</button>
      </form> : <div className="exam-analytics">
        <form className="exam-entry" onSubmit={addExam}>
          <div className="student-panel-intro"><BarChart3 size={20} /><div><strong>Yeni deneme sonucu</strong><span>Her derste doğru ve yanlış sayılarını gir.</span></div></div>
          <label className="exam-date-label">Deneme tarihi<input type="date" value={date} max={today()} onChange={(event) => setDate(event.target.value)} required /></label>
          <div className="exam-score-grid">{subjects.map((subject) => <div className="exam-score-row" key={subject}><strong>{subject}</strong><label>Doğru<input type="number" min="0" max={questionCounts[subject]} value={correct[subject]} onChange={(event) => setCorrect({ ...correct, [subject]: Math.min(questionCounts[subject], Math.max(0, Number(event.target.value))) })} /></label><label>Yanlış<input type="number" min="0" max={Math.max(0, questionCounts[subject] - correct[subject])} value={wrong[subject]} onChange={(event) => setWrong({ ...wrong, [subject]: Math.min(Math.max(0, questionCounts[subject] - correct[subject]), Math.max(0, Number(event.target.value))) })} /></label><span>{(correct[subject] - wrong[subject] / 3).toFixed(2)} net</span></div>)}</div>
          <button className="student-save-button" type="submit"><Check size={15} /> Denemeyi kaydet</button>
        </form>
        <div className="exam-history"><h3>Deneme geçmişi <span>{exams.length} kayıt</span></h3>{exams.length === 0 ? <p className="student-empty">Henüz deneme eklenmedi. İlk sonucunu yukarıdan kaydedebilirsin.</p> : exams.map((exam) => <article className="exam-history-item" key={exam.id}><div><time dateTime={exam.date}>{new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium" }).format(new Date(`${exam.date}T12:00:00`))}</time><strong>{net(exam).toFixed(2)} net</strong></div><p>{subjects.map((subject) => `${subject}: ${(exam.correct[subject] - exam.wrong[subject] / 3).toFixed(1)}`).join(" · ")}</p><button onClick={() => removeExam(exam.id)} aria-label="Deneme kaydını sil"><Trash2 size={14} /></button></article>)}</div>
      </div>}
    </section>
  </div>;
}
