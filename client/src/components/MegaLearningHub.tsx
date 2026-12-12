import { useMemo, useState } from "react";
import { Check, ChevronLeft, ChevronRight, X } from "lucide-react";
import { questionBank, type Question } from "../data/questionBank";
import ModelPicker from "./ModelPicker";

type Props = { onClose: () => void };
type Stage = "summary" | "example" | "quiz";

const PROGRESS_KEY = "lgskoc-mega-completed";
const stages: { id: Stage; label: string }[] = [
  { id: "summary", label: "Özet" },
  { id: "example", label: "Örnek çözüm" },
  { id: "quiz", label: "Mini test" },
];

const topicSummaries: Record<string, string> = {
  "Matematik::Üslü ifadeler": "Aynı tabanlı üslü ifadeler çarpılırken üsler toplanır; bölünürken çıkarılır. Bir üslü ifadenin kuvveti alınırken üsler çarpılır. Sıfırıncı kuvveti 1 olan sayının sıfırdan farklı olması gerekir.",
  "Matematik::Kareköklü ifadeler": "Karekök, karesi verilen sayıyı veren negatif olmayan değeri bulur. Tam karelerde kök dışına tam sayı çıkar; örneğin 7² = 49 olduğundan √49 = 7.",
  "Matematik::Çarpanlar ve katlar": "EBOB, iki sayıyı da kalansız bölen en büyük pozitif sayıdır. EKOK ise iki sayının ortak katlarının en küçüğüdür. Önce her sayının çarpan veya katlarını belirleyip ortak olanları karşılaştır.",
  "Matematik::Doğrusal denklemler": "Denklemin iki tarafına aynı işlemi uygulamak eşitliği korur. Bilinmeyeni yalnız bırakmak için önce toplama/çıkarma, ardından çarpma/bölme işlemlerini tersine çevir.",
  "Matematik::Olasılık": "Eş olasılıklı sonuçlarda olasılık = istenen durum sayısı ÷ tüm olası durum sayısıdır. Sonucun 0 ile 1 arasında olduğuna ve payın paydayı aşmadığına bak.",
  "Matematik::Geometrik cisimler": "Küpün tüm ayrıtları eşittir. Ayrıt uzunluğu a ise hacim a³, yüzey alanı 6a² olur; soruda hacim mi alan mı istendiğini özellikle ayır.",
  "Türkçe::Cümlede anlam": "Cümledeki amaç, neden, koşul, karşılaştırma ve öznel yargı ipuçlarını ara. Öznel yargı kişisel değerlendirme içerir; neden-sonuçta bir olayın gerekçesi verilir.",
  "Türkçe::Fiilimsiler": "Fiilimsiler fiilden türeyip cümlede isim, sıfat veya zarf görevi üstlenir; çekimli fiil gibi kip ve kişi eki alarak yargı bildirmez. İsim-fiiller çoğunlukla -ma/-ış/-mak ekleriyle kurulur.",
  "Türkçe::Paragraf": "Ana düşünce, yazarın paragraf boyunca savunduğu temel mesajdır. Önce soru kökünü belirle, sonra metnin tamamını kapsayan ve metinden kanıtlanabilen seçeneği seç.",
  "Türkçe::Yazım ve noktalama": "Bağlaç olan de/da ayrı yazılır ve cümleden çıkarıldığında temel yapı korunur; bulunma hâli eki -de/-da bitişik yazılır. Noktalama işaretini cümlenin anlamına göre seç.",
  "Türkçe::Cümlenin ögeleri": "Yüklem cümlenin yargısını bildirir. Özne yükleme kim/ne sorularıyla; nesne neyi/kimi sorularıyla bulunur. Ögeleri belirlerken önce yüklemi bul.",
  "Fen Bilimleri::Basınç": "Katı basıncı, uygulanan dik kuvvetin temas alanına bölünmesiyle bulunur: P = F/A. Kuvvet artarsa basınç artar; alan artarsa basınç azalır.",
  "Fen Bilimleri::DNA ve genetik kod": "Bir özellik için baskın alel büyük harfle, çekinik alel küçük harfle gösterilir. Aa gibi heterozigot genotipte baskın alel fenotipte etkisini gösterir; aa durumunda çekinik özellik ortaya çıkar.",
  "Fen Bilimleri::Mevsimler ve iklim": "Mevsimlerin oluşmasının temel nedeni Dünya'nın eksen eğikliği ve Güneş çevresindeki dolanımıdır. Dünya-Güneş uzaklığı mevsimlerin ana nedeni değildir.",
  "Fen Bilimleri::Madde ve endüstri": "Maddelerin ayırt edici özellikleri ve günlük kullanım alanları karşılaştırılır. Fiziksel değişimde maddenin kimliği korunur; kimyasal değişimde yeni maddeler oluşabilir.",
  "Fen Bilimleri::Enerji dönüşümleri": "Enerji yoktan var olmaz veya yok olmaz; farklı türlere dönüşür. Bir sistemde enerji aktarımını ve dönüşümünü izleyerek başlangıç ve sonuç durumlarını karşılaştır.",
  "Fen Bilimleri::Elektrik yükleri": "Aynı cins elektrik yükleri birbirini iter, zıt cins yükler birbirini çeker. Elektriklenme sorularında yüklerin türünü ve elektron alışverişinin yönünü belirle.",
  "Fen Bilimleri::Basit makineler": "Basit makineler işten kazanç sağlamaz; kuvvetin büyüklüğünü veya yönünü değiştirebilir. Kuvvet kazancı varsa genellikle kuvvetin uygulandığı yol artar.",
  "İnkılap Tarihi::Millî Mücadele": "Millî Mücadele, işgallere karşı bağımsızlığı ve millî egemenliği koruma sürecidir. Olayları kronoloji, amaç ve sonuç ilişkisiyle değerlendir.",
  "İnkılap Tarihi::Atatürk ilkeleri": "Cumhuriyetçilik millî egemenliği ve halkın yönetime katılmasını esas alır. Bir inkılabı yorumlarken hangi toplumsal veya siyasal ilkeyi güçlendirdiğini belirle.",
  "İnkılap Tarihi::Türk dış politikası": "Dış politikada tam bağımsızlık, devletlerin kararlarını kendi iradesiyle alabilmesini ifade eder. Olayı değerlendirirken barış, eşitlik ve millî çıkar ölçütlerini kullan.",
  "İnkılap Tarihi::Demokratikleşme": "Demokratikleşme, halkın yönetime katılması ve hakların güvence altına alınması yönündeki gelişmeleri kapsar. Seçim, temsil ve hukuk kavramları temel ipuçlarıdır.",
  "İnkılap Tarihi::Ekonomi ve bağımsızlık": "Ekonomik bağımsızlık, ülkenin kendi kaynakları ve kararları üzerinde söz sahibi olmasını gerektirir. Üretim, millî kaynak ve dışa bağımlılık kavramlarını birlikte düşün.",
  "İnkılap Tarihi::Kültür ve çağdaşlaşma": "Eğitim ve kültür alanındaki yenilikler toplumsal yaşamı ve fırsat eşitliğini dönüştürür. Bir düzenlemeyi incelerken hedeflenen değişimi ve etkilediği kurumu eşleştir.",
  "İngilizce::Friendship": "Bu ünitede arkadaşlık ilişkileri, güvenilirlik ve gönüllülük gibi kavramları bağlam içinde yorumla. Bilinmeyen bir kelimeyi cümledeki olumlu/olumsuz ipuçlarıyla eşleştir.",
  "İngilizce::Natural Forces": "Doğa olayları ve çevreyle ilgili kelimeleri anlamlandırırken olayın etkisini ve bağlamını düşün. Kelimeyi tek başına ezberlemek yerine örnek cümlede kullan.",
  "İngilizce::In the Kitchen": "Mutfak ünitesinde tarif, malzeme ve yönerge kelimeleri öne çıkar. Recipe tarif, ingredient malzeme, mix karıştırmak anlamına gelir; işlem sırasını takip et.",
  "İngilizce::Adventures": "Macera ünitesindeki journey ve discover gibi kelimeleri yolculuk ve keşif bağlamında öğren. Cümledeki eylem ve yer ipuçları doğru anlamı bulmana yardım eder.",
  "Din Kültürü::Zekât ve sadaka": "Zekât ve sadaka paylaşma, yardımlaşma ve toplumsal dayanışmayı destekler. Soruda ibadetin amacı ile kişiye ve topluma etkisini birbirinden ayır.",
  "Din Kültürü::Kader inancı": "Kader inancı Allah'ın bilgisi ve takdiriyle birlikte insanın seçim ve sorumluluğunu da ele alır. İnsan tercihinin sonuçlarından sorumlu olduğu için irade kavramını göz ardı etme.",
  "Din Kültürü::Hz. Muhammed'in örnekliği": "Hz. Muhammed'in örnekliği doğruluk, merhamet, güvenilirlik ve güzel ahlak davranışlarında görülür. Olayı bu değerlerden hangisinin temsil ettiğini belirle.",
  "Din Kültürü::Kur'an-ı Kerim": "Kur'an-ı Kerim, inanç ve yaşam konusunda rehberlik sunar. Ayet veya kavram sorularında verilen mesajı metne dayandır; yorumunu metinde olmayan bilgiyle genişletme.",
  "Din Kültürü::Din ve hayat": "Din ve hayat ünitesinde inanç, ibadet ve ahlakın günlük davranışlarla ilişkisi ele alınır. Bir davranışın bireysel ve toplumsal sonucunu birlikte değerlendir.",
};

function readProgress(): string[] {
  try {
    const value = window.localStorage.getItem(PROGRESS_KEY);
    const parsed: unknown = value ? JSON.parse(value) : [];
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

const topicKey = (subject: string, topic: string) => `${subject}::${topic}`;

export default function MegaLearningHub({ onClose }: Props) {
  const groups = useMemo(() => {
    const result = new Map<string, Map<string, Question[]>>();
    for (const question of questionBank) {
      if (!result.has(question.subject)) result.set(question.subject, new Map());
      const topics = result.get(question.subject)!;
      if (!topics.has(question.topic)) topics.set(question.topic, []);
      topics.get(question.topic)!.push(question);
    }
    return result;
  }, []);

  const subjects = useMemo(() => Array.from(groups.keys()), [groups]);
  const [subject, setSubject] = useState(subjects[0] ?? "");
  const topics = groups.get(subject);
  const topicNames = topics ? Array.from(topics.keys()) : [];
  const [topic, setTopic] = useState(topicNames[0] ?? "");
  const [stage, setStage] = useState<Stage>("summary");
  const [selected, setSelected] = useState("");
  const [feedback, setFeedback] = useState<"correct" | "incorrect" | null>(null);
  const [completed, setCompleted] = useState<string[]>(readProgress);

  const questions = topics?.get(topic) ?? [];
  const example = questions[0];
  const testQuestion = questions[1] ?? questions[0];
  const currentStageIndex = stages.findIndex((item) => item.id === stage);
  const key = topicKey(subject, topic);
  const currentSummary = topicSummaries[key] ?? `${topic} konusunu çalışırken önce temel kavramları belirle, soruda verilenleri ayır ve çözümünü ilgili kurala dayandır.`;
  const isDone = completed.includes(key);
  const correctOption = (question: Question) => question.options.find((option) => option.id === question.answer);

  const changeSubject = (nextSubject: string) => {
    const nextTopics = groups.get(nextSubject);
    setSubject(nextSubject);
    setTopic(nextTopics ? Array.from(nextTopics.keys())[0] : "");
    setStage("summary");
    setSelected("");
    setFeedback(null);
  };

  const changeTopic = (nextTopic: string) => {
    setTopic(nextTopic);
    setStage("summary");
    setSelected("");
    setFeedback(null);
  };

  const checkAnswer = () => {
    if (!testQuestion || !selected) return;
    if (selected === testQuestion.answer) {
      setFeedback("correct");
      if (!completed.includes(key)) {
        const next = [...completed, key];
        setCompleted(next);
        try {
          window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
        } catch {
          // Progress remains available for this session if storage is unavailable.
        }
      }
    } else {
      setFeedback("incorrect");
    }
  };

  const goToStage = (next: Stage) => {
    setStage(next);
    if (next === "quiz") {
      setSelected("");
      setFeedback(null);
    }
  };

  return (
    <div className="academy-overlay" role="dialog" aria-modal="true" aria-label="Mega Akademi">
      <section className="academy-panel">
        <header className="academy-header">
          <div>
            <span className="academy-eyebrow">MEGA AKADEMİ</span>
            <h2>Konu konu öğren</h2>
            <p>Önce konuyu gözden geçir, örneği incele ve mini testte kendini dene.</p>
          </div>
          <div className="academy-header-tools">
            <ModelPicker context="Mega Akademi" />
            <button className="academy-close" type="button" onClick={onClose} aria-label="Kapat"><X size={19} /></button>
          </div>
        </header>

        <div className="academy-layout">
          <main className="academy-main">
            <div className="academy-selectors">
              <label className="academy-field">Ders
                <select value={subject} onChange={(event) => changeSubject(event.target.value)}>
                  {subjects.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>
              <label className="academy-field">Konu
                <select value={topic} onChange={(event) => changeTopic(event.target.value)}>
                  {topicNames.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>
            </div>

            <div className="academy-topic-heading">
              <div><span className="academy-eyebrow">{subject}</span><h3>{topic}</h3></div>
              <span className="academy-completion" aria-live="polite">{isDone ? "Tamamlandı ✓" : "Henüz tamamlanmadı"}</span>
            </div>

            <nav className="academy-stages" aria-label="Ders aşamaları">
              {stages.map((item, index) => <button
                key={item.id}
                type="button"
                className={`academy-stage${stage === item.id ? " is-active" : ""}${index < currentStageIndex ? " is-reviewed" : ""}`}
                aria-current={stage === item.id ? "step" : undefined}
                onClick={() => goToStage(item.id)}
              ><span className="academy-stage-number">{index + 1}</span>{item.label}</button>)}
            </nav>

            <section className="academy-content" aria-live="polite">
              {stage === "summary" && example && <>
                <span className="academy-eyebrow">KONU ÖZETİ</span>
                <h4>{topic} hakkında</h4>
                <p>{currentSummary}</p>
                <p className="academy-muted">Hazır olduğunda örnek çözüm aşamasına geç; çözüm basamaklarını gördükten sonra mini testte kendini dene.</p>
              </>}

              {stage === "example" && example && <>
                <span className="academy-eyebrow">ÖRNEK ÇÖZÜM</span>
                <h4>{example.question}</h4>
                <div className="academy-options" aria-label="Örnek sorunun seçenekleri">
                  {example.options.map((option) => <div key={option.id} className={`academy-option${option.id === example.answer ? " is-answer" : ""}`}>
                    <span className="academy-option-letter">{option.id}</span><span>{option.text}</span>
                    {option.id === example.answer && <Check size={17} aria-label="Doğru cevap" />}
                  </div>)}
                </div>
                <div className="academy-explanation"><strong>Çözüm:</strong> {example.explanation}</div>
              </>}

              {stage === "quiz" && testQuestion && <>
                <span className="academy-eyebrow">MİNİ TEST</span>
                <h4>{testQuestion.question}</h4>
                <div className="academy-options">
                  {testQuestion.options.map((option) => <button
                    key={option.id}
                    type="button"
                    className={`academy-option academy-option-button${selected === option.id ? " is-selected" : ""}${feedback && option.id === testQuestion.answer ? " is-answer" : ""}`}
                    aria-pressed={selected === option.id}
                    onClick={() => { setSelected(option.id); setFeedback(null); }}
                  ><span className="academy-option-letter">{option.id}</span><span>{option.text}</span></button>)}
                </div>
                <div className="academy-quiz-actions">
                  <button type="button" className="academy-check" onClick={checkAnswer} disabled={!selected}>Yanıtı kontrol et</button>
                </div>
                {feedback === "correct" && <p className="academy-feedback is-correct" role="status">Doğru yanıt! Bu konuyu tamamladın; ilerlemen bu cihazda kaydedildi.</p>}
                {feedback === "incorrect" && <div className="academy-feedback is-incorrect" role="status">
                  <strong>Bu yanıt doğru değil. Doğru seçenek: {correctOption(testQuestion)?.id} — {correctOption(testQuestion)?.text}</strong>
                  <p>{testQuestion.explanation}</p>
                  <p>İstersen aynı soruyu yeniden yanıtlayabilir veya diğer aşamaları gözden geçirebilirsin.</p>
                </div>}
              </>}
            </section>

            <footer className="academy-navigation">
              <button type="button" className="academy-nav-button" disabled={currentStageIndex === 0} onClick={() => goToStage(stages[currentStageIndex - 1].id)}><ChevronLeft size={17} /> Önceki aşama</button>
              <span>Aşama {currentStageIndex + 1} / {stages.length}</span>
              <button type="button" className="academy-nav-button" disabled={currentStageIndex === stages.length - 1} onClick={() => goToStage(stages[currentStageIndex + 1].id)}>Sonraki aşama <ChevronRight size={17} /></button>
            </footer>
          </main>
        </div>
      </section>
    </div>
  );
}
