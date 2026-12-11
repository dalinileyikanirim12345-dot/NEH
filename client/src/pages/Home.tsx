import {
  ArrowUpRight,
  BarChart3,
  Bell,
  Bug,
  BookOpen,
  Check,
  ChevronRight,
  Clock3,
  Download,
  Flame,
  Image as ImageIcon,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Maximize2,
  Menu,
  Mic,
  Minimize2,
  MoreHorizontal,
  Pause,
  Play,
  Plus,
  Search,
  Send,
  Sparkles,
  Target,
  Trophy,
  Video,
  Volume2,
  X,
  Zap,
} from "lucide-react";
import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties } from "react";
import { toast } from "sonner";
import type { Question } from "../data/questionBank";
import { OFFLINE_PACK_SIZE, getOfflineQuestion, hasOfflineQuestionPack, saveOfflineQuestionPack } from "../lib/offlineQuestions";
import { containsOffensiveLanguage, moderationWarning } from "../lib/contentFilter";
import { publicAsset } from "../lib/assets";
import { addLeaderboardPoints, pointsForDifficulty } from "../lib/leaderboard";
import { generateLocalQuestion, getLocalAiState, localAiSupported, localChat, subscribeLocalAi } from "../lib/localAi";
import { isWebDistribution } from "../lib/platform";
import { useAuth } from "../contexts/AuthContext";
const CommunityPromotion = lazy(() => import("../components/CommunityPromotion"));
const StudyTools = lazy(() => import("../components/StudyTools"));
const StudentPanels = lazy(() => import("../components/StudentPanels"));
const MegaLearningHub = lazy(() => import("../components/MegaLearningHub"));
const QuestionArea = lazy(() => import("../components/QuestionArea"));
const PageAI = lazy(() => import("../components/PageAI"));
const ErrorResearchPanel = lazy(() => import("../components/ErrorResearchPanel"));
const Final20Panel = lazy(() => import("../components/Final20Panel"));

 type Mode = "text" | "voice" | "image" | "gif" | "video" | "solve";
 type Message = {
  id: string;
  role: "coach" | "student";
  text: string;
  time: string;
  asset?: "image" | "gif" | "video";
  imageUrl?: string;
  gifId?: string;
  audioUrl?: string;
  videoUrl?: string;
 };

const modes: Array<{ id: Mode; label: string; icon: typeof Send }> = [
  { id: "text", label: "Yazılı", icon: Send },
  { id: "voice", label: "Sesli", icon: Mic },
  { id: "image", label: "Görsel", icon: ImageIcon },
  { id: "gif", label: "GIF Mağazası", icon: Play },
  { id: "video", label: "Video üret", icon: Video },
];

const bundledModel = Boolean(import.meta.env.VITE_BUNDLED_MODEL_URL);
const localModelName = "Yapay Öğretmen 0.5";
const localModelDownloadHint = bundledModel ? "paketli uygulamada Yapay Öğretmen 0.5 cihazla birlikte gelir" : "Yapay Öğretmen 0.5 modeli ilk kullanımda yaklaşık 343 MB indirir";

const gifCatalog = [
  { id: "laugh", title: "Kahkaha", label: "HAHA TAM BENLİK", tone: "yellow", tags: "kahkaha gülmek komik", src: publicAsset("gifs/laughing-cat.gif") },
  { id: "clap", title: "Alkışlayan kedi", label: "İŞTE BU", tone: "blue", tags: "alkış aferin bravo kedi", src: publicAsset("gifs/clapping-cat.gif") },
  { id: "win", title: "Tebrikler", label: "BİR SORU DAHA", tone: "green", tags: "tebrik başarı kutlama", src: publicAsset("gifs/congratulations.gif") },
  { id: "break", title: "Mola", label: "NEFES AL", tone: "blue", tags: "mola dinlen nefes", src: publicAsset("gifs/thinking.gif") },
  { id: "thinking", title: "Düşünüyorum", label: "BİR SANİYE", tone: "red", tags: "düşünmek bekle hmm", src: publicAsset("gifs/thinking.gif") },
  { id: "fire", title: "Alev", label: "ÇOK İYİ GİDİYOR", tone: "red", tags: "alev harika gaz motivasyon", src: publicAsset("gifs/congratulations.gif") },
  { id: "hello", title: "Selam", label: "SELAMM", tone: "green", tags: "selam merhaba hello", src: publicAsset("gifs/laughing-cat.gif") },
  { id: "streak", title: "Seri", label: "8 GÜN TAMAM", tone: "yellow", tags: "seri devam et gün", src: publicAsset("gifs/congratulations.gif") },
];

const quickActions = [
  { label: "Günün mini testi", prompt: "Bugün için 5 soruluk bir mini test hazırlar mısın?", icon: Zap },
  { label: "Yanlış analizi", prompt: "Son denememdeki yanlışlarımı analiz etmek için bana bir yöntem göster.", icon: BarChart3 },
  { label: "Konu tekrarı", prompt: "Matematikte üslü ifadeleri hızlıca tekrar ettir.", icon: BookOpen },
  { label: "Çalışma planı", prompt: "Bugün 45 dakikam var, bana gerçekçi bir çalışma planı çıkar.", icon: Target },
];

const studentQuestionText = (value: string) => value
  .replace(/\^0/g, "⁰").replace(/\^1/g, "¹").replace(/\^2/g, "²").replace(/\^3/g, "³")
  .replace(/\^4/g, "⁴").replace(/\^5/g, "⁵").replace(/\^6/g, "⁶").replace(/\^7/g, "⁷")
  .replace(/\^8/g, "⁸").replace(/\^9/g, "⁹").replace(/sqrt\(([^)]+)\)/gi, "√$1")
  .replace(/\bEBOB\b/g, "En Büyük Ortak Bölen");

const initialMessages: Message[] = [
  {
    id: "welcome",
    role: "coach",
    text: "Merhaba! Ben Yapay Öğretmen 0.5. Bir LGS konusu, çözdüğün soru veya bugünkü çalışma planın hakkında bana yazabilirsin.",
    time: "şimdi",
  },
];

const topicCatalog: Record<string, string[]> = {
  Matematik: ["Üslü ifadeler", "Kareköklü ifadeler", "Çarpanlar ve katlar", "Cebirsel ifadeler", "Doğrusal denklemler", "Eşitsizlikler", "Olasılık", "Geometrik cisimler"],
  Türkçe: ["Paragrafta anlam", "Fiilimsiler", "Cümlede anlam", "Yazım kuralları", "Noktalama işaretleri", "Sözel mantık"],
  "Fen Bilimleri": ["Mevsimler ve iklim", "DNA ve genetik kod", "Basınç", "Madde ve endüstri", "Basit makineler", "Enerji dönüşümleri"],
  "İnkılap Tarihi": ["Bir kahraman doğuyor", "Millî uyanış", "Millî bir destan", "Atatürkçülük", "Demokratikleşme"],
  "Din Kültürü": ["Kader ve kaza", "Zekât ve sadaka", "Din ve hayat", "Hz. Muhammed'in örnekliği"],
  İngilizce: ["Friendship", "Teen Life", "In the Kitchen", "On the Phone", "The Internet", "Adventures"],
};

function localDateKey(date = new Date()) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

function readDailyGoal() {
  try {
    const saved = JSON.parse(localStorage.getItem("neh-student-goals") || "{}");
    return Number.isFinite(Number(saved.dailyQuestions)) && Number(saved.dailyQuestions) > 0 ? Number(saved.dailyQuestions) : 120;
  } catch {
    return 120;
  }
}

function readDailyQuestionCount() {
  try {
    const saved = JSON.parse(localStorage.getItem("neh-daily-question-progress") || "{}");
    return saved.date === localDateKey() ? Math.max(0, Number(saved.count) || 0) : 0;
  } catch {
    return 0;
  }
}

function formatBytes(bytes?: number) {
  if (bytes === undefined) return "";
  if (bytes < 1000) return `${Math.round(bytes)} B`;
  if (bytes < 1_000_000) return `${(bytes / 1000).toFixed(0)} KB`;
  return bytes >= 1_000_000_000 ? `${(bytes / 1_000_000_000).toFixed(2)} GB` : `${(bytes / 1_000_000).toFixed(1)} MB`;
}

function formatSpeed(bytesPerSecond?: number) {
  if (!bytesPerSecond || bytesPerSecond <= 0) return "";
  return bytesPerSecond < 1_000_000 ? `${(bytesPerSecond / 1000).toFixed(0)} KB/sn` : `${(bytesPerSecond / 1_000_000).toFixed(2)} MB/sn`;
}

function formatEta(seconds?: number) {
  if (seconds === undefined || !Number.isFinite(seconds)) return "";
  const rounded = Math.max(1, Math.ceil(seconds));
  return rounded >= 60 ? `${Math.floor(rounded / 60)} dk ${rounded % 60} sn` : `${rounded} sn`;
}

const fallbackReply = (input: string, mode: Mode) => {
  const normalized = input.toLocaleLowerCase("tr-TR");
  if (mode === "gif") return "GIF Mağazası'ndan seçtiğin kart gönderildi! 🎉 3 saniye nefes al, sonra ritme geri dönüyoruz.";
  if (mode === "video") return "AI ders anlatım videon hazır! 🎬 Aşağıdaki oynatıcıdan MP4 videoyu, altındaki oynatıcıdan ayrı MP3 anlatım sesini dinleyebilirsin.";
  if (mode === "solve") return "Cevabını değerlendirdim. ✅ Doğru cevabı, neden doğru olduğunu ve diğer seçeneklerin neden elendiğini birlikte inceleyelim. Emin olmadığım bir noktayı kesinmiş gibi söylemem; kesinlik düzeyini ayrıca belirtirim.";
  if (normalized.includes("mini test")) return "Mini test rotası: 5 soru, her soruya en fazla 2 dakika. Cevaplarını A/B/C/D olarak gönder; her birinin nedenini tek tek kontrol edeceğim.";
  if (normalized.includes("plan")) return "Bugünün planı: 10 dakika konu özeti → 20 dakika seçtiğin üniteden soru → 5 dakika yanlış nedeni. Önce tek bir ünite seçelim.";
  if (normalized.includes("yanlış")) return "Yanlışını bilgi eksiği, dikkat/işlem hatası veya süre diye etiketle. Sonra aynı kazanımdan bir soru daha çöz; yalnızca doğru sayısını artırmaya çalışma.";
  if (normalized.includes("üslü") || normalized.includes("üs")) return "Üslü ifadelerde aynı tabanlı çarpımda üsler toplanır: 2² · 2³ = 2⁵. Şimdi 3² · 3⁴ işlemini yap ve sonucu 3⁶ olarak yaz.";
  if (normalized.includes("paragraf") || normalized.includes("türkçe")) return "Paragrafta önce soru kökünü oku, sonra metinde kanıtı bul. Ana düşüncede metnin tamamını kapsayan seçeneği seç; tek ayrıntıyı anlatanı ele.";
  if (normalized.includes("fen") || normalized.includes("dna") || normalized.includes("basınç")) return "Fen sorusunda verilen ve isteneni ayır. Basınçta ilişki kuvvet ÷ yüzey alanıdır; kuvvet aynı kalırken alan büyürse basınç azalır.";
  if (/\bbenim cevabım\b|\bdoğru mu\b|\bcevabım [abcd]\b/i.test(normalized)) return "Bunu kesin kontrol edebilmem için sorunun tam metnini ve A, B, C, D şıklarını gönder. Sadece seçtiğin harfle doğru/yanlış diyemem.";
  if (mode === "image") return "Çalışma kartını hazırladım! 🧩 Bunu 60 saniye incele, sonra karttaki düğümleri kendi cümlenle anlat.";
  const variants = [
    "Bu mesaj tek başına çözüm için yeterli değil. Ders, konu ve takıldığın cümleyi yaz; sana doğrudan o noktayı açıklayayım.",
    "Soruyu veya yaptığın işlemi aynen gönder. Önce verdiğini, sonra isteneni ayırıp birlikte kontrol edeceğiz.",
    "Konu adı görünmüyor. Matematik, Türkçe, Fen veya başka bir LGS dersi yaz; kısa bir örnekle başlayalım.",
  ];
  const signature = [...input].reduce((total, character) => total + character.charCodeAt(0), 0);
  return variants[signature % variants.length];
};

function getTime() {
  return new Intl.DateTimeFormat("tr-TR", { hour: "2-digit", minute: "2-digit" }).format(new Date());
}

function getTodayLabel() {
  return new Intl.DateTimeFormat("tr-TR", { day: "2-digit", month: "long", year: "numeric" }).format(new Date()).toLocaleUpperCase("tr-TR");
}

const palettes = {
  "Zümrüt & Okyanus": ["#059669", "#0284c7"],
  "Enerjik Gün Batımı": ["#ea580c", "#e11d48"],
  "Derin Mavi": ["#2563eb", "#0891b2"],
  "Doğa & Orman": ["#0f766e", "#65a30d"],
} as const;

function getNextExamDate(now = new Date()) {
  const year = now.getMonth() >= 5 ? now.getFullYear() + 1 : now.getFullYear();
  const date = new Date(year, 5, 1, 9, 30, 0);
  while (date.getDay() !== 0) date.setDate(date.getDate() + 1);
  return date;
}

function StudyCard({ kind, imageUrl, gifId, videoUrl }: { kind: "image" | "gif" | "video"; imageUrl?: string; gifId?: string; videoUrl?: string }) {
  if (kind === "gif") {
    const gif = gifCatalog.find((item) => item.id === gifId) ?? gifCatalog[0];
    return <img className="sent-gif" src={gif.src} alt={`${gif.title} hazır GIF`} />;
  }

  if (kind === "video") {
    return <div className="video-card"><video className="generated-video" controls playsInline preload="metadata" src={videoUrl ?? publicAsset("videos/uslu-ifadeler-ders.mp4")} aria-label="LGSKoç ders anlatım videosu" /><div><span className="eyebrow">DERS VİDEOSU</span><strong>Üslü ifadeler</strong><p>Örnek konu videosu; kullanıcı isteğine göre yeni video üretmez.</p></div></div>;
  }

  if (imageUrl) {
    return <img className="generated-image" src={imageUrl} alt="LGSKoç tarafından oluşturulan çalışma görseli" />;
  }

  return (
    <div className="concept-card" aria-label="Üslü ifadeler konu özeti">
      <div className="concept-topline"><span>GÖRSEL ÇALIŞMA KARTI</span><span>01 / 03</span></div>
      <div className="concept-title">ÜSLÜ İFADELER</div>
      <div className="concept-map">
        <div className="map-line line-a" /><div className="map-line line-b" /><div className="map-line line-c" />
        <div className="map-node map-root">aⁿ</div>
        <div className="map-node map-blue">çarpma<br /><b>üsler toplanır</b></div>
        <div className="map-node map-green">bölme<br /><b>üsler çıkarılır</b></div>
        <div className="map-node map-red">üsün üssü<br /><b>üsler çarpılır</b></div>
      </div>
      <div className="concept-foot"><span>ÖNCE KURALI SÖYLE</span><span>SONRA ÖRNEĞİ ÇÖZ</span></div>
    </div>
  );
}

function Avatar({ small = false }: { small?: boolean }) {
  return <div className={small ? "avatar avatar-small" : "avatar"}>NE</div>;
}

export default function Home() {
  const { user, logout } = useAuth();
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [draft, setDraft] = useState("");
  const [mode, setMode] = useState<Mode>("text");
  const [activeNav, setActiveNav] = useState("Koç ekranı");
  const [isSending, setIsSending] = useState(false);
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedGif, setSelectedGif] = useState(gifCatalog[0].id);
  const [gifSearch, setGifSearch] = useState("");
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [isQuestionLoading, setIsQuestionLoading] = useState(false);
  const [isChatFullscreen, setIsChatFullscreen] = useState(false);
  const [aiState, setAiState] = useState(getLocalAiState);
  const [offlineMode, setOfflineMode] = useState(() => localStorage.getItem("neh-offline-mode") === "true" || (typeof navigator !== "undefined" && !navigator.onLine));
  const [offlineQuestionPack, setOfflineQuestionPack] = useState(hasOfflineQuestionPack);
  const [dailyGoal, setDailyGoal] = useState(readDailyGoal);
  const [questionsSolved, setQuestionsSolved] = useState(readDailyQuestionCount);
  const [subjectFilter, setSubjectFilter] = useState("Tümü");
  const [topicFilter, setTopicFilter] = useState("Tümü");
  const [difficultyFilter, setDifficultyFilter] = useState("Tümü");
  const [paletteName, setPaletteName] = useState<keyof typeof palettes>(() => (localStorage.getItem("lgskoc-palette") as keyof typeof palettes) || "Derin Mavi");
  const [countdown, setCountdown] = useState("");
  const [profileName, setProfileName] = useState(() => user?.displayName?.trim().split(/\s+/)[0] || localStorage.getItem("oh-profile-name") || "");
  const [profileLastName] = useState(() => user?.displayName?.trim().split(/\s+/).slice(1).join(" ") || localStorage.getItem("oh-profile-last-name") || "");
  const [showOnboarding, setShowOnboarding] = useState(() => !user?.displayName?.trim() && !localStorage.getItem("oh-profile-name"));
  const [showMega, setShowMega] = useState(false);
  const [showPageAI, setShowPageAI] = useState(false);
  const [showErrorResearch, setShowErrorResearch] = useState(false);
  const [showFinal20, setShowFinal20] = useState(false);
  const [studentPanel, setStudentPanel] = useState<"Hedefim" | "Deneme analizleri" | null>(null);
  const recognitionRef = useRef<any>(null);
  const chatFeedRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const availableTopics = (subjectFilter === "Tümü" ? Object.values(topicCatalog).flat() : topicCatalog[subjectFilter] ?? []).sort((a, b) => a.localeCompare(b, "tr"));
  const profileFullName = user?.displayName?.trim() || [profileName, profileLastName].filter(Boolean).join(" ");
  const dailyProgress = Math.min(100, Math.round((questionsSolved / dailyGoal) * 100));
  const downloadedModelProgress = aiState.totalBytes && aiState.downloadedBytes !== undefined ? Math.min(100, Math.floor(aiState.downloadedBytes / aiState.totalBytes * 10_000) / 100) : undefined;

  useEffect(() => {
    const feed = chatFeedRef.current;
    if (!feed) return;
    const distanceFromBottom = feed.scrollHeight - feed.scrollTop - feed.clientHeight;
    if (distanceFromBottom > 96 && streamingMessageId) return;
    feed.scrollTo({ top: feed.scrollHeight, behavior: streamingMessageId ? "auto" : "smooth" });
  }, [messages, isSending, streamingMessageId]);

  useEffect(() => {
    if (!isChatFullscreen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsChatFullscreen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isChatFullscreen]);

  useEffect(() => {
    document.body.style.overflow = isChatFullscreen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isChatFullscreen]);

  useEffect(() => subscribeLocalAi(setAiState), []);

  useEffect(() => {
    const updateGoal = () => setDailyGoal(readDailyGoal());
    window.addEventListener("neh-goals-updated", updateGoal);
    return () => window.removeEventListener("neh-goals-updated", updateGoal);
  }, []);

  useEffect(() => {
    localStorage.setItem("lgskoc-palette", paletteName);
    const root = document.documentElement;
    root.style.setProperty("--accent-primary", palettes[paletteName][0]);
    root.style.setProperty("--accent-secondary", palettes[paletteName][1]);
  }, [paletteName]);

  useEffect(() => {
    const updateCountdown = () => {
      const remaining = Math.max(0, getNextExamDate().getTime() - Date.now());
      const days = Math.floor(remaining / 86400000);
      const hours = Math.floor((remaining % 86400000) / 3600000);
      setCountdown(`${days} gün ${hours} saat`);
    };
    updateCountdown();
    const timer = window.setInterval(updateCountdown, 60000);
    return () => window.clearInterval(timer);
  }, []);

  const speak = (text: string, id: string) => {
    if (!("speechSynthesis" in window)) {
      toast.error("Bu tarayıcı sesli okumayı desteklemiyor.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "tr-TR";
    utterance.rate = 0.98;
    utterance.pitch = 1.05;
    utterance.onend = () => setIsPlaying(null);
    setIsPlaying(id);
    window.speechSynthesis.speak(utterance);
  };

  const recordQuestionAnswer = (question: Question, correct: boolean) => {
    const nextCount = readDailyQuestionCount() + 1;
    localStorage.setItem("neh-daily-question-progress", JSON.stringify({ date: localDateKey(), count: nextCount }));
    setQuestionsSolved(nextCount);
    if (!correct || !user) return;
    const points = pointsForDifficulty(question.difficulty);
    void addLeaderboardPoints(user, points)
      .then(() => toast.success(`Doğru cevap! +${points} puan`))
      .catch(() => toast.info("Cevabın doğru; puan Firebase bağlantısı düzeldiğinde yeniden eşitlenebilir."));
  };

  const pickQuestion = async (subject = subjectFilter, topic = topicFilter, difficulty = difficultyFilter) => {
    setIsQuestionLoading(true);
    setCurrentQuestion(null);
    setSelectedChoice(null);
    try {
      if (offlineMode || !navigator.onLine) {
        const question = getOfflineQuestion(subject, topic, difficulty, currentQuestion?.id);
        setCurrentQuestion(question);
        return;
      }
      const question = await generateLocalQuestion(subject === "Tümü" ? "LGS derslerinden bir ders" : subject, topic === "Tümü" ? "müfredata uygun bir ünite" : topic, difficulty === "Tümü" ? "Orta" : difficulty) as Question;
      setCurrentQuestion(question);
    } catch (error) {
      setCurrentQuestion(getOfflineQuestion(subject, topic, difficulty, currentQuestion?.id));
      toast.info(`Yerel soru bankası kullanılıyor. ${error instanceof Error ? error.message : "AI modeli şu anda kullanılamıyor."}`);
    } finally {
      setIsQuestionLoading(false);
    }
  };

  const sendMessage = async (providedText?: string) => {
    if (mode === "gif" && !selectedGif) {
      toast.info("Önce GIF Mağazası'ndan bir kart seç.");
      return;
    }
    if (mode === "solve" && !currentQuestion) {
      toast.info("Önce AI'dan yeni bir soru iste.");
      return;
    }
    const quizDisplayText = mode === "solve"
      ? `${draft.trim() || currentQuestion!.question}\n\nŞıklar:\n${currentQuestion!.options.map((option) => `${option.id}) ${option.text}`).join("\n")}\n\nÖğrencinin seçimi: ${selectedChoice ?? "Henüz seçilmedi"}`
      : "";
    const quizText = mode === "solve"
      ? `${quizDisplayText}\n\nGizli cevap anahtarı: ${currentQuestion!.answer}\nBeklenen çözüm mantığı: ${currentQuestion!.explanation}\nBu çoktan seçmeli soruyu değerlendir: seçimin doğru mu, mantığı doğru mu, eksik/yanlış nokta var mı? Doğru cevabı ve kesinlik düzeyini açıkça yaz.`
      : "";
    const text = (providedText ?? (mode === "gif" ? `GIF gönder: ${gifCatalog.find((item) => item.id === selectedGif)?.title ?? "motivasyon"}` : mode === "solve" ? quizText : draft)).trim();
    if (!text || isSending) return;
    if (containsOffensiveLanguage(text)) {
      setDraft("");
      toast.warning(moderationWarning, { duration: 5000 });
      return;
    }
    const sentMode = mode;
    const answeredQuestion = sentMode === "solve" ? currentQuestion : null;
    const answeredCorrect = Boolean(answeredQuestion && selectedChoice?.toUpperCase() === answeredQuestion.answer.toUpperCase());
    const studentMessage: Message = { id: crypto.randomUUID(), role: "student", text: mode === "solve" ? quizDisplayText : text, time: getTime() };
    setMessages((current) => [...current, studentMessage].slice(-40));
    setDraft("");
    if (answeredQuestion) recordQuestionAnswer(answeredQuestion, answeredCorrect);
    if (sentMode === "solve") void pickQuestion();
    setIsSending(true);
    let streamId: string | null = null;
    let streamFrame = 0;
    let pendingStreamText = "";

    try {
      let reply = "";
      if (sentMode === "image") {
        throw new Error("Bu sürümde sohbet ve soru üretimi cihazında çalışır. Yerel görsel modeli uygulamaya ekli olmadığı için görsel üretimi kapalıdır.");
      } else if (sentMode === "gif" || sentMode === "video") {
        reply = fallbackReply(text, sentMode);
      } else if (sentMode === "solve" && (offlineMode || !navigator.onLine)) {
        const correct = selectedChoice === currentQuestion?.answer;
        reply = `${correct ? "Doğru!" : `Doğru cevap ${currentQuestion?.answer}.`} ${currentQuestion?.explanation ?? ""}`;
      } else {
        streamId = crypto.randomUUID();
        setStreamingMessageId(streamId);
        const currentStreamId = streamId;
        const waitingMessage: Message = { id: currentStreamId, role: "coach", text: "Yapay Öğretmen düşünüyor…", time: getTime() };
        setMessages((current) => [...current, waitingMessage].slice(-40));
        reply = await localChat(
          text,
          messages.slice(-8).map(({ role, text: content }) => ({ role: role === "coach" ? "assistant" as const : "user" as const, content })),
          (partial) => {
            pendingStreamText = partial;
            if (streamFrame) return;
            streamFrame = window.requestAnimationFrame(() => {
              streamFrame = 0;
              setMessages((current) => current.map((message) => message.id === currentStreamId ? { ...message, text: pendingStreamText } : message));
            });
          },
        );
      }
      const coachMessage: Message = {
        id: streamId ?? crypto.randomUUID(),
        role: "coach",
        text: reply,
        time: getTime(),
        asset: sentMode === "gif" ? "gif" : sentMode === "video" ? "video" : undefined,
        gifId: sentMode === "gif" ? selectedGif : undefined,
        videoUrl: sentMode === "video" ? publicAsset("videos/uslu-ifadeler-ders.mp4") : undefined,
        audioUrl: sentMode === "video" ? publicAsset("audio/uslu-ifadeler-ders.mp3") : sentMode === "voice" ? publicAsset("audio/lgskoc-demo.wav") : undefined,
      };
      setMessages((current) => streamId
        ? current.map((message) => message.id === streamId ? coachMessage : message)
        : [...current, coachMessage].slice(-40));
      if (sentMode === "voice") window.setTimeout(() => speak(reply, coachMessage.id), 180);
    } catch (error) {
      if (streamId) setMessages((current) => current.filter((message) => message.id !== streamId));
      if (sentMode === "solve" && currentQuestion) {
        const correct = selectedChoice === currentQuestion.answer;
        const coachMessage: Message = { id: crypto.randomUUID(), role: "coach", text: `${correct ? "Doğru!" : `Doğru cevap ${currentQuestion.answer}.`} ${currentQuestion.explanation}`, time: getTime() };
        setMessages((current) => [...current, coachMessage].slice(-40));
        toast.info("AI şu anda kullanılamıyor; cevap soru bankasından kontrol edildi.");
      } else if (sentMode === "text" || sentMode === "voice") {
        const coachMessage: Message = { id: crypto.randomUUID(), role: "coach", text: fallbackReply(text, sentMode), time: getTime() };
        setMessages((current) => [...current, coachMessage].slice(-40));
        toast.info("Yerel AI bu anda hazır değil; temel çalışma koçu çevrimdışı yanıt verdi.");
      } else {
        setMessages((current) => current.filter((message) => message.id !== studentMessage.id));
        toast.error(error instanceof Error ? error.message : "AI servisine ulaşılamadı.");
      }
    } finally {
      if (streamFrame) window.cancelAnimationFrame(streamFrame);
      setIsSending(false);
      setStreamingMessageId(null);
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.info("Sesli giriş bu tarayıcıda kapalı. Sorunu yazarak da gönderebilirsin.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "tr-TR";
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results).map((result: any) => result[0].transcript).join("");
      setDraft(transcript);
    };
    recognition.onerror = () => {
      setIsRecording(false);
      toast.error("Sesini anlayamadım, bir kez daha dener misin?");
    };
    recognition.onend = () => setIsRecording(false);
    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
    toast.success("Seni dinliyorum…");
  };

  const selectMode = (nextMode: Mode) => {
    setMode(nextMode);
    if (nextMode === "solve") void pickQuestion();
    const labels: Record<Mode, string> = { text: "Yazılı koç modu açıldı.", voice: "Sesli koç modu açıldı.", image: "Görsel üretim modu açıldı.", gif: "GIF Mağazası açıldı; hazır bir GIF seç.", video: "Video üretim modu açıldı.", solve: "Soru çözme modu açıldı; bir şık seç ve nedenini birlikte inceleyelim." };
    toast.success(labels[nextMode]);
  };

  const handleQuickAction = (prompt: string) => {
    setMode("text");
    setDraft(prompt);
    window.setTimeout(() => document.getElementById("coach-composer")?.focus(), 20);
  };

  const visibleGifs = gifCatalog.filter((gif) => `${gif.title} ${gif.label} ${gif.tags}`.toLocaleLowerCase("tr-TR").includes(gifSearch.toLocaleLowerCase("tr-TR")));

  return (
    <div className="app-shell" style={{ "--accent-primary": palettes[paletteName][0], "--accent-secondary": palettes[paletteName][1] } as CSSProperties}>
      <aside className={`sidebar ${isSidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand-row">
          <img className="neh-logo" src={publicAsset("ogrenci-hayati-ana-logo.png")} alt="Öğrenci Hayatı LGS — by NEH" />
          <button className="mobile-close" onClick={() => setIsSidebarOpen(false)} aria-label="Menüyü kapat"><X size={18} /></button>
        </div>
        <div className="brand-subtitle">8. SINIF • LGS ÇALIŞMA ALANI <span>NEH</span></div>
        <div className={`status-pill ${aiState.status === "ready" ? "ai-ready" : "ai-offline"}`} aria-live="polite"><span className="status-dot" /> {aiState.status === "ready" ? "YAPAY ÖĞRETMEN 0.5 · HAZIR" : aiState.status === "downloading" ? "YAPAY ÖĞRETMEN 0.5 · İNDİRİLİYOR" : aiState.status === "preparing" ? "YAPAY ÖĞRETMEN 0.5 · HAZIRLANIYOR" : localAiSupported() ? "YAPAY ÖĞRETMEN 0.5 · İSTEĞE BAĞLI" : "YAPAY ÖĞRETMEN 0.5 · WEBGPU GEREKLİ"}</div>
        {(aiState.status === "downloading" || aiState.status === "preparing") && <div className="model-progress" aria-live="polite"><div className="model-progress-copy"><strong>{aiState.status === "downloading" ? "Model indiriliyor" : "İndirme tamamlandı · model hazırlanıyor"}</strong>{downloadedModelProgress !== undefined && <span>%{downloadedModelProgress}</span>}</div>{downloadedModelProgress !== undefined && <div className="model-progress-track"><span style={{ width: `${downloadedModelProgress}%` }} /></div>}<small>{aiState.status === "downloading" ? `${formatBytes(aiState.downloadedBytes)} / ${formatBytes(aiState.totalBytes)}${formatSpeed(aiState.speedBytesPerSecond) ? ` · ${formatSpeed(aiState.speedBytesPerSecond)}` : " · hız ölçülüyor"}${aiState.etaSeconds ? ` · yaklaşık ${formatEta(aiState.etaSeconds)} kaldı` : ""} · kesilirse sonraki denemede sürer` : "Cihaz ve tarayıcı model belleğini hazırlıyor; bu aşama indirme yüzdesi değildir."}</small></div>}
        <button className={`offline-toggle ${offlineMode ? "is-offline" : ""}`} type="button" aria-pressed={offlineMode} onClick={() => { const next = !offlineMode; setOfflineMode(next); localStorage.setItem("neh-offline-mode", String(next)); toast.success(next ? "Çevrimdışı çalışma açık; sorular yerel havuzdan seçilecek." : "Çevrimdışı çalışma kapalı."); }}>{offlineMode ? "ÇEVRİMDIŞI MOD AÇIK" : "ÇEVRİMDIŞI MOD KAPALI"}</button>

        <nav className="main-nav" aria-label="Ana menü">
          <div className="nav-caption">ÇALIŞMA ALANI</div>
          {[
            { label: "Koç ekranı", icon: LayoutDashboard },
            { label: "Hedefim", icon: Target },
            { label: "Deneme analizleri", icon: BarChart3 },
            { label: "Çalışma araçları", icon: Clock3 },
            { label: "Mega Akademi", icon: Sparkles },
            { label: "Soru alanı", icon: ListChecks },
          ].map(({ label, icon: Icon }) => (
            <button key={label} className={`nav-item ${activeNav === label ? "active" : ""}`} onClick={() => { if (label === "Hedefim" || label === "Deneme analizleri") setStudentPanel(label); if (label === "Mega Akademi") setShowMega(true); if (label === "Soru alanı") document.getElementById("question-area")?.scrollIntoView({ behavior: "smooth", block: "start" }); setActiveNav(label); setIsSidebarOpen(false); }}>
              <Icon size={17} /><span>{label}</span>{activeNav === label && <ChevronRight size={14} className="nav-arrow" />}
            </button>
          ))}
          <div className="nav-caption nav-caption-spaced">EK ÇALIŞMA ARAÇLARI</div>
          {[
            { label: "Hata araştırma", icon: Bug },
            { label: "Sınava son 20 gün", icon: Check },
          ].map(({ label, icon: Icon }) => (
            <button key={label} className={`nav-item ${activeNav === label ? "active" : ""}`} onClick={() => { if (label === "Hata araştırma") setShowErrorResearch(true); if (label === "Sınava son 20 gün") setShowFinal20(true); setActiveNav(label); setIsSidebarOpen(false); }}>
              <Icon size={17} /><span>{label}</span>{activeNav === label && <ChevronRight size={14} className="nav-arrow" />}
            </button>
          ))}
          {isWebDistribution() && <button className={`nav-item ${activeNav === "Puan & topluluk" ? "active" : ""}`} onClick={() => { document.getElementById("community-promo")?.scrollIntoView({ behavior: "smooth", block: "start" }); setActiveNav("Puan & topluluk"); setIsSidebarOpen(false); }}>
            <Trophy size={17} /><span>Puan & topluluk</span>{activeNav === "Puan & topluluk" && <ChevronRight size={14} className="nav-arrow" />}
          </button>}
        </nav>

        <div className="sidebar-bottom">
          <div className="streak-card">
            <div className="streak-icon"><Flame size={18} /></div>
            <div><span className="metric-label">ÇALIŞMA SERİSİ</span><strong>8 gün</strong></div>
            <span className="streak-up">+2</span>
          </div>
          <div className="profile-row"><Avatar small /><div className="profile-copy"><strong>{profileFullName || "Öğrenci"}</strong><span>8. sınıf • LGS 2027</span><select className="palette-select" aria-label="Tema paleti" value={paletteName} onChange={(event) => setPaletteName(event.target.value as keyof typeof palettes)}>{Object.keys(palettes).map((name) => <option key={name}>{name}</option>)}</select></div><MoreHorizontal size={17} /></div>
        </div>
      </aside>

      {isSidebarOpen && <button className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)} aria-label="Menüyü kapat" />}

      <main className="main-content">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setIsSidebarOpen(true)} aria-label="Menüyü aç"><Menu size={20} /></button>
          <div className="crumbs"><span>KOÇ EKRANI</span><ChevronRight size={14} /><strong>BUGÜN</strong></div>
          <div className="topbar-actions"><span className="exam-countdown">LGS’YE <b>{countdown}</b></span><span className="today-date">{getTodayLabel()}</span><button className="icon-button" aria-label="Çalışma yardımı" title="Çalışma yardımı" onClick={() => setShowPageAI((value) => !value)}><Sparkles size={17} /></button><button className="icon-button" aria-label="Bildirimler" onClick={() => toast.info("Bugün 2 yeni çalışma önerin var.")}><Bell size={17} /><i className="notification-dot" /></button><button className="icon-button auth-logout" onClick={() => { void logout().catch(() => toast.error("Oturum kapatılamadı.")); }} aria-label="Oturumu kapat" title={user?.email ?? "Oturumu kapat"}><LogOut size={16} /></button><Avatar /></div>
        </header>

        <section className="content-wrap">
          <div className="intro-row">
            <div><div className="section-kicker"><span /> GÜNÜN KOKPİTİ</div><h1>{profileName ? `${profileName},` : "Bugün"} <em>ne çalışıyoruz?</em></h1><p>Küçük bir adım, sınav günü büyük fark. Rotanı birlikte kuralım.</p></div>
            <button className="focus-button" onClick={() => handleQuickAction("Bugün için 45 dakikalık odaklı bir çalışma planı çıkar.")}><Zap size={16} /> ODAK MODU <ArrowUpRight size={15} /></button>
          </div>

          <div className="stats-row">
            <div className="stat-card stat-red"><div className="stat-icon"><Target size={17} /></div><div><span className="metric-label">BUGÜNÜN HEDEFİ</span><strong>{questionsSolved} <small>/ {dailyGoal} soru</small></strong><div className="stat-progress"><span style={{ width: `${dailyProgress}%` }} /></div></div><b>%{dailyProgress}</b></div>
            <div className="stat-card stat-blue"><div className="stat-icon"><Clock3 size={17} /></div><div><span className="metric-label">ODAK SÜRESİ</span><strong>48 <small>/ 60 dakika</small></strong><div className="stat-progress"><span style={{ width: "80%" }} /></div></div><b>%80</b></div>
            <div className="stat-card stat-green"><div className="stat-icon"><Check size={17} /></div><div><span className="metric-label">TAMAMLANAN GÖREV</span><strong>4 <small>/ 5 görev</small></strong><div className="stat-progress"><span style={{ width: "80%" }} /></div></div><b>%80</b></div>
          </div>

          <div className="workspace-grid">
            <section className={`chat-panel ${isChatFullscreen ? "chat-panel-fullscreen" : ""}`}>
              <div className="panel-head"><div className="panel-title"><div className="coach-avatar"><Sparkles size={17} /></div><div><div className="eyebrow">YAPAY ÖĞRETMEN 0.5</div><h2>LGS çalışma öğretmenin <span className="live-pulse" /></h2></div></div><div className="panel-head-actions"><button className="more-button" type="button" onClick={() => setIsChatFullscreen((value) => !value)} aria-label={isChatFullscreen ? "Sohbeti küçült" : "Sohbeti tam ekran aç"} title={isChatFullscreen ? "Tam ekrandan çık" : "Tam ekran sohbet"}>{isChatFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}</button><button className="more-button" type="button" aria-label="Sohbet seçenekleri"><MoreHorizontal size={19} /></button></div></div>
              <div className="chat-feed" ref={chatFeedRef}>
                <div className="day-divider"><span>BUGÜN, {getTodayLabel()}</span></div>
                {messages.map((message) => (
                  <div key={message.id} className={`message-row ${message.role === "student" ? "student-row" : ""}`}>
                    {message.role === "coach" ? <div className="coach-mini"><Sparkles size={14} /></div> : <Avatar small />}
                  <div className="message-stack"><div className={`message-bubble ${message.role === "student" ? "student-bubble" : "coach-bubble"}`}>{message.role === "coach" ? <div className="coach-message-text">{message.text}</div> : <p>{message.text}</p>}{message.asset && <StudyCard kind={message.asset} imageUrl={message.imageUrl} gifId={message.gifId} videoUrl={message.videoUrl} />}{message.audioUrl && <audio className="coach-audio" controls preload="metadata" src={message.audioUrl} aria-label="LGSKoç gerçek sesli yanıtı" />}</div><div className="message-meta"><span>{message.time}</span>{message.role === "coach" && <button onClick={() => speak(message.text, message.id)} className={isPlaying === message.id ? "is-speaking" : ""} aria-label="Yanıtı sesli oku"><Volume2 size={13} /> {isPlaying === message.id ? "Dinleniyor" : "Dinle"}</button>}</div></div>
                  </div>
                ))}
                {isSending && !streamingMessageId && <div className="message-row"><div className="coach-mini"><Sparkles size={14} /></div><div className="typing-bubble"><span /><span /><span /></div></div>}
                <div ref={endRef} />
              </div>
              <div className="composer-zone">
                <div className="mode-tabs" role="tablist" aria-label="Koç modu">
                  {modes.map(({ id, label, icon: Icon }) => <button key={id} className={`mode-tab ${mode === id ? `mode-${id} active` : ""}`} onClick={() => selectMode(id)} role="tab" aria-selected={mode === id}><Icon size={14} />{label}</button>)}
                </div>
                {mode === "solve" && <div className="solve-box">
                  <div className="solve-head"><div><span className="eyebrow">8. SINIF / ETKİLEŞİMLİ SORU ÇÖZ</span><strong>{currentQuestion ? `${currentQuestion.subject} · ${currentQuestion.topic} · ${currentQuestion.id.startsWith("local-") ? "AI sorusu" : "hazır soru"}` : "AI sorusu veya offline soru bankası"}</strong></div><span className="certainty-note">Cevap anahtarı</span></div>
                  <div className="offline-question-tools"><button type="button" className="offline-pack-button" onClick={() => { try { const count = saveOfflineQuestionPack(); setOfflineQuestionPack(true); toast.success(`${count} soru bu cihazda çevrimdışı kullanıma kaydedildi.`); } catch { toast.error("Soru paketi kaydedilemedi; cihaz depolama alanını kontrol et."); } }}><Download size={14} />{offlineQuestionPack ? `${OFFLINE_PACK_SIZE} soru çevrimdışı hazır` : `${OFFLINE_PACK_SIZE} soruyu çevrimdışı indir`}</button><span>{offlineMode ? "Sorular cihazındaki yerel havuzdan seçiliyor." : "Bağlantı veya AI yoksa hazır sorular otomatik kullanılır."}</span><button type="button" className="offline-mode-link" aria-pressed={offlineMode} onClick={() => { const next = !offlineMode; setOfflineMode(next); localStorage.setItem("neh-offline-mode", String(next)); }}>{offlineMode ? "AI moduna dön" : "Offline soru çöz"}</button></div>
                  <div className="question-filters" aria-label="Soru filtreleri">
                    <label>Ders<select value={subjectFilter} onChange={(event) => { const value = event.target.value; setSubjectFilter(value); setTopicFilter("Tümü"); void pickQuestion(value, "Tümü", difficultyFilter); }}><option>Tümü</option><option>Matematik</option><option>Türkçe</option><option>Fen Bilimleri</option><option>İnkılap Tarihi</option><option>Din Kültürü</option><option>İngilizce</option></select></label>
                    <label>Ünite<select value={availableTopics.includes(topicFilter) ? topicFilter : "Tümü"} onChange={(event) => { const value = event.target.value; setTopicFilter(value); void pickQuestion(subjectFilter, value, difficultyFilter); }}><option>Tümü</option>{availableTopics.map((topic) => <option key={topic}>{topic}</option>)}</select></label>
                    <label>Zorluk<select value={difficultyFilter} onChange={(event) => { const value = event.target.value; setDifficultyFilter(value); void pickQuestion(subjectFilter, topicFilter, value); }}><option>Tümü</option><option>Kolay</option><option>Orta</option><option>Zor</option></select></label>
                    <button type="button" className="new-question-button" disabled={isQuestionLoading} onClick={() => { void pickQuestion(); }}>{isQuestionLoading ? "Soru hazırlanıyor…" : "Yeni soru"}</button>
                  </div>
                  <div className="solve-question">{isQuestionLoading ? aiState.status === "downloading" ? `${localModelName} indiriliyor: ${formatBytes(aiState.downloadedBytes)}${aiState.totalBytes ? ` / ${formatBytes(aiState.totalBytes)}` : ""}.` : "Cihazda soru hazırlanıyor…" : currentQuestion ? studentQuestionText(draft.trim() || currentQuestion.question) : `Yeni soru seç. Hazır soru havuzu internet olmadan da çalışır; ${localModelDownloadHint}.`}</div>
                  {currentQuestion && <div className="solve-options" role="radiogroup" aria-label="Cevap seçenekleri">
                    {currentQuestion.options.map((option) => <button key={option.id} className={`solve-option ${selectedChoice === option.id ? "selected" : ""}`} onClick={() => setSelectedChoice(option.id)} role="radio" aria-checked={selectedChoice === option.id}><span className="option-letter">{option.id}</span><span>{studentQuestionText(option.text)}</span>{selectedChoice === option.id && <Check size={15} />}</button>)}
                  </div>}
                  <p className="solve-hint">Koç; cevabın doğru/yanlış olmasının yanında çözüm mantığını, eksik adımı ve ne kadar emin olunabileceğini açıklayacak.</p>
                </div>}
                {mode === "gif" && <div className="gif-store"><div className="gif-store-head"><div><span className="eyebrow">GIF MAĞAZASI</span><strong>Mesaj GIF'i ara ve seç</strong></div><span className="gif-store-note">WhatsApp / SMS tarzı • hazır GIF</span></div><div className="gif-search-wrap"><Search size={14} /><input value={gifSearch} onChange={(event) => setGifSearch(event.target.value)} placeholder="GIF ara: kahkaha, alkış, tebrik…" aria-label="GIF ara" /></div><div className="gif-store-grid">{visibleGifs.map((gif) => <button key={gif.id} className={`gif-store-card gif-${gif.tone} ${selectedGif === gif.id ? "selected" : ""}`} onClick={() => setSelectedGif(gif.id)}><img className="gif-thumb" src={gif.src} alt="" /><span><b>{gif.title}</b><small>{gif.label}</small></span>{selectedGif === gif.id && <Check size={14} />}</button>)}{visibleGifs.length === 0 && <div className="gif-empty">Bu aramada GIF bulunamadı. “alkış” veya “kahkaha” dene.</div>}</div></div>}
                {mode === "video" && <div className="video-mode-note"><Video size={17} /><div><strong>AI ders anlatım alanı</strong><span>GIF göndermez. 8. sınıf konusu için MP4 video ve ayrı MP3 anlatım sesi üretir.</span></div></div>}
                <div className="composer-row"><div className={`composer-input-wrap ${isRecording ? "recording" : ""}`}><textarea id="coach-composer" value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); sendMessage(); } }} placeholder={mode === "image" ? "Nasıl bir çalışma görseli hazırlayalım?" : mode === "gif" ? "Seçtiğin GIF için kısa bir not (isteğe bağlı)…" : mode === "video" ? "Hangi konuyu videoya dönüştürelim?" : mode === "solve" ? "İstersen soruyu buraya yazıp örnek soruyu değiştirebilirsin…" : mode === "voice" ? "Sorunu yaz veya mikrofonla anlat…" : "Koçuna bir soru sor…"} rows={1} /><button className={`mic-button ${isRecording ? "recording-button" : ""}`} onClick={toggleRecording} aria-label={isRecording ? "Kaydı durdur" : "Sesli soru sor"}>{isRecording ? <Pause size={17} /> : <Mic size={17} />}</button></div><button className="send-button" onClick={() => sendMessage()} disabled={((!draft.trim() && mode !== "gif" && !(mode === "solve" && selectedChoice)) || isSending)} aria-label={mode === "gif" ? "Seçili GIF'i gönder" : mode === "solve" ? "Seçtiğim cevabı değerlendir" : "Mesajı gönder"}><Send size={18} /></button></div>
                <div className="composer-hint"><span><Sparkles size={12} /> Koç modu: <b>{modes.find((item) => item.id === mode)?.label}</b></span><span>Enter ile gönder <i>↵</i></span></div>
              </div>
            </section>

            <aside className="right-rail">
              <div className="rail-head"><div><div className="section-kicker"><span /> BUGÜNÜN ROTASI</div><h2>Şimdi sırada</h2></div><button className="more-button" aria-label="Rota seçenekleri"><MoreHorizontal size={19} /></button></div>
              <div className="route-card route-highlight"><div className="route-number">01</div><div className="route-content"><span className="route-tag tag-red">ŞİMDİ</span><h3>Üslü ifadeler</h3><p>Kuralı kavra, 5 soru çöz.</p><div className="route-meta"><span><Clock3 size={13} /> 15 dk</span><span><Target size={13} /> 5 soru</span></div></div><button className="route-play" onClick={() => handleQuickAction("Üslü ifadeler için 5 soruluk mini bir tur başlat.")} aria-label="Görevi başlat"><Play size={15} fill="currentColor" /></button></div>
              <div className="route-card"><div className="route-number muted-number">02</div><div className="route-content"><span className="route-tag tag-blue">SONRA</span><h3>Fen / Basınç</h3><p>Kısa konu tekrarı</p><div className="route-meta"><span><Clock3 size={13} /> 12 dk</span></div></div><button className="route-check" onClick={() => toast.success("Bu görev sırana eklendi.")} aria-label="Görevi sıraya ekle"><Plus size={16} /></button></div>
              <div className="route-card completed-card"><div className="route-number muted-number">03</div><div className="route-content"><span className="route-tag tag-green">TAMAMLANDI</span><h3>Türkçe / Paragraf</h3><p>10 soruluk hız turu</p></div><div className="complete-icon"><Check size={15} /></div></div>

              <div className="balance-card"><div className="rail-head small-head"><div><div className="section-kicker"><span /> DERS DENGESİ</div><h2>Bu haftanın sinyali</h2></div><button className="text-button" onClick={() => setActiveNav("Deneme analizleri")}>detay <ArrowUpRight size={13} /></button></div><div className="balance-item"><div><span>Matematik</span><b>72%</b></div><div className="balance-bar"><span className="bar-red" style={{ width: "72%" }} /></div></div><div className="balance-item"><div><span>Fen Bilimleri</span><b>58%</b></div><div className="balance-bar"><span className="bar-blue" style={{ width: "58%" }} /></div></div><div className="balance-item"><div><span>Türkçe</span><b>84%</b></div><div className="balance-bar"><span className="bar-green" style={{ width: "84%" }} /></div></div><div className="balance-item"><div><span>İnkılap</span><b>46%</b></div><div className="balance-bar"><span className="bar-yellow" style={{ width: "46%" }} /></div></div></div>

              <div className="mini-mission"><div className="mission-icon"><Sparkles size={17} /></div><div><span className="eyebrow">KOÇTAN NOT</span><p>Bugün zorlandığın konuyu erteleme. <b>10 dakikalık başlangıç</b> bile ritmi geri getirir.</p></div></div>
            </aside>
          </div>

          <section className="academy-launch-card" aria-labelledby="academy-launch-title">
            <div className="academy-launch-icon"><BookOpen size={20} /></div>
            <div className="academy-launch-copy"><span className="eyebrow">MEGA AKADEMİ / DERS AKIŞI</span><h2 id="academy-launch-title">Konuyu öğren, örneği incele, mini testle pekiştir.</h2><p>Ders ve ünite seç; konu özeti ile başla, çözülmüş örneği gör ve hazır olduğunda mini testi kendin kontrol et.</p><div className="academy-steps"><span>01 · Konu özeti</span><span>02 · Örnek çözüm</span><span>03 · Mini test</span></div></div>
            <button type="button" className="academy-open-button" onClick={() => { setShowMega(true); setActiveNav("Mega Akademi"); }}><Sparkles size={15} /> Akademiyi aç <ArrowUpRight size={15} /></button>
          </section>
          <Suspense fallback={<div className="question-area-loading" role="status">Soru alanı açılıyor…</div>}><QuestionArea offlineMode={offlineMode} onQuestionAnswered={recordQuestionAnswer} /></Suspense>

              <div className="quick-section"><div className="quick-section-head"><div><div className="section-kicker"><span /> HIZLI GÖREVLER</div><h2>Bir sonraki adımı seç</h2></div><span className="quick-caption">tek tıkla hazır komut</span></div><div className="quick-grid">{quickActions.map(({ label, prompt, icon: Icon }) => <button key={label} className="quick-card" onClick={() => handleQuickAction(prompt)}><div className="quick-icon"><Icon size={17} /></div><span>{label}</span><ArrowUpRight size={15} /></button>)}</div></div>
        </section>
        {isWebDistribution() && <section className="platform-promo" aria-labelledby="platform-promo-title">
          <div className="platform-promo-copy">
            <span className="platform-download-kicker">WEB SÜRÜMÜ / PAKETLİ UYGULAMA SEÇENEKLERİ</span>
            <h2 id="platform-promo-title">Daha kapsamlı deneyim için APK veya EXE’yi deneyin.</h2>
            <p>Bu web sürümü hafif ve kolay erişilebilir temel çalışma alanıdır; paketli Android ve Windows sürümleri yerel AI modeli ile çevrimdışı içerikleri uygulamaya dahil eder. Webde bazı özellikler bağlantı ve tarayıcı desteğine bağlı olarak daha sınırlı çalışabilir.</p>
          </div>
          <div className="platform-promo-actions">
            <a href="https://github.com/dalinileyikanirim12345-dot/dalinileyikanirim12345-dot.github.io/releases/latest" target="_blank" rel="noopener noreferrer">Android APK ve indirme seçenekleri <ArrowUpRight size={15} /></a>
            <a href="https://github.com/dalinileyikanirim12345-dot/dalinileyikanirim12345-dot.github.io/releases/latest" target="_blank" rel="noopener noreferrer">Windows EXE sürümleri <ArrowUpRight size={15} /></a>
            <a href="https://github.com/dalinileyikanirim12345-dot/dalinileyikanirim12345-dot.github.io/releases/latest" target="_blank" rel="noopener noreferrer">Tam ZIP ve parçaları hakkında bilgi <ArrowUpRight size={15} /></a>
            <a className="platform-promo-release" href="https://github.com/dalinileyikanirim12345-dot/dalinileyikanirim12345-dot.github.io/releases/latest" target="_blank" rel="noopener noreferrer">GitHub sürümleri ve ayrıntılı notlar <ArrowUpRight size={15} /></a>
          </div>
        </section>}
        {isWebDistribution() && <Suspense fallback={null}><CommunityPromotion /></Suspense>}
        <footer className="footer-note"><span>öğrenci hayatı, yanında. <span className="neon-green">Birlikte daha net.</span></span><span>NEH <span className="footer-separator">/</span> 8. sınıf LGS çalışma alanı</span></footer>
      </main>
      <Suspense fallback={<div className="lazy-panel-loading" role="status">Bölüm açılıyor…</div>}>
        {activeNav === "Çalışma araçları" && <StudyTools onClose={() => setActiveNav("Koç ekranı")} />}
        {studentPanel && <StudentPanels page={studentPanel} onClose={() => { setStudentPanel(null); setActiveNav("Koç ekranı"); }} />}
        {showMega && <MegaLearningHub onClose={() => { setShowMega(false); setActiveNav("Koç ekranı"); }} />}
        {showErrorResearch && <ErrorResearchPanel onClose={() => { setShowErrorResearch(false); setActiveNav("Koç ekranı"); }} />}
        {showFinal20 && <Final20Panel onClose={() => { setShowFinal20(false); setActiveNav("Koç ekranı"); }} onPrompt={(prompt) => { setShowFinal20(false); setActiveNav("Koç ekranı"); handleQuickAction(prompt); }} />}
        {showPageAI && <PageAI page={activeNav} onClose={() => setShowPageAI(false)} />}
      </Suspense>
      {showOnboarding && <div className="onboarding-overlay" role="dialog" aria-modal="true" aria-labelledby="onboarding-title"><form className="onboarding-card" onSubmit={(event) => { event.preventDefault(); const form = new FormData(event.currentTarget); const name = String(form.get("name") || "").trim(); if (!name) return; localStorage.setItem("oh-profile-name", name); localStorage.setItem("oh-profile-grade", String(form.get("grade") || "8. sınıf")); localStorage.setItem("oh-profile-goal", String(form.get("goal") || "LGS")); setProfileName(name); setShowOnboarding(false); toast.success(`Hoş geldin ${name}! Koçun artık sana isminle seslenecek.`); }}><div className="onboarding-kicker">ÖĞRENCİ HAYATI / NEH</div><h2 id="onboarding-title">Koçunu sana göre hazırlayalım</h2><p>Koçun sana hangi adla seslensin?</p><label>Adın<input name="name" autoFocus defaultValue={profileName} placeholder="Örn. Eren" maxLength={40} required /></label><label>Sınıfın<select name="grade" defaultValue="8. sınıf"><option>8. sınıf</option></select></label><label>Hedefin<select name="goal" defaultValue="LGS"><option>LGS</option><option>Netlerini artırmak</option><option>Düzenli çalışmak</option></select></label><button className="onboarding-submit" type="submit">Koçumu başlat</button><small>Bilgilerin bu cihazda saklanır; istediğinde tarayıcı verilerini sıfırlayabilirsin.</small></form></div>}
    </div>
  );
}

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}
