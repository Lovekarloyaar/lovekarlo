import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "@/app/api/generate/route";
import { ISHQ_MOOD_PRESETS, MEMORY_SPARK_PRESETS, TIMELINE_PRESETS, type IshqMoodId } from "@/data/ishqMoods";
import {
  getTimelineInitials,
  syncCoupleNamesInDraft,
  syncCoupleNamesInPack,
  synthesizeDraft,
} from "@/lib/draftSynthesizer";
import { assertAntiCringe } from "@/lib/promptEngine";
import { DEFAULT_TOOL_INPUTS } from "@/lib/samples";
import { decodeEnvelopePayload, encodeEnvelopePayload } from "@/lib/secretLink";
import type { SecretEnvelopePayload, StudioInputsState, TimelineMilestone } from "@/types/lovekarlo";

describe("Full Romantic Pass contracts", () => {
  it("provides 5 minimal-input Ishq mood presets with song whispers & clean shayari", () => {
    const moodIds: IshqMoodId[] = [
      "barsaat-chai",
      "pehli-nazar",
      "nok-jhok",
      "chaandni-raat",
      "hamesha-saathiya",
    ];
    for (const id of moodIds) {
      const preset = ISHQ_MOOD_PRESETS[id];
      expect(preset).toBeDefined();
      expect(preset.songWhisper.length).toBeGreaterThan(8);
      expect(preset.envelopes).toHaveLength(4);
      for (const env of preset.envelopes) {
        expect(() =>
          assertAntiCringe({
            title: env.trigger,
            date_stamp: preset.label,
            salutation: "Hey Tara,",
            paragraphs: env.paragraphs,
            sign_off: "— Aarav",
            postscript: env.postscript,
          })
        ).not.toThrow();
      }
    }
  });

  it("crafts a complete 4-envelope Open When pack from only 2 names + 1 mood tap", () => {
    const minimalInputs: StudioInputsState = {
      ...DEFAULT_TOOL_INPUTS["love-letter"],
      sender: "Vivaan",
      recipient: "Zoya",
      letterPackMode: "pack",
      moodPreset: "chaandni-raat",
      occasionOrTrigger: "",
      appreciateOne: "",
      appreciateTwo: "",
      recentMemory: "",
    };

    const artifact = synthesizeDraft(minimalInputs, 0);
    expect(artifact.letterPack).toHaveLength(4);
    expect(artifact.songWhisper).toContain("♪");
    for (const env of artifact.letterPack ?? []) {
      expect(env.draft.salutation).toContain("Zoya");
      expect(env.draft.sign_off).toContain("Vivaan");
      expect(() => assertAntiCringe(env.draft)).not.toThrow();
    }
  });

  it("updates couple names live across drafts & packs without overwriting custom body text", () => {
    const customDraft = {
      title: "Midnight Note",
      date_stamp: "Mumbai • Chaandni",
      salutation: "Hey Kabir,",
      paragraphs: ["Our exact hand-edited secret paragraph about Juhu Beach."],
      sign_off: "Tumhaari, Ananya",
      postscript: "P.S. Meet me near Gate 3.",
    };

    const updated = syncCoupleNamesInDraft(customDraft, "Ananya", "Kabir", "Meera", "Rohan");
    expect(updated.salutation).toBe("Hey Rohan,");
    expect(updated.sign_off).toBe("Tumhaari, Meera");
    expect(updated.paragraphs[0]).toBe("Our exact hand-edited secret paragraph about Juhu Beach.");

    const pack = syncCoupleNamesInPack(
      [{ id: "pack-1", trigger: "Open when you miss me", draft: customDraft }],
      "Ananya",
      "Kabir",
      "Meera",
      "Rohan"
    );
    expect(pack[0].draft.salutation).toBe("Hey Rohan,");
    expect(pack[0].draft.sign_off).toBe("Tumhaari, Meera");
    expect(getTimelineInitials("Aarav & Diya", "Meera", "Rohan")).toBe("AD");
  });

  it("preserves user milestones when /api/generate timeline falls back offline", async () => {
    const prevKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    const customMilestones: TimelineMilestone[] = [
      { id: "m1", date: "Feb 2025", place: "Jaipur", title: "Hawa Mahal Coffee", memory: "You stole the window seat." },
      { id: "m2", date: "May 2025", place: "Udaipur", title: "Pichola Boat Ride", memory: "Sunset chai on the pier." },
      { id: "m3", date: "Aug 2025", place: "Pune", title: "Monsoon Drive", memory: "Old Jagjit Singh songs on repeat." },
      { id: "m4", date: "Nov 2025", place: "Mumbai", title: "Diwali Terrace", memory: "First home-cooked halwa." },
    ];

    try {
      const req = new NextRequest("http://localhost:3005/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inputs: DEFAULT_TOOL_INPUTS["timeline-poster"],
          milestones: customMilestones,
          variantIndex: 1,
        }),
      });

      const res = await POST(req);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.milestones[0].place).toBe("Jaipur");
      expect(data.milestones[0].title).toBe("Hawa Mahal Coffee");
    } finally {
      if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
    }
  });

  it("round-trips songWhisper, deckTitle, and question-deck payloads in Secret Links", () => {
    const payload: SecretEnvelopePayload = {
      v: 2,
      tool: "coffee-questions",
      subMode: "apology-affidavit",
      format: "question-deck",
      paperTheme: "wine-noir",
      stage: "arranged",
      voice: "natural-hinglish",
      senderName: "Aarav",
      recipientName: "Tara",
      songWhisper: "♪ Lag Jaa Gale — Lata Mangeshkar",
      deckTitle: "Rab Ne Bana Di Jodi: Beyond Biodata",
      draft: {
        title: "25 Questions Over Chai & Coffee",
        date_stamp: "Aarav × Tara",
        salutation: "Across the table",
        paragraphs: ["Tap a card together."],
        sign_off: "Love Karlo",
      },
      questions: [{ id: "q1", deckId: "arranged-courtship", prompt: "First chai memory?" }],
    };

    const decoded = decodeEnvelopePayload(encodeEnvelopePayload(payload));
    expect(decoded?.format).toBe("question-deck");
    expect(decoded?.songWhisper).toBe("♪ Lag Jaa Gale — Lata Mangeshkar");
    expect(decoded?.deckTitle).toBe("Rab Ne Bana Di Jodi: Beyond Biodata");
    expect(decoded?.questions).toHaveLength(1);
  });

  it("changes single-note love letter content immediately when switching moodPreset even with a whisper", () => {
    const baseSingle: StudioInputsState = {
      ...DEFAULT_TOOL_INPUTS["love-letter"],
      sender: "Aarav",
      recipient: "Diya",
      letterPackMode: "single",
      moodPreset: "pehli-nazar",
      recentMemory: "the yellow kurta at Gate 3",
      occasionOrTrigger: "",
    };

    const p1 = synthesizeDraft(baseSingle, 0);
    const p2 = synthesizeDraft({ ...baseSingle, moodPreset: "chaandni-raat" }, 0);
    expect(p1.songWhisper).toContain("Pehla Nasha");
    expect(p2.songWhisper).toContain("Veer-Zaara");
    expect(p1.draft.paragraphs.join(" ")).not.toBe(p2.draft.paragraphs.join(" "));
    expect(p2.draft.paragraphs.join(" ")).toContain("the yellow kurta at Gate 3");
  });

  it("provides paired visualDetail for Memory Sparks and 1-tap Timeline presets", () => {
    for (const spark of MEMORY_SPARK_PRESETS) {
      expect(spark.visualDetail.length).toBeGreaterThan(5);
    }
    expect(TIMELINE_PRESETS.length).toBeGreaterThanOrEqual(3);
    for (const preset of TIMELINE_PRESETS) {
      expect(preset.milestones.length).toBeGreaterThanOrEqual(4);
    }
  });
});
