import { describe, expect, it } from "vitest";
import { synthesizeDraft } from "@/lib/draftSynthesizer";
import { assertAntiCringe } from "@/lib/promptEngine";
import { DEFAULT_TOOL_INPUTS } from "@/lib/samples";
import type { GenerationVibe, StudioInputsState } from "@/types/lovekarlo";

describe("Generation vibes (Gen Z, Millennial, 80s Ke Ashiq) across all 7 artifacts", () => {
  const generations: GenerationVibe[] = ["gen-z", "millennial", "80s-ashiq"];

  it("produces distinct generation-tuned prose & song whispers across first-memory and love-letter", () => {
    const memoryOutputs = generations.map((generation) => {
      const res = synthesizeDraft({ ...DEFAULT_TOOL_INPUTS["first-memory"], generation }, 0);
      expect(() => assertAntiCringe(res.draft)).not.toThrow();
      return res.draft.paragraphs.join(" ");
    });
    expect(new Set(memoryOutputs).size).toBe(3);
    expect(memoryOutputs[0].toLowerCase()).toMatch(/green flag|soft|pookie|vibe|aura|playlist|spotify/);
    expect(memoryOutputs[2].toLowerCase()).toMatch(/khat|chithhi|huzoor|kishore|nazrana|chandni|aap/);

    const letterOutputs = generations.map((generation) => {
      const inputs: StudioInputsState = {
        ...DEFAULT_TOOL_INPUTS["love-letter"],
        letterPackMode: "pack",
        moodPreset: "barsaat-chai",
        recentMemory: "",
        generation,
      };
      const res = synthesizeDraft(inputs, 0);
      expect(res.letterPack).toHaveLength(4);
      for (const item of res.letterPack ?? []) {
        expect(() => assertAntiCringe(item.draft)).not.toThrow();
      }
      return `${res.songWhisper} || ${res.draft.paragraphs.join(" ")}`;
    });
    expect(new Set(letterOutputs).size).toBe(3);
  });

  it("tunes date-calendar, apology-affidavit (without banned heart clichés), coupon-book, timeline, and 25 questions per generation", () => {
    const calTitles = generations.map((generation) => {
      const res = synthesizeDraft(
        { ...DEFAULT_TOOL_INPUTS["date-affidavit"], subMode: "date-calendar", generation },
        0
      );
      expect(res.calendarItems.length).toBeGreaterThanOrEqual(8);
      expect(res.draft.paragraphs.join(" ")).not.toContain("{");
      return `${res.draft.title} | ${res.calendarItems[0].title}`;
    });
    expect(new Set(calTitles).size).toBe(3);

    const affTexts = generations.map((generation) => {
      const res = synthesizeDraft(
        { ...DEFAULT_TOOL_INPUTS["date-affidavit"], subMode: "apology-affidavit", generation },
        0
      );
      expect(() => assertAntiCringe(res.draft)).not.toThrow();
      expect(res.draft.paragraphs.join(" ").toLowerCase()).not.toContain("heart");
      return `${res.draft.title} | ${res.draft.paragraphs[0]}`;
    });
    expect(new Set(affTexts).size).toBe(3);

    const couponSets = generations.map((generation) => {
      const res = synthesizeDraft({ ...DEFAULT_TOOL_INPUTS["coupon-book"], generation }, 0);
      expect(res.coupons).toHaveLength(6);
      return res.coupons?.[0].title ?? "";
    });
    expect(new Set(couponSets).size).toBe(3);

    const timelineSets = generations.map((generation) => {
      const res = synthesizeDraft({ ...DEFAULT_TOOL_INPUTS["timeline-poster"], generation }, 0);
      expect(res.milestones?.length).toBeGreaterThanOrEqual(4);
      return `${res.draft.paragraphs[0]} | ${res.milestones?.[0].title}`;
    });
    expect(new Set(timelineSets).size).toBe(3);

    const questionSets = generations.map((generation) => {
      const res = synthesizeDraft({ ...DEFAULT_TOOL_INPUTS["coffee-questions"], generation }, 0);
      expect(res.questions?.length).toBeGreaterThanOrEqual(25);
      return `${res.draft.paragraphs[0]} | ${res.questions?.[0].followUp ?? ""}`;
    });
    expect(new Set(questionSets).size).toBe(3);
  });
});
