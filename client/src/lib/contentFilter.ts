const blockedTerms = [
  "amk",
  "aq",
  "amina koyayim",
  "orospu",
  "siktir",
  "sikik",
  "sikici",
  "sikmek",
  "sikeyim",
  "fuck",
  "shit",
  "bitch",
  "pic",
  "piç",
  "pezevenk",
  "yavşak",
  "şerefsiz",
  "serefsiz",
  "gerizekalı",
  "gerizekali",
  "dangalak",
  "salak",
  "aptal",
  "mal herif",
  "bok kafalı",
  "bok kafali",
];

function normalizeForModeration(value: string) {
  return value
    .toLocaleLowerCase("tr-TR")
    .normalize("NFKC")
    .replace(/[ıİ]/g, "i")
    .replace(/[şŞ]/g, "s")
    .replace(/[ğĞ]/g, "g")
    .replace(/[üÜ]/g, "u")
    .replace(/[öÖ]/g, "o")
    .replace(/[çÇ]/g, "c")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function containsOffensiveLanguage(value: string) {
  const normalized = normalizeForModeration(value);
  if (!normalized) return false;
  return blockedTerms.some((term) => {
    const normalizedTerm = normalizeForModeration(term);
    return normalized.split(" ").includes(normalizedTerm) || normalized.includes(` ${normalizedTerm} `) || normalized === normalizedTerm;
  });
}

export const moderationWarning = "Bu mesajda uygun olmayan bir ifade olduğu için otomatik olarak silindi. LGSKoç’ta saygılı bir dil kullanalım.";
