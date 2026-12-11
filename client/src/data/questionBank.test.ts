import { describe, expect, it } from "vitest";
import { questionBank } from "./questionBank";

describe("LGS question bank", () => {
  it("contains 600 unique items with four options and one answer key", () => {
    expect(questionBank).toHaveLength(600);
    expect(new Set(questionBank.map((question) => question.id)).size).toBe(600);
    for (const question of questionBank) {
      expect(question.options.map((option) => option.id)).toEqual(["A", "B", "C", "D"]);
      expect(question.options.filter((option) => option.id === question.answer)).toHaveLength(1);
    }
  });

  it("adds exactly 100 distinct questions across all six LGS subjects", () => {
    const additions = questionBank.filter((question) => question.id.startsWith("extra-"));
    expect(additions).toHaveLength(100);
    expect(new Set(additions.map((question) => question.id)).size).toBe(100);
    const bySubject = Object.fromEntries([...new Set(additions.map((question) => question.subject))].map((subject) => [subject, additions.filter((question) => question.subject === subject).length]));
    expect(bySubject).toEqual({ "Türkçe": 20, "Matematik": 20, "Fen Bilimleri": 20, "İnkılap Tarihi": 15, "İngilizce": 10, "Din Kültürü": 15 });
    for (const question of additions) {
      expect(question.explanation.trim().length).toBeGreaterThan(30);
      expect(new Set(question.options.map((option) => option.text)).size).toBe(4);
    }
  });

  it("spreads correct answers evenly across the four choices", () => {
    const counts = Object.fromEntries(["A", "B", "C", "D"].map((letter) => [letter, questionBank.filter((question) => question.answer === letter).length]));
    expect(counts).toEqual({ A: 150, B: 150, C: 150, D: 150 });
  });

  it("keeps the Aa genotype explanation consistent with dominance", () => {
    const question = questionBank.find((item) => item.id === "fen-dna-8");
    expect(question).toBeDefined();
    expect(question?.options.find((option) => option.id === question.answer)?.text).toBe("baskın");
    expect(question?.explanation).toContain("baskın");
  });
});
