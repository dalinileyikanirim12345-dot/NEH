import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, BookOpen, Check, Download, Loader2, Sparkles } from "lucide-react";
import { questionBank, type Question } from "../data/questionBank";
import { OFFLINE_PACK_SIZE, getOfflineQuestion, hasOfflineQuestionPack, saveOfflineQuestionPack } from "../lib/offlineQuestions";
import { canRequestOnlineQuestions, fetchOnlineQuestion } from "../lib/onlineQuestions";
import { explainLocalQuestion, generateLocalQuestion, getLocalAiState, getLocalModelLabel, localAiSupported, subscribeLocalAi } from "../lib/localAi";
import ModelPicker from "./ModelPicker";

type Props = { offlineMode: boolean; onQuestionAnswered?: (question: Question, correct: boolean) => void };
type QuestionSource = "online" | "local" | "bank";
type Feedback = { correct: boolean; title: string; shortText?: string; longText?: string };

const subjects = ["Tümü", ...Array.from(new Set(questionBank.map((question) => question.subject)))];
const difficultyOptions = ["Tümü", "Kolay", "Orta", "Zor"] as const;

function displayText(value: string) {
  return value.replace(/\^0/g, "⁰").replace(/\^1/g, "¹").replace(/\^2/g, "²").replace(/\^3/g, "³").replace(/\^4/g, "⁴").replace(/\^5/g, "⁵").replace(/\^6/g, "⁶").replace(/\^7/g, "⁷").replace(/\^8/g, "⁸").replace(/\^9/g, "⁹").replace(/sqrt\(([^)]+)\)/gi, "√$1");
}

function shortExplanation(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  const sentence = trimmed.split(/(?<=[.!?])\s+/u)[0] ?? trimmed;
  return sentence.length > 180 ? `${sentence.slice(0, 177).trimEnd()}…` : sentence;
}

function modelBytes(bytes?: number) {
  if (bytes === undefined) return "";
  if (bytes < 1000) return `${Math.round(bytes)} B`;
  if (bytes < 1_000_000) return `${(bytes / 1000).toFixed(0)} KB`;
  return `${(bytes / 1_000_000).toFixed(1)} MB`;
}

function modelSpeed(bytesPerSecond?: number) {
  if (!bytesPerSecond || bytesPerSecond <= 0) return "";
  return bytesPerSecond < 1_000_000 ? `${(bytesPerSecond / 1000).toFixed(0)} KB/sn` : `${(bytesPerSecond / 1_000_000).toFixed(1)} MB/sn`;
}

function generatedAsQuestion(value: Awaited<ReturnType<typeof generateLocalQuestion>>): Question {
  return {
    ...value,
    grade: "8. sınıf",
    difficulty: (['Kolay', 'Orta', 'Zor'].includes(value.difficulty) ? value.difficulty : 'Orta') as Question["difficulty"],
  };
}

export default function QuestionArea({ offlineMode, onQuestionAnswered }: Props) {
  const [subject, setSubject] = useState("Tümü");
  const [topic, setTopic] = useState("Tümü");
  const [difficulty, setDifficulty] = useState<(typeof difficultyOptions)[number]>("Tümü");
  const [question, setQuestion] = useState<Question | null>(null);
  const [source, setSource] = useState<QuestionSource | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [loading, setLoading] = useState(false);
  const [explaining, setExplaining] = useState(false);
  const [error, setError] = useState("");
  const [offlinePackReady, setOfflinePackReady] = useState(hasOfflineQuestionPack);
  const [aiState, setAiState] = useState(getLocalAiState);
  const recentQuestions = useRef<string[]>([]);
  const lastQuestionId = useRef<string | undefined>(undefined);

  const topics = useMemo(() => {
    const matching = questionBank.filter((item) => subject === "Tümü" || item.subject === subject);
    return ["Tümü", ...Array.from(new Set(matching.map((item) => item.topic))).sort((a, b) => a.localeCompare(b, "tr"))];
  }, [subject]);
  const canRequestRemote = canRequestOnlineQuestions();
  const cannotAdvance = loading || explaining || Boolean(question && !feedback);

  useEffect(() => subscribeLocalAi(setAiState), []);

  const remember = (item: Question) => {
    recentQuestions.current = [...recentQuestions.current, item.question].slice(-5);
    lastQuestionId.current = item.id;
  };

  const nextQuestion = async () => {
    if (loading || explaining || (question && !feedback)) return;
    setLoading(true);
    setQuestion(null);
    setSource(null);
    setSelected(null);
    setFeedback(null);
    setError("");
    const filters = { subject, topic, difficulty };
    let liveError = "";

    if (!offlineMode && typeof navigator !== "undefined" && navigator.onLine && canRequestRemote) {
      try {
        const remote = await fetchOnlineQuestion(filters, recentQuestions.current.at(-1));
        remember(remote);
        setQuestion(remote);
        setSource("online");
        setLoading(false);
        return;
      } catch (cause) {
        liveError = cause instanceof Error ? cause.message : "Canlı soru servisine ulaşılamadı.";
      }
    }

    if (!offlineMode && !canRequestRemote && !localAiSupported()) {
      const bankQuestion = getOfflineQuestion(subject, topic, difficulty, lastQuestionId.current);
      remember(bankQuestion);
      setQuestion(bankQuestion);
      setSource("bank");
      setError("Bu tarayıcıda cihaz AI'si kullanılamıyor; soru hazır soru bankasından getirildi.");
      setLoading(false);
      return;
    }

    if (!offlineMode) {
      try {
        const local = generatedAsQuestion(await generateLocalQuestion(
          subject === "Tümü" ? "8. sınıf LGS derslerinden bir ders" : subject,
          topic === "Tümü" ? "müfredata uygun, yeni bir ünite" : topic,
          difficulty === "Tümü" ? "Orta" : difficulty,
          recentQuestions.current,
        ));
        remember(local);
        setQuestion(local);
        setSource("local");
        if (liveError) setError(`Canlı servis kullanılamadı; yeni soru cihazdaki modelle hazırlandı. ${liveError}`);
        setLoading(false);
        return;
      } catch (cause) {
        const localError = cause instanceof Error ? cause.message : "Cihazdaki AI şu anda kullanılamıyor.";
        const bankQuestion = getOfflineQuestion(subject, topic, difficulty, lastQuestionId.current);
        remember(bankQuestion);
        setQuestion(bankQuestion);
        setSource("bank");
        setError(`${liveError ? "Canlı servis ve " : ""}cihaz AI kullanılamadı; hazır soru bankasına geçildi. ${liveError ? `${liveError} ` : ""}${localError}`);
        setLoading(false);
        return;
      }
    }

    const bankQuestion = getOfflineQuestion(subject, topic, difficulty, lastQuestionId.current);
    remember(bankQuestion);
    setQuestion(bankQuestion);
    setSource("bank");
    setLoading(false);
  };

  const checkAnswer = async () => {
    if (!question || !selected || feedback || explaining) return;
    const answer = question.answer.toUpperCase();
    const correctChoice = question.options.find((option) => option.id.toUpperCase() === answer);
    const correct = selected.toUpperCase() === answer;
    onQuestionAnswered?.(question, correct);

    if (correct) {
      const brief = shortExplanation(question.explanation);
      setFeedback({
        correct: true,
        title: "Doğru cevap!",
        shortText: `Cevap ${answer}${correctChoice ? ` — ${displayText(correctChoice.text)}` : ""}.${brief ? ` ${displayText(brief)}` : ""}`,
      });
      return;
    }

    setFeedback({ correct: false, title: "Bu seçenek doğru değil.", longText: "Ayrıntılı çözüm hazırlanıyor…" });
    setExplaining(true);
    let explanation = question.explanation.trim();
    if (explanation.length < 360) {
      try {
        explanation = await explainLocalQuestion(question, selected);
      } catch {
        // Keep the verified item-bank/API rationale if device AI is unavailable or the model download is declined.
      }
    }
    if (!explanation) explanation = "Bu soru için kayıtlı ayrıntılı çözüm bulunamadı.";
    const selectedChoice = question.options.find((option) => option.id.toUpperCase() === selected.toUpperCase());
    setFeedback({
      correct: false,
      title: "Çözümü görmeden yeni soruya geçmiyoruz.",
      longText: `Senin seçimin: ${selected}${selectedChoice ? ` — ${displayText(selectedChoice.text)}` : ""}.\n\nDoğru cevap: ${answer}${correctChoice ? ` — ${displayText(correctChoice.text)}` : ""}.\n\nAdım adım çözüm\n${displayText(explanation)}`,
    });
    setExplaining(false);
  };

  const savePack = () => {
    try {
      const count = saveOfflineQuestionPack();
      setOfflinePackReady(true);
      setError("");
      return count;
    } catch {
      setError("Çevrimdışı soru paketi kaydedilemedi. Cihazın depolama alanını kontrol et.");
      return 0;
    }
  };

  const sourceLabel = source === "online" ? "CANLI SORU SERVİSİ" : source === "local" ? getLocalModelLabel().toLocaleUpperCase("tr") : source === "bank" ? "HAZIR SORU BANKASI" : "SORU HENÜZ YÜKLENMEDİ";
  const modelProgress = aiState.totalBytes && aiState.downloadedBytes !== undefined ? Math.min(100, Math.floor(aiState.downloadedBytes / aiState.totalBytes * 10_000) / 100) : undefined;

  return (
    <section id="question-area" className="question-area" aria-labelledby="question-area-title">
      <div className="question-area-head">
        <div className="question-area-mark"><BookOpen size={19} /></div>
        <div className="question-area-heading">
          <span className="eyebrow">MEGA AKADEMİDEN SONRA / LGS PRATİĞİ</span>
          <h2 id="question-area-title">Soru alanı</h2>
          <p>Filtreleri belirle, soruyu yalnızca istediğinde yükle. Cevap kontrol edilmeden soru değişmez.</p>
        </div>
        <div className="question-area-tools">
          <span className={`question-source-badge ${source ?? "idle"}`}>{sourceLabel}</span>
          <ModelPicker context="Soru alanı" />
        </div>
      </div>

      <div className="question-filters question-area-filters" aria-label="Soru filtreleri">
        <label>Ders<select value={subject} onChange={(event) => { setSubject(event.target.value); setTopic("Tümü"); }}><option value="Tümü">Tüm dersler</option>{subjects.filter((item) => item !== "Tümü").map((item) => <option key={item}>{item}</option>)}</select></label>
        <label>Ünite<select value={topics.includes(topic) ? topic : "Tümü"} onChange={(event) => setTopic(event.target.value)}><option value="Tümü">Tüm üniteler</option>{topics.filter((item) => item !== "Tümü").map((item) => <option key={item}>{item}</option>)}</select></label>
        <label>Zorluk<select value={difficulty} onChange={(event) => setDifficulty(event.target.value as (typeof difficultyOptions)[number])}>{difficultyOptions.map((item) => <option key={item} value={item}>{item === "Tümü" ? "Tüm zorluklar" : item}</option>)}</select></label>
        <button type="button" className="question-new-button" onClick={() => { void nextQuestion(); }} disabled={cannotAdvance}>
          {loading ? <><Loader2 size={15} className="spin" /> Soru hazırlanıyor</> : <><Sparkles size={15} /> Yeni soru</>}
        </button>
      </div>
      <p className="question-filter-note">Filtre değişiklikleri mevcut soruyu değiştirmez; seçtiğin filtreler “Yeni soru”ya bastığında uygulanır.</p>

      {!canRequestRemote && !offlineMode && <div className="question-service-note">Yeni soru önce Yapay Öğretmen 0.5 ile denenir; model kullanılamazsa hazır soru bankası kullanılır. Webde model ilk kullanımda yaklaşık 343 MB indirilir; aktarım kesilirse tamamlanan parçalar korunur.</div>}
      {offlineMode && <div className="question-service-note">Çevrimdışı mod açık: sorular internet servisine gitmeden cihazdaki soru bankasından seçilir.</div>}
      {error && <div className="question-warning" role="status">{error}</div>}

      {loading && <div className="question-loading" role="status"><Loader2 size={19} className="spin" /><div><strong>{aiState.status === "downloading" ? "Yapay Öğretmen 0.5 indiriliyor" : aiState.status === "preparing" ? "Model hazırlanıyor" : "Soru hazırlanıyor"}</strong><span>{aiState.status === "downloading" && modelProgress !== undefined ? `%${modelProgress} · ${modelBytes(aiState.downloadedBytes)} / ${modelBytes(aiState.totalBytes)}${modelSpeed(aiState.speedBytesPerSecond) ? ` · ${modelSpeed(aiState.speedBytesPerSecond)}` : " · hız ölçülüyor"}${aiState.etaSeconds ? ` · yaklaşık ${Math.ceil(aiState.etaSeconds / 60)} dk kaldı` : ""}` : "Bu sırada yeni soruyu yüklemen gerekmiyor; hazır olunca burada görünecek."}</span>{modelProgress !== undefined && aiState.status === "downloading" && <div className="question-model-progress"><i style={{ width: `${modelProgress}%` }} /></div>}</div></div>}

      {question && !loading ? <div className="question-card">
        <div className="question-card-meta"><span>{question.subject} · {question.topic}</span><span>{question.difficulty}</span></div>
        <h3>{displayText(question.question)}</h3>
        <div className="question-options" role="radiogroup" aria-label="Cevap seçenekleri">
          {question.options.map((option) => <button key={option.id} type="button" className={`question-option ${selected === option.id ? "selected" : ""} ${feedback && option.id === question.answer ? "answer-key" : ""}`} onClick={() => setSelected(option.id)} disabled={Boolean(feedback) || explaining} role="radio" aria-checked={selected === option.id}><span className="question-option-letter">{option.id}</span><span>{displayText(option.text)}</span>{feedback && option.id === question.answer && <Check size={16} />}</button>)}
        </div>
        {!feedback && <button type="button" className="question-check-button" onClick={() => { void checkAnswer(); }} disabled={!selected || explaining}>Cevabı kontrol et <ArrowRight size={15} /></button>}
        {feedback && <div className={`question-feedback ${feedback.correct ? "correct" : "incorrect"}`} role="status" aria-live="polite"><strong>{feedback.title}</strong>{feedback.correct ? <p>{feedback.shortText}</p> : <p className="question-solution">{feedback.longText}</p>}</div>}
        {feedback && <p className="question-advance-note">{explaining ? "Ayrıntılı açıklama hazırlanıyor; bitmeden yeni soru açılmaz." : "Hazır olduğunda Yeni soru düğmesine basarak devam edebilirsin."}</p>}
      </div> : !loading && <div className="question-empty"><div className="question-empty-icon"><BookOpen size={21} /></div><div><strong>Hazır olduğunda ilk sorunu yükle</strong><span>Henüz soru getirilmedi. Sorular kendiliğinden değişmez veya açılmaz.</span></div></div>}

      <div className="question-area-footer">
        <div><span>{source === "online" ? "Canlı soru servisi" : source === "local" ? "Yapay Öğretmen 0.5" : source === "bank" ? `${questionBank.length} soruluk soru havuzu` : "Çevrimdışı hazırlık"}</span><small>Yanlış yanıtta çözüm tamamlanmadan yeni soruya geçiş kilitlidir.</small></div>
        <button type="button" className="question-pack-button" onClick={() => { const count = savePack(); if (count) setError(`${count} soru bu cihazda çevrimdışı kullanıma kaydedildi.`); }}><Download size={14} />{offlinePackReady ? `${OFFLINE_PACK_SIZE} soru çevrimdışı hazır` : `${OFFLINE_PACK_SIZE} soruyu kaydet`}</button>
      </div>
    </section>
  );
}
