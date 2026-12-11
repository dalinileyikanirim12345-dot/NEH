import { additionalQuestionBank } from "./additionalQuestionBank";

export type QuestionOption = { id: string; text: string };
export type Question = {
  id: string;
  grade: "8. sınıf";
  subject: string;
  topic: string;
  difficulty: "Kolay" | "Orta" | "Zor";
  question: string;
  options: QuestionOption[];
  answer: string;
  explanation: string;
};

const letters = ["A", "B", "C", "D"];
const textOptions = (correct: string, distractors: string[]): QuestionOption[] => [correct, ...distractors].slice(0, 4).map((text, index) => ({ id: letters[index], text }));
const numberOptions = (correct: number, step = 2): QuestionOption[] => [correct, correct + step, Math.max(0, correct - step), correct + step * 2].map((value, index) => ({ id: letters[index], text: String(value) }));
const difficulty = (index: number): Question["difficulty"] => index % 3 === 0 ? "Zor" : index % 2 === 0 ? "Orta" : "Kolay";

const mathQuestions: Question[] = Array.from({ length: 84 }, (_, index) => {
  const n = index + 1;
  const type = index % 6;
  if (type === 0) {
    const result = n + 3;
    return { id: `mat-uslu-${n}`, grade: "8. sınıf", subject: "Matematik", topic: "Üslü ifadeler", difficulty: difficulty(index), question: `2^${n} · 2^3 işleminin sonucu hangi üslü ifadeye eşittir?`, options: textOptions(`2^${result}`, [`2^${n - 3}`, `2^${n * 3}`, `2^${n + 2}`]), answer: "A", explanation: `Aynı tabanlı çarpımda üsler toplanır: ${n} + 3 = ${result}.` };
  }
  if (type === 1) {
    const root = (n % 8) + 2;
    const square = root * root;
    return { id: `mat-kok-${n}`, grade: "8. sınıf", subject: "Matematik", topic: "Kareköklü ifadeler", difficulty: difficulty(index), question: `√${square} işleminin sonucu kaçtır?`, options: numberOptions(root), answer: "A", explanation: `${root} · ${root} = ${square} olduğu için √${square} = ${root}.` };
  }
  if (type === 2) {
    const a = (n % 6) + 2, b = (n % 5) + 3;
    const gcd = [a, b].reduce((g, x) => { while (x) [g, x] = [x, g % x]; return g; }, 0);
    return { id: `mat-carp-${n}`, grade: "8. sınıf", subject: "Matematik", topic: "Çarpanlar ve katlar", difficulty: difficulty(index), question: `${a} ve ${b} sayılarının en büyük ortak böleni kaçtır?`, options: numberOptions(gcd || 1), answer: "A", explanation: `Ortak bölenler incelendiğinde EBOB(${a}, ${b}) = ${gcd || 1} bulunur.` };
  }
  if (type === 3) {
    const x = (n % 12) + 2, add = (n % 7) + 3, result = x + add;
    return { id: `mat-denk-${n}`, grade: "8. sınıf", subject: "Matematik", topic: "Doğrusal denklemler", difficulty: difficulty(index), question: `x + ${add} = ${result} denkleminde x kaçtır?`, options: numberOptions(x), answer: "A", explanation: `Her iki taraftan ${add} çıkarılır: x = ${result} − ${add} = ${x}.` };
  }
  if (type === 4) {
    const total = 4 + (n % 5), favorable = 1 + (n % 3);
    return { id: `mat-olasilik-${n}`, grade: "8. sınıf", subject: "Matematik", topic: "Olasılık", difficulty: difficulty(index), question: `${total} eş olasılıklı durumdan ${favorable} tanesi istenen durumsa olasılık nedir?`, options: textOptions(`${favorable}/${total}`, [`${total}/${favorable}`, `${favorable + 1}/${total}`, `1/${favorable}`]), answer: "A", explanation: `Olasılık = istenen durum / tüm durum = ${favorable}/${total}.` };
  }
  const side = (n % 9) + 2;
  return { id: `mat-geom-${n}`, grade: "8. sınıf", subject: "Matematik", topic: "Geometrik cisimler", difficulty: difficulty(index), question: `Bir küpün ayrıt uzunluğu ${side} cm ise hacmi kaç cm³ olur?`, options: numberOptions(side * side * side), answer: "A", explanation: `Küpün hacmi = ayrıt × ayrıt × ayrıt = ${side} × ${side} × ${side} = ${side * side * side} cm³.` };
});

const turkishQuestions: Question[] = Array.from({ length: 84 }, (_, index) => {
  const n = index + 1, type = index % 6;
  const sets = [
    ["amaç-sonuç", "neden-sonuç", "koşul-sonuç", "karşılaştırma"],
    ["isim-fiil", "sıfat-fiil", "zarf-fiil", "çekimli fiil"],
    ["öznel", "nesnel", "tanım", "örneklendirme"],
    ["ana düşünce", "yardımcı düşünce", "başlık", "konu"],
    ["de/da ayrı yazılır", "de/da bitişik yazılır", "ki bitişik yazılır", "mi bitişik yazılır"],
    ["özne", "yüklem", "nesne", "dolaylı tümleç"],
  ];
  const correct = sets[type][0];
  const sentence = type === 0 ? "Daha iyi anlayabilmek için metni iki kez okudu." : type === 1 ? "Kitap okumak kelime hazinesini geliştirir." : type === 2 ? "Bence bu çözüm, herkes için uygulanabilir en iyi yöntemdir." : type === 3 ? "Düzenli tekrar yapan öğrenci konuyu daha kalıcı öğrenir." : type === 4 ? "Ben de bugün kütüphaneye gideceğim." : "Öğrenci soruyu dikkatle çözdü.";
  return { id: `tur-${n}`, grade: "8. sınıf", subject: "Türkçe", topic: ["Cümlede anlam", "Fiilimsiler", "Cümlede anlam", "Paragraf", "Yazım ve noktalama", "Cümlenin ögeleri"][type], difficulty: difficulty(index), question: `${sentence} cümlesiyle ilgili aşağıdakilerden hangisi doğrudur?`, options: textOptions(correct, sets[type].slice(1)), answer: "A", explanation: `Cümledeki ipuçları incelendiğinde doğru kavram ${correct} olur.` };
});

const scienceQuestions: Question[] = Array.from({ length: 84 }, (_, index) => {
  const n = index + 1, type = index % 6;
  if (type === 0) { const mass = (n % 8) + 2, area = (n % 4) + 1, p = mass / area; return { id: `fen-basinc-${n}`, grade: "8. sınıf", subject: "Fen Bilimleri", topic: "Basınç", difficulty: difficulty(index), question: `${mass} N kuvvet ${area} m² alana uygulanıyor. Basınç kaç Pa olur?`, options: textOptions(`${p} Pa`, [`${mass + area} Pa`, `${mass * area} Pa`, `${area} Pa`]), answer: "A", explanation: `P = F/A = ${mass}/${area} = ${p} Pa.` }; }
  if (type === 1) { const pairs = [["Aa", "baskın"], ["BB", "baskın"], ["aa", "çekinik"], ["Bb", "baskın"]]; const [gene, result] = pairs[n % pairs.length]; return { id: `fen-dna-${n}`, grade: "8. sınıf", subject: "Fen Bilimleri", topic: "DNA ve genetik kod", difficulty: difficulty(index), question: `${gene} genotipi için baskınlık durumu hangisidir?`, options: textOptions(result, [result === "baskın" ? "çekinik" : "baskın", "mutasyon", "adaptasyon"]), answer: "A", explanation: `${gene} genotipinde ${gene !== "aa" ? "en az bir baskın alel bulunduğu için özellik baskın kabul edilir." : "iki alel de çekinik olduğu için özellik çekinik kabul edilir."}` }; }
  const topics = ["Mevsimler ve iklim", "Madde ve endüstri", "Enerji dönüşümleri", "Elektrik yükleri", "Basit makineler"];
  const topic = topics[(type - 2 + 5) % 5];
  const facts = ["Dünya'nın eksen eğikliği ve dolanma hareketi", "Maddenin tanecikli yapısı", "Enerjinin korunumu", "Elektriklenme ve yük alışverişi", "Kuvvetten kazanç sağlama"][((type - 2 + 5) % 5)];
  return { id: `fen-${topic.replaceAll(" ", "-")}-${n}`, grade: "8. sınıf", subject: "Fen Bilimleri", topic, difficulty: difficulty(index), question: `${topic} ünitesinde aşağıdakilerden hangisi temel açıklamadır?`, options: textOptions(facts[((type - 2 + 5) % 5)], ["Sadece sıcaklığın değişmesi", "Kütlenin yok olması", "Sesin ışığa dönüşmesi"]), answer: "A", explanation: `${topic} ünitesinde temel ilişki: ${facts[((type - 2 + 5) % 5)]}.` };
});

const socialQuestions: Question[] = Array.from({ length: 84 }, (_, index) => {
  const topics = ["Millî Mücadele", "Atatürk ilkeleri", "Türk dış politikası", "Demokratikleşme", "Ekonomi ve bağımsızlık", "Kültür ve çağdaşlaşma"];
  const answers = ["Millî egemenlik", "Cumhuriyetçilik", "Tam bağımsızlık", "Millî irade", "Ekonomik bağımsızlık", "Tevhid-i Tedrisat"]; const type = index % topics.length;
  return { id: `sos-${type}-${index + 1}`, grade: "8. sınıf", subject: "İnkılap Tarihi", topic: topics[type], difficulty: difficulty(index), question: `${topics[type]} ünitesinde aşağıdaki kavramlardan hangisi öne çıkar?`, options: textOptions(answers[type], ["Sömürgecilik", "Mutlak monarşi", "İzolasyon"]), answer: "A", explanation: `${topics[type]} konusu ${answers[type]} kavramıyla doğrudan ilişkilidir.` };
});

const englishWords = [["reliable", "güvenilir", "Friendship"], ["environment", "çevre", "Natural Forces"], ["recipe", "tarif", "In the Kitchen"], ["journey", "yolculuk", "Adventures"], ["volunteer", "gönüllü", "Friendship"], ["discover", "keşfetmek", "Adventures"]];
const englishQuestions: Question[] = Array.from({ length: 84 }, (_, index) => { const [word, meaning, topic] = englishWords[index % englishWords.length]; const distractors = englishWords.filter((_, i) => i !== index % englishWords.length).slice(0, 3).map((x) => x[1]); return { id: `eng-${index + 1}`, grade: "8. sınıf", subject: "İngilizce", topic, difficulty: difficulty(index), question: `What does the word “${word}” mean in Turkish?`, options: textOptions(meaning, distractors), answer: "A", explanation: `“${word}” kelimesinin Türkçe karşılığı “${meaning}”dir.` }; });

const religionQuestions: Question[] = Array.from({ length: 80 }, (_, index) => { const topics = ["Zekât ve sadaka", "Kader inancı", "Hz. Muhammed'in örnekliği", "Kur'an-ı Kerim", "Din ve hayat"]; const type = index % topics.length; const answers = ["Paylaşma ve yardımlaşma", "Sorumluluk ve özgür irade", "Güzel ahlak", "Doğru bilgi ve rehberlik", "Ahlaklı davranış"]; return { id: `din-${index + 1}`, grade: "8. sınıf", subject: "Din Kültürü", topic: topics[type], difficulty: difficulty(index), question: `${topics[type]} ünitesinde aşağıdakilerden hangisi doğrudur?`, options: textOptions(answers[type], ["Bencillik", "Önyargı", "Sorumsuzluk"]), answer: "A", explanation: `${topics[type]} konusu ${answers[type]} ile açıklanır.` }; });

const rawQuestionBank: Question[] = [...mathQuestions, ...turkishQuestions, ...scienceQuestions, ...socialQuestions, ...englishQuestions, ...religionQuestions, ...additionalQuestionBank];
const answerLabels = ["A", "B", "C", "D"];
export const questionBank: Question[] = rawQuestionBank.map((question, index) => {
  const correct = question.options.find((option) => option.id === question.answer) ?? question.options[0];
  const distractors = question.options.filter((option) => option !== correct);
  const answerPosition = index % answerLabels.length;
  const arranged = [...distractors.slice(0, answerPosition), correct, ...distractors.slice(answerPosition)];
  return {
    ...question,
    options: arranged.map((option, optionIndex) => ({ ...option, id: answerLabels[optionIndex] })),
    answer: answerLabels[answerPosition],
  };
});
if (questionBank.length !== 600) throw new Error(`LGSKoç soru havuzu 600 soru olmalı: ${questionBank.length}`);
