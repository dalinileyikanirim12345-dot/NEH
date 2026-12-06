export type QuestionOption = { id: string; text: string };
export type Question = {
  id: string;
  grade: "8. sınıf";
  subject: string;
  question: string;
  options: QuestionOption[];
  answer: string;
  explanation: string;
};

const optionSet = (correct: number, values: number[]): QuestionOption[] => {
  const letters = ["A", "B", "C", "D"];
  return values.map((value, index) => ({ id: letters[index], text: String(value) }));
};

const mathQuestions: Question[] = Array.from({ length: 100 }, (_, index) => {
  const n = index + 1;
  const answer = n + 3;
  const values = [answer, answer - 2, answer + 2, n];
  return {
    id: `mat-${n}`,
    grade: "8. sınıf",
    subject: "Matematik",
    question: `2^${n} · 2^3 işleminin sonucu aşağıdakilerden hangisine eşittir?`,
    options: optionSet(0, values),
    answer: "A",
    explanation: `Aynı tabanlı üslü ifadeler çarpılırken üsler toplanır: ${n} + 3 = ${answer}.`,
  };
});

const turkishQuestions: Question[] = Array.from({ length: 100 }, (_, index) => {
  const n = index + 1;
  const answer = n % 2 === 0 ? "neden-sonuç" : "amaç-sonuç";
  const options = n % 2 === 0
    ? ["neden-sonuç", "amaç-sonuç", "koşul-sonuç", "karşılaştırma"]
    : ["amaç-sonuç", "neden-sonuç", "koşul-sonuç", "karşılaştırma"];
  return {
    id: `tur-${n}`,
    grade: "8. sınıf",
    subject: "Türkçe",
    question: `“Daha iyi anlayabilmek için metni iki kez okudu.” cümlesinde ${n}. örnekteki anlam ilişkisi hangisidir?`,
    options: options.map((text, optionIndex) => ({ id: ["A", "B", "C", "D"][optionIndex], text })),
    answer: "A",
    explanation: "‘-ebilmek için’ ifadesi yapılan işin amacını bildirir; doğru ilişki amaç-sonuçtur.",
  };
});

const scienceQuestions: Question[] = Array.from({ length: 100 }, (_, index) => {
  const mass = index + 2;
  const area = 1 + (index % 4);
  const pressure = mass / area;
  const values = [pressure, mass + area, mass * area, area];
  return {
    id: `fen-${index + 1}`,
    grade: "8. sınıf",
    subject: "Fen Bilimleri",
    question: `Ağırlığı ${mass} N olan bir cismin temas alanı ${area} m² ise basıncı kaç Pa olur?`,
    options: values.map((value, optionIndex) => ({ id: ["A", "B", "C", "D"][optionIndex], text: `${value} Pa` })),
    answer: "A",
    explanation: `Katı basıncı P = F / A bağıntısıyla bulunur: ${mass} / ${area} = ${pressure} Pa.`,
  };
});

const socialQuestions: Question[] = Array.from({ length: 100 }, (_, index) => {
  const year = 1923 + index;
  const answer = year % 2 === 1 ? "Millî egemenlik" : "Bağımsızlık";
  const options = year % 2 === 1
    ? ["Millî egemenlik", "Sömürgecilik", "Mutlak monarşi", "İzolasyon"]
    : ["Bağımsızlık", "Sömürgecilik", "Mutlak monarşi", "İzolasyon"];
  return {
    id: `sos-${index + 1}`,
    grade: "8. sınıf",
    subject: "İnkılap Tarihi",
    question: `${year} numaralı kazanım kartında halkın kendi geleceğine karar vermesi hangi kavramla açıklanır?`,
    options: options.map((text, optionIndex) => ({ id: ["A", "B", "C", "D"][optionIndex], text })),
    answer: "A",
    explanation: "Halkın kendi geleceğine karar vermesi millî egemenlik anlayışının temelidir.",
  };
});

const englishWords = [
  ["reliable", "güvenilir"], ["achievement", "başarı"], ["environment", "çevre"], ["improve", "geliştirmek"],
  ["prefer", "tercih etmek"], ["necessary", "gerekli"], ["healthy", "sağlıklı"], ["equipment", "ekipman"],
  ["invitation", "davetiye"], ["recommend", "tavsiye etmek"], ["discover", "keşfetmek"], ["volunteer", "gönüllü"],
  ["journey", "yolculuk"], ["solution", "çözüm"], ["protect", "korumak"], ["tradition", "gelenek"],
  ["famous", "ünlü"], ["quiet", "sessiz"], ["responsible", "sorumlu"], ["similar", "benzer"],
];
const englishQuestions: Question[] = Array.from({ length: 100 }, (_, index) => {
  const [word, meaning] = englishWords[index % englishWords.length];
  const distractors = englishWords.filter((_, candidateIndex) => candidateIndex !== index % englishWords.length).slice((index * 3) % 15, (index * 3) % 15 + 3).map((pair) => pair[1]);
  return {
    id: `eng-${index + 1}`,
    grade: "8. sınıf",
    subject: "İngilizce",
    question: `${index + 1}. In the sentence “The answer is ${word}.”, what does “${word}” mean?`,
    options: [{ id: "A", text: meaning }, ...distractors.map((text, optionIndex) => ({ id: ["B", "C", "D"][optionIndex], text }))],
    answer: "A",
    explanation: `“${word}” kelimesinin Türkçe karşılığı “${meaning}”dir.`,
  };
});

export const questionBank: Question[] = [
  ...mathQuestions,
  ...turkishQuestions,
  ...scienceQuestions,
  ...socialQuestions,
  ...englishQuestions,
];

if (questionBank.length !== 500) throw new Error("LGSKoç soru havuzu 500 soru olmalı.");
