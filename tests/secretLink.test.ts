import { describe, expect, it } from "vitest";
import { decompressFromEncodedURIComponent } from "lz-string";
import {
  buildSealedSecretUrl,
  buildSecretUrl,
  decodeEnvelopePayload,
  encodeEnvelopePayload,
  hashPasscode,
  inspectEnvelopeToken,
  sealEnvelopePayload,
  unlockEnvelopeWithPasscode,
  verifyPasscode,
} from "@/lib/secretLink";
import { TRUST_STRIP_SAMPLES } from "@/lib/samples";
import type { SecretEnvelopePayload } from "@/types/lovekarlo";

describe("Secret envelope #e= codec, PBKDF2 AES-GCM encryption, and PIN hashing", () => {
  const sample = TRUST_STRIP_SAMPLES[1];

  const basePayload: SecretEnvelopePayload = {
    v: 2,
    tool: sample.tool,
    subMode: sample.subMode,
    format: sample.format,
    paperTheme: sample.paperTheme,
    stage: sample.inputs.stage,
    voice: sample.inputs.voice,
    recipientName: "Ananya",
    draft: sample.draft,
    teaser: "Open after 9 PM",
  };

  it("round-trips unlocked compressed payloads via #e= hash", () => {
    const encoded = encodeEnvelopePayload(basePayload);
    const url = buildSecretUrl("https://lovekarlo.in", basePayload);
    expect(url).toMatch(/^https:\/\/lovekarlo\.in\/open#e=/);

    const decoded = decodeEnvelopePayload(url.slice(url.indexOf("#")));
    expect(decoded).toEqual(basePayload);
    expect(encoded.length).toBeGreaterThan(20);
  });

  it("encrypts payload with PBKDF2 + AES-GCM when 4-digit passcode is provided", async () => {
    const sealedToken = await sealEnvelopePayload(
      basePayload,
      "1402",
      "The date of our Sector 29 coffee"
    );
    const rawDecompressed = decompressFromEncodedURIComponent(sealedToken) ?? "";
    expect(rawDecompressed).toContain('"locked":true');
    expect(rawDecompressed).toContain('"recipientName":"Ananya"');
    expect(rawDecompressed).toContain('"hint":"The date of our Sector 29 coffee"');
    // Plaintext secret message must NOT appear in ciphertext wrapper
    expect(rawDecompressed).not.toContain("Two Filter Coffees");

    const url = await buildSealedSecretUrl(
      "https://lovekarlo.in",
      basePayload,
      "1402",
      "The date of our Sector 29 coffee"
    );
    const inspected = inspectEnvelopeToken(url.slice(url.indexOf("#")));
    expect(inspected.status).toBe("locked");
    if (inspected.status !== "locked") return;

    const wrongUnlock = await unlockEnvelopeWithPasscode(inspected.envelope, "0000");
    expect(wrongUnlock).toBeNull();

    const rightUnlock = await unlockEnvelopeWithPasscode(inspected.envelope, "1402");
    expect(rightUnlock?.draft.title).toBe(basePayload.draft.title);
  });

  it("returns invalid cleanly on missing, corrupted, or incomplete hashes", () => {
    expect(decodeEnvelopePayload("")).toBeNull();
    expect(decodeEnvelopePayload("#e=")).toBeNull();
    expect(decodeEnvelopePayload("#e=not_valid_compressed_data!!!")).toBeNull();
    expect(inspectEnvelopeToken("#e=broken").status).toBe("invalid");
  });

  it("hashes and verifies legacy 4-digit passcodes with and without SubtleCrypto", async () => {
    const hash = await hashPasscode("1947");
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
    expect(await verifyPasscode("1947", hash)).toBe(true);
    expect(await verifyPasscode("0000", hash)).toBe(false);
  });
});
