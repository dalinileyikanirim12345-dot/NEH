import {
  ArrowUpRight,
  BarChart3,
  Bell,
  Bug,
  BookOpen,
  BrainCircuit,
  Check,
  ChevronRight,
  Clock3,
  Flame,
  Image as ImageIcon,
  LayoutDashboard,
  ListChecks,
  Menu,
  Mic,
  MoreHorizontal,
  Pause,
  Play,
  Plus,
  Search,
  Send,
  Sparkles,
  Target,
  Video,
  Volume2,
  X,
  Zap,
} from "lucide-react";
import { Streamdown } from "streamdown";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { toast } from "sonner";
import { questionBank, type Question } from "../data/questionBank";
import { containsOffensiveLanguage, moderationWarning } from "../lib/contentFilter";
import StudyTools from "../components/StudyTools";
import MegaLearningHub from "../components/MegaLearningHub";
import PageAI from "../components/PageAI";
import ErrorResearchPanel from "../components/ErrorResearchPanel";
import Final20Panel from "../components/Final20Panel";
import CommunityPromotion from "../components/CommunityPromotion";
import { useAuth } from "../contexts/AuthContext";
import { addLeaderboardPoints, pointsForDifficulty } from "../lib/leaderboard";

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
  { id: "solve", label: "Soru çöz", icon: ListChecks },
];

const curriculumTopics: Record<string, string[]> = {
  Matematik: ["Üslü ifadeler", "Kareköklü ifadeler", "Çarpanlar ve katlar", "Doğrusal denklemler", "Olasılık", "Geometrik cisimler"],
  Türkçe: ["Cümlede anlam", "Fiilimsiler", "Sözel mantık", "Paragraf", "Yazım ve noktalama", "Cümlenin ögeleri"],
  "Fen Bilimleri": ["Basınç", "DNA ve genetik kod", "Mevsimler ve iklim", "Madde ve endüstri", "Enerji dönüşümleri", "Elektrik yükleri", "Basit makineler"],
  "İnkılap Tarihi": ["Millî Mücadele", "Atatürk ilkeleri", "Türk dış politikası", "Demokratikleşme", "Ekonomi ve bağımsızlık", "Kültür ve çağdaşlaşma"],
  İngilizce: ["Teen Life", "Natural Forces", "Cooking", "Friendship", "Adventures"],
  "Din Kültürü": ["Zekât ve sadaka", "Kader inancı", "Hz. Muhammed'in örnekliği", "Kur'an-ı Kerim", "Din ve hayat"],
};

const gifCatalog = [
  { id: "laugh", title: "Kahkaha", label: "HAHA TAM BENLİK", tone: "yellow", tags: "kahkaha gülmek komik", src: "/gifs/laughing-cat.gif" },
  { id: "clap", title: "Alkışlayan kedi", label: "İŞTE BU", tone: "blue", tags: "alkış aferin bravo kedi", src: "/gifs/clapping-cat.gif" },
  { id: "win", title: "Tebrikler", label: "BİR SORU DAHA", tone: "green", tags: "tebrik başarı kutlama", src: "/gifs/congratulations.gif" },
  { id: "break", title: "Mola", label: "NEFES AL", tone: "blue", tags: "mola dinlen nefes", src: "/gifs/thinking.gif" },
  { id: "thinking", title: "Düşünüyorum", label: "BİR SANİYE", tone: "red", tags: "düşünmek bekle hmm", src: "/gifs/thinking.gif" },
  { id: "fire", title: "Alev", label: "ÇOK İYİ GİDİYOR", tone: "red", tags: "alev harika gaz motivasyon", src: "/gifs/congratulations.gif" },
  { id: "hello", title: "Selam", label: "SELAMM", tone: "green", tags: "selam merhaba hello", src: "/gifs/laughing-cat.gif" },
  { id: "streak", title: "Seri", label: "8 GÜN TAMAM", tone: "yellow", tags: "seri devam et gün", src: "/gifs/congratulations.gif" },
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
    text: "Selam Nadi! 👋 Bugünkü enerjin nasıl? İstersen önce 5 dakikalık bir ısınma sorusuyla başlayalım, istersen zorlandığın konuyu birlikte açalım.",
    time: "09:41",
  },
  {
    id: "focus",
    role: "student",
    text: "Üslü ifadelerde takılıyorum. Kısa bir tekrar yapabilir miyiz?",
    time: "09:42",
  },
  {
    id: "coach-focus",
    role: "coach",
    text: "Tabii! 🧠 Önce ana fikri cebimize koyalım: aynı tabanlı ifadelerde çarpma yaparken üsler toplanır. Şimdi mini bir örnekle pekiştirelim. Hazırsan ilk soruyu gönderiyorum.",
    time: "09:42",
    asset: "image",
  },
];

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

function childFriendlyReply(value: string) {
  const superscript: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "+": "⁺", "-": "⁻" };
  return value
    .replace(/\$([^$]+)\$/g, "$1")
    .replace(/\\times|\\cdot/g, " × ")
    .replace(/\\div/g, " ÷ ")
    .replace(/\\leq/g, " ≤ ")
    .replace(/\\geq/g, " ≥ ")
    .replace(/\\sqrt\{([^}]+)\}/g, "√$1")
    .replace(/([A-Za-zÇĞİÖŞÜçğıöşü0-9]+)\^([0-9+-]+)/g, (_, base: string, power: string) => `${base}${[...power].map((character) => superscript[character] ?? character).join("")}`)
    .replace(/\\/g, "")
    .replace(/```[\s\S]*?```/g, "")
    .replace(/[#*_`]/g, "")
    .replace(/\s+/g, " ")
    .replace(/\s+([,.!?;:])/g, "$1")
    .trim()
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean)
    .join(" ");
}

function getTime() {
  return new Intl.DateTimeFormat("tr-TR", { hour: "2-digit", minute: "2-digit" }).format(new Date());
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
    return <div className="video-card"><video className="generated-video" controls playsInline preload="metadata" src={videoUrl ?? "/videos/uslu-ifadeler-ders.mp4"} aria-label="LGSKoç tarafından üretilen AI ders anlatım videosu" /><div><span className="eyebrow">AI DERS ANLATIMI</span><strong>Gerçek MP4 video hazır</strong><p>8. sınıf Üslü İfadeler konusu; GIF değil, AI anlatımlı ders videosu.</p></div></div>;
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
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [draft, setDraft] = useState("");
  const [mode, setMode] = useState<Mode>("text");
  const [activeNav, setActiveNav] = useState("Koç ekranı");
  const [isSending, setIsSending] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedGif, setSelectedGif] = useState(gifCatalog[0].id);
  const [gifSearch, setGifSearch] = useState("");
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<Question>(questionBank[0]);
  const [questionCount, setQuestionCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const recentQuestionIds = useRef<string[]>([]);
  const [subjectFilter, setSubjectFilter] = useState("Tümü");
  const [topicFilter, setTopicFilter] = useState("Tümü");
  const [difficultyFilter, setDifficultyFilter] = useState("Tümü");
  const [paletteName, setPaletteName] = useState<keyof typeof palettes>(() => (localStorage.getItem("lgskoc-palette") as keyof typeof palettes) || "Derin Mavi");
  const [countdown, setCountdown] = useState("");
  const [profileName, setProfileName] = useState(() => localStorage.getItem("oh-profile-name") || "");
  const [showOnboarding, setShowOnboarding] = useState(() => !localStorage.getItem("oh-profile-name"));
  const [showMega, setShowMega] = useState(false);
  const [showPageAI, setShowPageAI] = useState(false);
  const [showErrorResearch, setShowErrorResearch] = useState(false);
  const [showFinal20, setShowFinal20] = useState(false);
  const recognitionRef = useRef<any>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const curriculumQuestions = questionBank.filter((question) => curriculumTopics[question.subject]?.includes(question.topic));
  const availableTopics = Array.from(new Set(curriculumQuestions.filter((question) => subjectFilter === "Tümü" || question.subject === subjectFilter).map((question) => question.topic))).sort((a, b) => a.localeCompare(b, "tr"));

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  useEffect(() => {
    localStorage.setItem("lgskoc-palette", paletteName);
    const root = document.documentElement;
    root.style.setProperty("--accent-primary", palettes[paletteName][0]);
    root.style.setProperty("--accent-secondary", palettes[paletteName][1]);
  }, [paletteName]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (mode === "solve" && ["a", "b", "c", "d"].includes(event.key.toLowerCase())) setSelectedChoice(event.key.toUpperCase());
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mode]);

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

  const pickQuestion = (subject = subjectFilter, topic = topicFilter, difficulty = difficultyFilter) => {
    const pool = curriculumQuestions.filter((question) => (subject === "Tümü" || question.subject === subject) && (topic === "Tümü" || question.topic === topic) && (difficulty === "Tümü" || question.difficulty === difficulty));
    const unseen = pool.filter((question) => question.id !== currentQuestion.id && !recentQuestionIds.current.includes(question.id));
    const source = unseen.length ? unseen : pool.filter((question) => question.id !== currentQuestion.id);
    const next = source[Math.floor(Math.random() * source.length)] ?? pool[0] ?? curriculumQuestions[0] ?? questionBank[0];
    recentQuestionIds.current = [...recentQuestionIds.current, next.id].slice(-20);
    setCurrentQuestion(next);
    setSelectedChoice(null);
  };

  const sendMessage = async (providedText?: string) => {
    if (mode === "gif" && !selectedGif) {
      toast.info("Önce GIF Mağazası'ndan bir kart seç.");
      return;
    }
    const quizDisplayText = mode === "solve"
      ? `${draft.trim() || currentQuestion.question}\n\nŞıklar:\n${currentQuestion.options.map((option) => `${option.id}) ${option.text}`).join("\n")}\n\nÖğrencinin seçimi: ${selectedChoice ?? "Henüz seçilmedi"}`
      : "";
    const quizText = mode === "solve"
      ? `${quizDisplayText}\n\nGizli cevap anahtarı: ${currentQuestion.answer}\nBeklenen çözüm mantığı: ${currentQuestion.explanation}\nBu çoktan seçmeli soruyu değerlendir: seçimin doğru mu, mantığı doğru mu, eksik/yanlış nokta var mı? Doğru cevabı ve kesinlik düzeyini açıkça yaz.`
      : "";
    const text = (providedText ?? (mode === "gif" ? `GIF gönder: ${gifCatalog.find((item) => item.id === selectedGif)?.title ?? "motivasyon"}` : mode === "solve" ? quizText : draft)).trim();
    if (!text || isSending) return;
    if (containsOffensiveLanguage(text)) {
      setDraft("");
      toast.warning(moderationWarning, { duration: 5000 });
      return;
    }
    const sentMode = mode;
    const studentMessage: Message = { id: crypto.randomUUID(), role: "student", text: mode === "solve" ? quizDisplayText : text, time: getTime() };
    setMessages((current) => [...current, studentMessage]);
    setDraft("");
    if (sentMode === "solve") {
      const isCorrect = selectedChoice === currentQuestion.answer;
      const reply = isCorrect
        ? `Doğru! ${currentQuestion.explanation} Yeni soruya geçebilirsin.`
        : `Bu kez olmadı. Doğru cevap ${currentQuestion.answer}. ${currentQuestion.explanation}`;
      const coachMessage: Message = { id: crypto.randomUUID(), role: "coach", text: childFriendlyReply(reply), time: getTime() };
      setMessages((current) => [...current, coachMessage]);
      setQuestionCount((count) => count + 1);
      if (isCorrect) {
        setCorrectCount((count) => count + 1);
        if (user) {
          const points = pointsForDifficulty(currentQuestion.difficulty);
          void addLeaderboardPoints(user, points).then(() => {
            toast.success(`Doğru cevap! Firebase puanına +${points} eklendi.`);
          }).catch(() => {
            toast.error("Doğru cevap kaydedilemedi. Firebase bağlantısını kontrol et.");
          });
        }
      }
      pickQuestion();
      return;
    }
    setIsSending(true);

    try {
      let reply = fallbackReply(text, sentMode);
      let imageUrl: string | undefined;
      if (sentMode === "image") {
        const imageResponse = await fetch("/api/coach/image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: text }),
        });
        if (imageResponse.ok) {
          const imageData = await imageResponse.json();
          imageUrl = imageData.url || undefined;
        }
      } else if (sentMode !== "gif" && sentMode !== "video") {
        const chatResponse = await fetch("/api/coach/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: text,
            history: messages.slice(-8).map(({ role, text: content }) => ({ role: role === "coach" ? "assistant" : "user", content })),
          }),
        });
        if (chatResponse.status === 422) {
          const moderation = await chatResponse.json().catch(() => ({ error: moderationWarning }));
          setMessages((current) => current.filter((message) => message.id !== studentMessage.id));
          toast.warning(moderation.error || moderationWarning, { duration: 5000 });
          return;
        }
        if (chatResponse.ok) {
          const data = await chatResponse.json();
          if (data.reply) reply = data.reply;
        }
      }
      const coachMessage: Message = {
        id: crypto.randomUUID(),
        role: "coach",
        text: imageUrl ? "İstediğin görsel çalışma kartı hazır! 🧩" : childFriendlyReply(reply),
        time: getTime(),
        asset: sentMode === "gif" ? "gif" : sentMode === "video" ? "video" : sentMode === "image" ? "image" : undefined,
        imageUrl,
        gifId: sentMode === "gif" ? selectedGif : undefined,
        videoUrl: sentMode === "video" ? "/videos/uslu-ifadeler-ders.mp4" : undefined,
        audioUrl: sentMode === "video" ? "/audio/uslu-ifadeler-ders.mp3" : sentMode === "voice" ? "/audio/lgskoc-demo.wav" : undefined,
      };
      setMessages((current) => [...current, coachMessage]);
      if (sentMode === "voice") window.setTimeout(() => speak(childFriendlyReply(reply), coachMessage.id), 180);
    } catch {
      const coachMessage: Message = { id: crypto.randomUUID(), role: "coach", text: childFriendlyReply(fallbackReply(text, sentMode)), time: getTime(), asset: sentMode === "gif" ? "gif" : sentMode === "video" ? "video" : sentMode === "image" ? "image" : undefined, gifId: sentMode === "gif" ? selectedGif : undefined, audioUrl: sentMode === "video" ? "/audio/uslu-ifadeler-ders.mp3" : sentMode === "voice" ? "/audio/lgskoc-demo.wav" : undefined, videoUrl: sentMode === "video" ? "/videos/uslu-ifadeler-ders.mp4" : undefined };
      setMessages((current) => [...current, coachMessage]);
      toast.info("Koç bağlantısı yenilenirken yerel çalışma modu kullanılıyor.");
    } finally {
      setIsSending(false);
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
    if (nextMode === "solve") pickQuestion();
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
          <img className="neh-logo" src="/ogrenci-hayati-ana-logo.png" alt="Öğrenci Hayatı LGS — by NEH" />
          <button className="mobile-close" onClick={() => setIsSidebarOpen(false)} aria-label="Menüyü kapat"><X size={18} /></button>
        </div>
        <div className="brand-subtitle">8. SINIF • LGS ÇALIŞMA ALANI <span>NEH</span></div>
        <div className="status-pill"><span className="status-dot" /> AI AKTİF <small>•</small> 7/24 HAZIR</div>

        <nav className="main-nav" aria-label="Ana menü">
          <div className="nav-caption">ÇALIŞMA ALANI</div>
            {[
              { label: "Koç ekranı", icon: LayoutDashboard },
              { label: "Hedefim", icon: Target },
              { label: "Deneme analizleri", icon: BarChart3 },
              { label: "Çalışma araçları", icon: Clock3 },
              { label: "Mega Akademi", icon: Sparkles },
              { label: "Hata araştırma", icon: Bug },
              { label: "20 kapanış özelliği", icon: Check },
            ].map(({ label, icon: Icon }) => (
            <button key={label} className={`nav-item ${activeNav === label ? "active" : ""}`} onClick={() => { if (label === "Mega Akademi") setShowMega(true); if (label === "Hata araştırma") setShowErrorResearch(true); if (label === "20 kapanış özelliği") setShowFinal20(true); setActiveNav(label); setIsSidebarOpen(false); }}>
              <Icon size={17} /><span>{label}</span>{activeNav === label && <ChevronRight size={14} className="nav-arrow" />}
            </button>
          ))}
          <div className="nav-caption nav-caption-spaced">SENİN KÜTÜPHANEN</div>
          <button className="nav-item" onClick={() => toast.info("Kaydettiğin kartlar çok yakında burada.")}><BookOpen size={17} /><span>Konu kartlarım</span><span className="nav-count">12</span></button>
          <button className="nav-item" onClick={() => toast.info("Çözdüğün sorular burada arşivlenecek.")}><BrainCircuit size={17} /><span>Soru arşivim</span></button>
        </nav>

        <div className="sidebar-bottom">
          <div className="streak-card">
            <div className="streak-icon"><Flame size={18} /></div>
            <div><span className="metric-label">ÇALIŞMA SERİSİ</span><strong>8 gün</strong></div>
            <span className="streak-up">+2</span>
          </div>
          <div className="profile-row"><Avatar small /><div className="profile-copy"><strong>{profileName || "Öğrenci"}</strong><span>8. sınıf • LGS 2027</span><select className="palette-select" aria-label="Tema paleti" value={paletteName} onChange={(event) => setPaletteName(event.target.value as keyof typeof palettes)}>{Object.keys(palettes).map((name) => <option key={name}>{name}</option>)}</select></div><MoreHorizontal size={17} /></div>
        </div>
      </aside>

      {isSidebarOpen && <button className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)} aria-label="Menüyü kapat" />}

      <main className="main-content">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setIsSidebarOpen(true)} aria-label="Menüyü aç"><Menu size={20} /></button>
          <div className="crumbs"><span>KOÇ EKRANI</span><ChevronRight size={14} /><strong>BUGÜN</strong></div>
          <div className="topbar-actions"><span className="exam-countdown">LGS’YE <b>{countdown}</b></span><span className="today-date">06 ARALIK 2026</span><button className="icon-button" aria-label="Sayfa AI yardımcısı" onClick={() => setShowPageAI((value) => !value)}><Sparkles size={17} /><i className="notification-dot" /></button><button className="icon-button" aria-label="Bildirimler" onClick={() => toast.info("Bugün 2 yeni çalışma önerin var.")}><Bell size={17} /><i className="notification-dot" /></button><Avatar /></div>
        </header>

        <section className="content-wrap">
          <div className="intro-row">
            <div><div className="section-kicker"><span /> GÜNÜN KOKPİTİ</div><h1>{profileName ? `${profileName},` : "Bugün"} <em>ne çalışıyoruz?</em></h1><p>Küçük bir adım, sınav günü büyük fark. Rotanı birlikte kuralım.</p></div>
            <button className="focus-button" onClick={() => handleQuickAction("Bugün için 45 dakikalık odaklı bir çalışma planı çıkar.")}><Zap size={16} /> ODAK MODU <ArrowUpRight size={15} /></button>
          </div>

          <div className="stats-row">
            <div className="stat-card stat-red"><div className="stat-icon"><Target size={17} /></div><div><span className="metric-label">BUGÜNÜN HEDEFİ</span><strong>62 <small>/ 100 soru</small></strong><div className="stat-progress"><span style={{ width: "62%" }} /></div></div><b>%62</b></div>
            <div className="stat-card stat-blue"><div className="stat-icon"><Clock3 size={17} /></div><div><span className="metric-label">ODAK SÜRESİ</span><strong>48 <small>/ 60 dakika</small></strong><div className="stat-progress"><span style={{ width: "80%" }} /></div></div><b>%80</b></div>
            <div className="stat-card stat-green"><div className="stat-icon"><Check size={17} /></div><div><span className="metric-label">TAMAMLANAN GÖREV</span><strong>4 <small>/ 5 görev</small></strong><div className="stat-progress"><span style={{ width: "80%" }} /></div></div><b>%80</b></div>
          </div>

          <div className="workspace-grid">
            <section className="chat-panel">
              <div className="panel-head"><div className="panel-title"><div className="coach-avatar"><Sparkles size={17} /></div><div><div className="eyebrow">LGSKOÇ / CANLI SOHBET</div><h2>Çalışma arkadaşın burada <span className="live-pulse" /></h2></div></div><button className="more-button" aria-label="Sohbet seçenekleri"><MoreHorizontal size={19} /></button></div>
              <div className="chat-feed">
                <div className="day-divider"><span>BUGÜN, 06 ARALIK</span></div>
                {messages.map((message) => (
                  <div key={message.id} className={`message-row ${message.role === "student" ? "student-row" : ""}`}>
                    {message.role === "coach" ? <div className="coach-mini"><Sparkles size={14} /></div> : <Avatar small />}
                    <div className="message-stack"><div className={`message-bubble ${message.role === "student" ? "student-bubble" : "coach-bubble"}`}>{message.role === "coach" ? <Streamdown>{message.text}</Streamdown> : <p>{message.text}</p>}{message.asset && <StudyCard kind={message.asset} imageUrl={message.imageUrl} gifId={message.gifId} videoUrl={message.videoUrl} />}{message.audioUrl && <audio className="coach-audio" controls preload="metadata" src={message.audioUrl} aria-label="LGSKoç gerçek sesli yanıtı" />}</div><div className="message-meta"><span>{message.time}</span>{message.role === "coach" && <button onClick={() => speak(message.text, message.id)} className={isPlaying === message.id ? "is-speaking" : ""} aria-label="Yanıtı sesli oku"><Volume2 size={13} /> {isPlaying === message.id ? "Dinleniyor" : "Dinle"}</button>}</div></div>
                  </div>
                ))}
                {isSending && <div className="message-row"><div className="coach-mini"><Sparkles size={14} /></div><div className="typing-bubble"><span /><span /><span /></div></div>}
                <div ref={endRef} />
              </div>
              <div className="composer-zone">
                <div className="mode-tabs" role="tablist" aria-label="Koç modu">
                  {modes.map(({ id, label, icon: Icon }) => <button key={id} className={`mode-tab ${mode === id ? `mode-${id} active` : ""}`} onClick={() => selectMode(id)} role="tab" aria-selected={mode === id}><Icon size={14} />{label}</button>)}
                </div>
                {mode === "solve" && <div className="solve-box">
                  <div className="solve-head"><div><span className="eyebrow">8. SINIF / MÜFREDAT FİLTRELİ SORU ÇÖZ</span><strong>{currentQuestion.subject} · {currentQuestion.topic} · {questionCount} çözüldü / {correctCount} doğru</strong></div><span className="certainty-note">A-D klavye kısayolu</span></div>
                  <div className="question-filters" aria-label="Soru filtreleri">
                    <label>Ders<select value={subjectFilter} onChange={(event) => { const value = event.target.value; setSubjectFilter(value); setTopicFilter("Tümü"); pickQuestion(value, "Tümü", difficultyFilter); }}><option>Tümü</option><option>Matematik</option><option>Türkçe</option><option>Fen Bilimleri</option><option>İnkılap Tarihi</option><option>Din Kültürü</option><option>İngilizce</option></select></label>
                    <label>Ünite<select value={availableTopics.includes(topicFilter) ? topicFilter : "Tümü"} onChange={(event) => { const value = event.target.value; setTopicFilter(value); pickQuestion(subjectFilter, value, difficultyFilter); }}><option>Tümü</option>{availableTopics.map((topic) => <option key={topic}>{topic}</option>)}</select></label>
                    <label>Zorluk<select value={difficultyFilter} onChange={(event) => { const value = event.target.value; setDifficultyFilter(value); pickQuestion(subjectFilter, topicFilter, value); }}><option>Tümü</option><option>Kolay</option><option>Orta</option><option>Zor</option></select></label>
                    <button type="button" className="new-question-button" onClick={() => pickQuestion()}>Yeni soru</button>
                  </div>
                  <div className="solve-question">{studentQuestionText(draft.trim() || currentQuestion.question)}</div>
                  <div className="solve-options" role="radiogroup" aria-label="Cevap seçenekleri">
                    {currentQuestion.options.map((option) => <button key={option.id} className={`solve-option ${selectedChoice === option.id ? "selected" : ""}`} onClick={() => setSelectedChoice(option.id)} role="radio" aria-checked={selectedChoice === option.id}><span className="option-letter">{option.id}</span><span>{studentQuestionText(option.text)}</span>{selectedChoice === option.id && <Check size={15} />}</button>)}
                  </div>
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

              <div className="quick-section"><div className="quick-section-head"><div><div className="section-kicker"><span /> HIZLI GÖREVLER</div><h2>Bir sonraki adımı seç</h2></div><span className="quick-caption">tek tıkla hazır komut</span></div><div className="quick-grid">{quickActions.map(({ label, prompt, icon: Icon }) => <button key={label} className="quick-card" onClick={() => handleQuickAction(prompt)}><div className="quick-icon"><Icon size={17} /></div><span>{label}</span><ArrowUpRight size={15} /></button>)}</div></div>
        </section>
        <CommunityPromotion />
        <footer className="footer-note"><span>öğrenci hayatı, yanında. <span className="neon-green">Birlikte daha net.</span></span><span>NEH <span className="footer-separator">/</span> 8. sınıf LGS çalışma alanı</span></footer>
      </main>
      {activeNav === "Çalışma araçları" && <StudyTools onClose={() => setActiveNav("Koç ekranı")} />}
      {showMega && <MegaLearningHub onClose={() => { setShowMega(false); setActiveNav("Koç ekranı"); }} />}
      {showErrorResearch && <ErrorResearchPanel onClose={() => { setShowErrorResearch(false); setActiveNav("Koç ekranı"); }} />}
      {showFinal20 && <Final20Panel onClose={() => { setShowFinal20(false); setActiveNav("Koç ekranı"); }} onPrompt={(prompt) => { setShowFinal20(false); setActiveNav("Koç ekranı"); handleQuickAction(prompt); }} />}
      {showPageAI && <PageAI page={activeNav} onClose={() => setShowPageAI(false)} />}
      {showOnboarding && <div className="onboarding-overlay" role="dialog" aria-modal="true" aria-labelledby="onboarding-title"><form className="onboarding-card" onSubmit={(event) => { event.preventDefault(); const form = new FormData(event.currentTarget); const name = String(form.get("name") || "").trim(); if (!name) return; localStorage.setItem("oh-profile-name", name); localStorage.setItem("oh-profile-grade", String(form.get("grade") || "8. sınıf")); localStorage.setItem("oh-profile-goal", String(form.get("goal") || "LGS")); setProfileName(name); setShowOnboarding(false); toast.success(`Hoş geldin ${name}! Koçun artık sana isminle seslenecek.`); }}><div className="onboarding-kicker">ÖĞRENCİ HAYATI / NEH</div><h2 id="onboarding-title">Koçunu sana göre hazırlayalım</h2><p>Adını yaz; bundan sonra koçun sana “Nadi” diye değil, kendi adınla seslensin.</p><label>Adın<input name="name" autoFocus defaultValue={profileName} placeholder="Örn. Eren" maxLength={40} required /></label><label>Sınıfın<select name="grade" defaultValue="8. sınıf"><option>8. sınıf</option></select></label><label>Hedefin<select name="goal" defaultValue="LGS"><option>LGS</option><option>Netlerini artırmak</option><option>Düzenli çalışmak</option></select></label><button className="onboarding-submit" type="submit">Koçumu başlat</button><small>Bilgilerin bu cihazda saklanır; istediğinde tarayıcı verilerini sıfırlayabilirsin.</small></form></div>}
    </div>
  );
}

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}
