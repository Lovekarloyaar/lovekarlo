import { describe, expect, it } from "vitest";
import { COFFEE_QUESTIONS, QUESTION_DECK_META } from "@/data/coffeeQuestions";
import { INDIAN_DATE_IDEAS, getSwapDateIdea } from "@/data/indianDateIdeas";
import { buildDefaultCoupons } from "@/data/couponPresets";
import { synthesizeDraft } from "@/lib/draftSynthesizer";
import { DEFAULT_TOOL_INPUTS } from "@/lib/samples";
import type { QuestionDeckId } from "@/types/lovekarlo";

describe("Love Karlo Phase 2 banks and studio generators", () => {
  it("provides 60+ grounded Indian date ideas and cycles cleanly on swap", () => {
    expect(INDIAN_DATE_IDEAS.length).toBeGreaterThanOrEqual(60);

    const swapped = getSwapDateIdea({
      mode: "in-person",
      budget: "₹500",
      currentTitle: "Cutting Chai & Bun Maska Run",
    });
    expect(swapped.title).not.toBe("Cutting Chai & Bun Maska Run");
    expect(swapped.mode).toBe("in-person");
  });

  it("provides 200 Indian coffee & dating-app questions across 8 decks", () => {
    expect(COFFEE_QUESTIONS.length).toBeGreaterThanOrEqual(200);
    const decks = Object.keys(QUESTION_DECK_META) as QuestionDeckId[];
    expect(decks).toHaveLength(8);

    for (const deck of decks) {
      const count = COFFEE_QUESTIONS.filter((q) => q.deckId === deck).length;
      expect(count).toBeGreaterThanOrEqual(25);
    }
  });

  it("builds 6 or 8 coupons, timeline milestones, and Open When packs cleanly", () => {
    expect(buildDefaultCoupons(6)).toHaveLength(6);
    expect(buildDefaultCoupons(8)).toHaveLength(8);

    const couponArtifact = synthesizeDraft({
      ...DEFAULT_TOOL_INPUTS["coupon-book"],
      couponCount: 8,
    });
    expect(couponArtifact.coupons).toHaveLength(8);

    const timelineArtifact = synthesizeDraft(DEFAULT_TOOL_INPUTS["timeline-poster"]);
    expect(timelineArtifact.milestones?.length).toBeGreaterThanOrEqual(4);

    const packArtifact = synthesizeDraft({
      ...DEFAULT_TOOL_INPUTS["love-letter"],
      letterPackMode: "pack",
    });
    expect(packArtifact.letterPack?.length).toBeGreaterThanOrEqual(3);
  });
});
