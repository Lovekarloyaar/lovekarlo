import { describe, expect, it } from "vitest";
import {
  ROMANCE_STAGES,
  buildStageStudioHref,
  getRomanceStage,
} from "@/data/romanceStages";
import { buildMasterSystemPrompt } from "@/lib/promptEngine";
import { synthesizeDraft } from "@/lib/draftSynthesizer";
import { DEFAULT_TOOL_INPUTS } from "@/lib/samples";
import { PAPER_MOOD_META, normalizePaperMood } from "@/types/lovekarlo";

describe("6-Stage Romance Sky Configuration & Stage Routing", () => {
  it("defines 6 chronological stages with Roman numerals I..VI and responsive coordinates", () => {
    expect(ROMANCE_STAGES).toHaveLength(6);
    expect(ROMANCE_STAGES.map((s) => s.numeral)).toEqual(["I", "II", "III", "IV", "V", "VI"]);
    expect(ROMANCE_STAGES.map((s) => s.slug)).toEqual([
      "the-spark",
      "dating",
      "first-year",
      "proposal",
      "marriage",
      "lifetime",
    ]);

    for (const stage of ROMANCE_STAGES) {
      expect(stage.coordinates.desktop.x).toBeGreaterThan(0);
      expect(stage.coordinates.desktop.x).toBeLessThan(100);
      expect(stage.coordinates.desktop.y).toBeGreaterThan(0);
      expect(stage.coordinates.desktop.y).toBeLessThan(100);
      expect(stage.coordinates.mobile.x).toBeGreaterThan(0);
      expect(stage.coordinates.mobile.x).toBeLessThan(100);
      expect(stage.coordinates.mobile.y).toBeGreaterThan(0);
      expect(stage.coordinates.mobile.y).toBeLessThan(100);
      expect(stage.highlightedTools.length).toBeGreaterThanOrEqual(2);
      expect(PAPER_MOOD_META[stage.defaultPaperMood]).toBeDefined();
    }
  });

  it("builds studio deep-links preserving stage, paper mood, and long-distance context", () => {
    const proposal = getRomanceStage("proposal");
    expect(proposal).not.toBeNull();
    const href = buildStageStudioHref({
      stage: proposal!,
      rec: proposal!.highlightedTools[0],
      longDistance: true,
    });
    expect(href).toContain("tool=love-letter");
    expect(href).toContain("stage=proposal");
    expect(href).toContain("mood=ink-black");
    expect(href).toContain("ld=1");
    expect(href).toContain("letterLength=full");
    expect(normalizePaperMood("aged-parchment")).toBe("aged-parchment");
    expect(normalizePaperMood("unknown")).toBeUndefined();
  });

  it("injects stage chapter tone rules and long-distance calibration into promptEngine & fallback", () => {
    const stage = getRomanceStage("the-spark")!;
    const sys = buildMasterSystemPrompt({
      artifactType: "Love Letter",
      stage: "arranged",
      voice: "witty-banter",
      wordCount: 120,
      stageSlug: stage.slug,
      stageToneRule: stage.aiToneRule,
      longDistanceContext: true,
    });

    expect(sys).toContain("The Spark");
    expect(sys).toContain(stage.aiToneRule);
    expect(sys).toContain("Long-Distance Mode Active");

    const draft = synthesizeDraft(
      {
        ...DEFAULT_TOOL_INPUTS["love-letter"],
        stageSlug: "proposal",
        stageToneRule: getRomanceStage("proposal")!.aiToneRule,
        longDistanceContext: true,
      },
      0
    );
    expect(draft.draft.paragraphs.join(" ")).toContain("Two cities right now");
  });
});
