import { describe, expect, it } from "vitest";
import { synthesizeDraft } from "@/lib/draftSynthesizer";
import { decodeEnvelopePayload, encodeEnvelopePayload } from "@/lib/secretLink";
import { TRUST_STRIP_SAMPLES } from "@/lib/samples";
import { FORMAT_LABELS, TOOL_META, type SecretEnvelopePayload } from "@/types/lovekarlo";

describe("Love Karlo stationery formats & sample integration", () => {
  it("validates every sample maps cleanly to a tool and format", () => {
    expect(TRUST_STRIP_SAMPLES).toHaveLength(3);

    for (const sample of TRUST_STRIP_SAMPLES) {
      const toolMeta = TOOL_META[sample.tool];
      expect(toolMeta).toBeDefined();
      expect(toolMeta.formats.some((f) => f.id === sample.format)).toBe(true);
      expect(FORMAT_LABELS[sample.format]).toBeTruthy();

      const payload: SecretEnvelopePayload = {
        v: 2,
        tool: sample.tool,
        subMode: sample.subMode,
        format: sample.format,
        paperTheme: sample.paperTheme,
        stage: sample.inputs.stage,
        voice: sample.inputs.voice,
        draft: sample.draft,
        affidavitMeta: sample.affidavitMeta,
      };
      const encoded = encodeEnvelopePayload(payload);
      const decoded = decodeEnvelopePayload(`#e=${encoded}`);
      expect(decoded?.draft.title).toBe(sample.draft.title);
    }
  });

  it("produces clean generated drafts that round-trip with wine-noir theme", () => {
    const sample = TRUST_STRIP_SAMPLES[0];
    const generated = synthesizeDraft(sample.inputs, 0);
    const payload: SecretEnvelopePayload = {
      v: 2,
      tool: sample.inputs.tool,
      subMode: sample.inputs.subMode,
      format: "book-page",
      paperTheme: "wine-noir",
      stage: sample.inputs.stage,
      voice: sample.inputs.voice,
      draft: generated.draft,
    };

    const decoded = decodeEnvelopePayload(encodeEnvelopePayload(payload));
    expect(decoded?.paperTheme).toBe("wine-noir");
    expect(decoded?.format).toBe("book-page");
    expect(decoded?.draft.paragraphs.length).toBeGreaterThanOrEqual(2);
  });
});
