import { describe, expect, it } from "vitest";
import { questionBank } from "./questionBank";

describe("LGS question bank", () => {
  it("contains 500 unique items with four options and one answer key", () => {
    expect(questionBank).toHaveLength(500);
    expect(new Set(questionBank.map((question) => question.id)).size).toBe(500);
    for (const question of questionBank) {
      expect(question.options.map((option) => option.id)).toEqual(["A", "B", "C", "D"]);
      expect(question.options.filter((option) => option.id === question.answer)).toHaveLength(1);
    }
  });

  it("spreads correct answers evenly across the four choices", () => {
    const counts = Object.fromEntries(["A", "B", "C", "D"].map((letter) => [letter, questionBank.filter((question) => question.answer === letter).length]));
    expect(counts).toEqual({ A: 125, B: 125, C: 125, D: 125 });
  });

  it("keeps the Aa genotype explanation consistent with dominance", () => {
    const question = questionBank.find((item) => item.id === "fen-dna-8");
    expect(question).toBeDefined();
    expect(question?.options.find((option) => option.id === question.answer)?.text).toBe("baskın");
    expect(question?.explanation).toContain("baskın");
  });
});
