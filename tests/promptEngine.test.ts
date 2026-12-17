import { describe, expect, it } from "vitest";
import {
  BANNED_PHRASES,
  assertAntiCringe,
  buildMasterSystemPrompt,
  buildUserPrompt,
  findBannedPhrases,
} from "@/lib/promptEngine";
import { TRUST_STRIP_SAMPLES } from "@/lib/samples";

describe("3-layer anti-cringe prompt engine", () => {
  it("builds a master system prompt with banned phrases, calibration rules, and JSON schema", () => {
    const prompt = buildMasterSystemPrompt({
      artifactType: "Love Letter",
      stage: "arranged",
      voice: "natural-hinglish",
      wordCount: 140,
    });

    for (const banned of BANNED_PHRASES) {
      expect(prompt.toLowerCase()).toContain(banned);
    }
    expect(prompt).toContain("sach bataun");
    expect(prompt).toContain("Arranged-to-Love Stage");
    expect(prompt).toContain('"title"');
    expect(prompt).toContain('"paragraphs"');
    expect(prompt).toContain("140 words");
  });

  it("assembles structured user prompts with clean defaults for blank fields", () => {
    const userPrompt = buildUserPrompt({
      artifactType: "First Meeting Story",
      sender: "Rohan",
      recipient: "Meera",
      milestone: "First Meeting",
      placeAndTime: "Sector 29",
      details: ["yellow kurta", "", "spilled cold coffee"],
      insideJoke: "Prateek Kuhad on low battery",
    });

    expect(userPrompt).toContain("From Rohan to Meera");
    expect(userPrompt).toContain("yellow kurta, spilled cold coffee");
    expect(userPrompt).toContain("Song or Inside Joke: Prateek Kuhad on low battery");
  });

  it("detects banned romantic clichés and clears grounded samples", () => {
    expect(findBannedPhrases("My darling, you are an ethereal tapestry.")).toEqual([
      "tapestry",
      "ethereal",
      "my darling",
    ]);
    expect(findBannedPhrases("Sach bataun, filter coffee at CyberHub beat the menu.")).toEqual([]);

    for (const sample of TRUST_STRIP_SAMPLES) {
      expect(() => assertAntiCringe(sample.draft)).not.toThrow();
    }
  });
});
