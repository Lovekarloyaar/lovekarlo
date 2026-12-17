import { describe, expect, it } from "vitest";
import { createBlankSelfWriteArtifact, synthesizeDraft } from "@/lib/draftSynthesizer";
import { assertAntiCringe, findBannedPhrases } from "@/lib/promptEngine";
import { DEFAULT_TOOL_INPUTS } from "@/lib/samples";
import type { RelationshipStage, StudioInputsState, VoiceStyle } from "@/types/lovekarlo";

describe("Offline anti-cringe draft synthesizer", () => {
  it("anchors user details across all 3 tools and avoids banned clichés", () => {
    const stages: RelationshipStage[] = [
      "crush",
      "arranged",
      "dating",
      "long-distance",
      "married",
    ];
    const voices: VoiceStyle[] = [
      "clean-english",
      "natural-hinglish",
      "poetic-urdu",
      "witty-banter",
    ];

    for (const stage of stages) {
      for (const voice of voices) {
        const mem = synthesizeDraft({ ...DEFAULT_TOOL_INPUTS["first-memory"], stage, voice }, 0);
        expect(() => assertAntiCringe(mem.draft)).not.toThrow();
        expect(mem.draft.paragraphs.join(" ")).toContain("yellow kurta");

        const letter = synthesizeDraft({ ...DEFAULT_TOOL_INPUTS["love-letter"], stage, voice }, 1);
        expect(() => assertAntiCringe(letter.draft)).not.toThrow();
        expect(letter.draft.paragraphs.join(" ")).toContain("filter coffee");
        expect(letter.draft.postscript ?? "").not.toContain("Especially grateful for you didn't");

        const affidavit = synthesizeDraft(
          { ...DEFAULT_TOOL_INPUTS["date-affidavit"], subMode: "apology-affidavit", stage, voice },
          0
        );
        expect(() => assertAntiCringe(affidavit.draft)).not.toThrow();
        expect(affidavit.affidavitMeta.witness).toBe("Chai");
        // Strictly deadpan legal humor, zero sentimental notes
        expect(affidavit.draft.paragraphs.join(" ").toLowerCase()).not.toContain("heart");
      }
    }
  });

  it("blocks newly banned phrase 'small, unscripted moments'", () => {
    expect(findBannedPhrases("These small, unscripted moments matter.")).toContain(
      "small, unscripted moments"
    );
  });

  it("handles completely empty micro-prompts gracefully with zero undefined tokens", () => {
    const blankInputs: StudioInputsState = {
      ...DEFAULT_TOOL_INPUTS["first-memory"],
      sender: "",
      recipient: "",
      milestone: "",
      placeAndTime: "",
      visualDetail: "",
      tinyMoment: "",
      insideJoke: "",
    };

    const res = synthesizeDraft(blankInputs, 0);
    const serialized = JSON.stringify(res);
    expect(serialized).not.toContain("undefined");
    expect(serialized).not.toContain("{{");
    expect(res.draft.title.length).toBeGreaterThan(3);
    expect(res.draft.paragraphs.length).toBeGreaterThanOrEqual(2);
  });

  it("generates 4-week (8 items) and 12-month (12 items) date calendars", () => {
    const fourWeek = synthesizeDraft({
      ...DEFAULT_TOOL_INPUTS["date-affidavit"],
      subMode: "date-calendar",
      calendarSpan: "4-week",
      budgetTier: "₹0",
    });
    expect(fourWeek.calendarItems).toHaveLength(8);

    const twelveMonth = synthesizeDraft({
      ...DEFAULT_TOOL_INPUTS["date-affidavit"],
      subMode: "date-calendar",
      calendarSpan: "12-month",
      dateMode: "long-distance",
    });
    expect(twelveMonth.calendarItems).toHaveLength(12);
    expect(twelveMonth.calendarItems[0].slotLabel).toBe("JAN");
  });

  it("supports Write It Myself blank editable starter mode", () => {
    const blank = createBlankSelfWriteArtifact(DEFAULT_TOOL_INPUTS["love-letter"]);
    expect(blank.draft.title).toContain("Write Your Own");
    expect(blank.draft.paragraphs.length).toBe(2);
  });
});
