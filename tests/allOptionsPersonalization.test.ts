import { describe, expect, it } from "vitest";
import { synthesizeDraft } from "@/lib/draftSynthesizer";
import { assertAntiCringe } from "@/lib/promptEngine";
import { TOOL_REACTIVE_FIELDS, hasReactiveOptionChanged } from "@/lib/personalizationHelpers";
import { DEFAULT_TOOL_INPUTS } from "@/lib/samples";
import type {
  GenerationVibe,
  RelationshipStage,
  StudioInputsState,
  VoiceStyle,
} from "@/types/lovekarlo";

describe("All options across all 7 keepsakes personalize outputs", () => {
  const voices: VoiceStyle[] = [
    "clean-english",
    "natural-hinglish",
    "poetic-urdu",
    "witty-banter",
  ];
  const stages: RelationshipStage[] = [
    "crush",
    "arranged",
    "dating",
    "long-distance",
    "married",
  ];
  const generations: GenerationVibe[] = ["gen-z", "millennial", "80s-ashiq"];

  it("personalizes first-memory across all 4 voices even with generation active, and tracks insideJoke", () => {
    const outputs = voices.map((voice) => {
      const res = synthesizeDraft(
        {
          ...DEFAULT_TOOL_INPUTS["first-memory"],
          generation: "gen-z",
          voice,
        },
        0
      );
      expect(() => assertAntiCringe(res.draft)).not.toThrow();
      expect(res.draft.paragraphs.join(" ")).toContain("yellow kurta");
      return res.draft.paragraphs.join(" ");
    });
    expect(new Set(outputs).size).toBe(4);

    const withJoke = synthesizeDraft(
      {
        ...DEFAULT_TOOL_INPUTS["first-memory"],
        generation: "gen-z",
        insideJoke: "stealing extra kaju katli from dessert tray",
      },
      0
    );
    expect(withJoke.draft.paragraphs.join(" ")).toContain("kaju katli");
  });

  it("personalizes mood-preset love-letter across voices, stages, letterLength, and occasion", () => {
    const base: StudioInputsState = {
      ...DEFAULT_TOOL_INPUTS["love-letter"],
      letterPackMode: "single",
      moodPreset: "barsaat-chai",
      generation: "gen-z",
      recentMemory: "",
    };

    const byVoice = voices.map((voice) => {
      const res = synthesizeDraft({ ...base, voice }, 0);
      expect(() => assertAntiCringe(res.draft)).not.toThrow();
      return `${res.draft.paragraphs.join(" ")} | ${res.draft.sign_off}`;
    });
    expect(new Set(byVoice).size).toBe(4);

    const byStage = stages.map((stage) => {
      const res = synthesizeDraft({ ...base, stage }, 0);
      expect(() => assertAntiCringe(res.draft)).not.toThrow();
      return `${res.draft.date_stamp} | ${res.draft.paragraphs.join(" ")}`;
    });
    expect(new Set(byStage).size).toBe(5);

    const shortRes = synthesizeDraft({ ...base, letterLength: "short" }, 0);
    const fullRes = synthesizeDraft({ ...base, letterLength: "full" }, 0);
    expect(fullRes.draft.paragraphs.join(" ").length).toBeGreaterThan(
      shortRes.draft.paragraphs.join(" ").length
    );

    const occasionRes = synthesizeDraft(
      { ...base, occasionOrTrigger: "Before Your Midnight Flight" },
      0
    );
    expect(occasionRes.draft.title).toBe("Before Your Midnight Flight");
    expect(occasionRes.draft.paragraphs[0]).toContain("Before Your Midnight Flight");
  });

  it("personalizes date-calendar by budgetTier, long-distance mode, and cityVibe interests even with generation active", () => {
    const baseCal: StudioInputsState = {
      ...DEFAULT_TOOL_INPUTS["date-affidavit"],
      subMode: "date-calendar",
      generation: "millennial",
      dateMode: "in-person",
    };

    const freeDates = synthesizeDraft({ ...baseCal, budgetTier: "₹0" }, 0);
    const splurgeDates = synthesizeDraft({ ...baseCal, budgetTier: "₹2000+" }, 0);
    expect(freeDates.calendarItems[0].budgetNote).toBe("₹0");
    expect(splurgeDates.calendarItems[0].budgetNote).toBe("₹2000+");
    expect(freeDates.calendarItems[0].title).not.toBe(splurgeDates.calendarItems[0].title);

    const ldDates = synthesizeDraft(
      { ...baseCal, dateMode: "long-distance", budgetTier: "₹500" },
      0
    );
    expect(ldDates.draft.date_stamp).toContain("Long-Distance");
    expect(ldDates.calendarItems[0].title).not.toBe(freeDates.calendarItems[0].title);

    const cityRes = synthesizeDraft(
      { ...baseCal, cityVibe: "Pune — Irani bun maska & rain drives" },
      0
    );
    expect(cityRes.draft.title).toContain("Pune");
    expect(cityRes.draft.paragraphs[0]).toContain("Irani bun maska & rain drives");
  });

  it("personalizes apology-affidavit across all 4 voices and 5 stages with zero heart tokens", () => {
    const byVoice = voices.map((voice) => {
      const res = synthesizeDraft(
        {
          ...DEFAULT_TOOL_INPUTS["date-affidavit"],
          subMode: "apology-affidavit",
          voice,
        },
        0
      );
      expect(() => assertAntiCringe(res.draft)).not.toThrow();
      expect(res.draft.paragraphs.join(" ").toLowerCase()).not.toContain("heart");
      return res.draft.paragraphs.join(" ");
    });
    expect(new Set(byVoice).size).toBe(4);

    const byStage = stages.map((stage) => {
      const res = synthesizeDraft(
        {
          ...DEFAULT_TOOL_INPUTS["date-affidavit"],
          subMode: "apology-affidavit",
          stage,
          voice: "natural-hinglish",
        },
        1
      );
      expect(() => assertAntiCringe(res.draft)).not.toThrow();
      expect(res.draft.paragraphs.join(" ").toLowerCase()).not.toContain("heart");
      return `${res.draft.date_stamp} | ${res.draft.paragraphs[1]}`;
    });
    expect(new Set(byStage).size).toBe(5);
  });

  it("personalizes coupon-book across stages, counts (6 vs 8), voices, and couponInsideJokes", () => {
    const byStage = stages.map((stage) => {
      const res = synthesizeDraft(
        {
          ...DEFAULT_TOOL_INPUTS["coupon-book"],
          generation: "millennial",
          couponInsideJokes: "",
          stage,
        },
        0
      );
      expect(res.coupons).toHaveLength(6);
      return (res.coupons ?? []).map((c) => c.title).join("|");
    });
    expect(new Set(byStage).size).toBe(5);

    const eight = synthesizeDraft(
      { ...DEFAULT_TOOL_INPUTS["coupon-book"], couponCount: 8 },
      0
    );
    expect(eight.coupons).toHaveLength(8);

    const joked = synthesizeDraft(
      {
        ...DEFAULT_TOOL_INPUTS["coupon-book"],
        stage: "married",
        generation: "gen-z",
        couponInsideJokes: "Masala Dosa, Midnight Chai",
      },
      0
    );
    expect((joked.coupons ?? []).map((c) => c.title).join(" ")).toContain("Masala Dosa");
    expect((joked.coupons ?? []).map((c) => c.title).join(" ")).toContain("Midnight Chai");
  });

  it("personalizes timeline-poster milestones across stages and generations", () => {
    const stageFingerprints = stages.map((stage) => {
      const res = synthesizeDraft(
        {
          ...DEFAULT_TOOL_INPUTS["timeline-poster"],
          generation: "millennial",
          stage,
        },
        0
      );
      return (res.milestones ?? []).map((m) => m.title).join("|");
    });
    expect(new Set(stageFingerprints).size).toBe(5);

    const genFingerprints = generations.map((generation) => {
      const res = synthesizeDraft(
        {
          ...DEFAULT_TOOL_INPUTS["timeline-poster"],
          stage: "long-distance",
          generation,
        },
        0
      );
      return (res.milestones ?? []).map((m) => `${m.title}:${m.memory}`).join("|");
    });
    expect(new Set(genFingerprints).size).toBe(3);
  });

  it("personalizes coffee-questions cards (including mid-deck cards) across generations and stages", () => {
    const card5ByGen = generations.map((generation) => {
      const res = synthesizeDraft(
        { ...DEFAULT_TOOL_INPUTS["coffee-questions"], generation, stage: "dating" },
        0
      );
      return res.questions?.[4]?.prompt ?? "";
    });
    expect(new Set(card5ByGen).size).toBe(3);

    const followUpsByStage = stages.map((stage) => {
      const res = synthesizeDraft(
        { ...DEFAULT_TOOL_INPUTS["coffee-questions"], generation: "gen-z", stage },
        0
      );
      return res.questions?.[3]?.followUp ?? "";
    });
    expect(new Set(followUpsByStage).size).toBe(5);
  });

  it("detects every tool-specific reactive option change cleanly", () => {
    const memBase = DEFAULT_TOOL_INPUTS["first-memory"];
    expect(
      hasReactiveOptionChanged(
        memBase,
        { ...memBase, insideJoke: "changed joke" },
        TOOL_REACTIVE_FIELDS["first-memory"]
      )
    ).toBe(true);

    const cpBase = DEFAULT_TOOL_INPUTS["coupon-book"];
    expect(
      hasReactiveOptionChanged(
        cpBase,
        { ...cpBase, couponInsideJokes: "new joke" },
        TOOL_REACTIVE_FIELDS["coupon-book"]
      )
    ).toBe(true);

    const affBase = DEFAULT_TOOL_INPUTS["date-affidavit"];
    expect(
      hasReactiveOptionChanged(
        affBase,
        { ...affBase, witnessName: "Masala Chai" },
        TOOL_REACTIVE_FIELDS["date-affidavit"]
      )
    ).toBe(true);
  });
});
