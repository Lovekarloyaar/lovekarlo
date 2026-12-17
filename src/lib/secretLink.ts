import {
  compressToEncodedURIComponent,
  decompressFromEncodedURIComponent,
} from "lz-string";
import {
  normalizePaperTheme,
  type EncryptedEnvelopeWrapper,
  type SecretEnvelopePayload,
} from "@/types/lovekarlo";

const HASH_SALT = "lovekarlo-v1-local-pin:";
const PBKDF2_ITERATIONS = 100_000;

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(str: string): Uint8Array {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function sha256Fallback(message: string): string {
  const bytes = new TextEncoder().encode(message);
  const k = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1,
    0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
    0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
    0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
    0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
    0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
    0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
    0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
    0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];
  const h = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c,
    0x1f83d9ab, 0x5be0cd19,
  ];

  const bitLen = bytes.length * 8;
  const withOne = bytes.length + 1;
  const padLen = (64 - ((withOne + 8) % 64)) % 64;
  const padded = new Uint8Array(withOne + padLen + 8);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 4, bitLen >>> 0, false);
  view.setUint32(padded.length - 8, Math.floor(bitLen / 0x100000000), false);

  const w = new Uint32Array(64);
  const rotr = (n: number, x: number) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < padded.length; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(7, w[i - 15]) ^ rotr(18, w[i - 15]) ^ (w[i - 15] >>> 3);
      const s1 = rotr(17, w[i - 2]) ^ rotr(19, w[i - 2]) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (hh + S1 + ch + k[i] + w[i]) >>> 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      hh = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h[0] = (h[0] + a) >>> 0;
    h[1] = (h[1] + b) >>> 0;
    h[2] = (h[2] + c) >>> 0;
    h[3] = (h[3] + d) >>> 0;
    h[4] = (h[4] + e) >>> 0;
    h[5] = (h[5] + f) >>> 0;
    h[6] = (h[6] + g) >>> 0;
    h[7] = (h[7] + hh) >>> 0;
  }

  return h.map((v) => v.toString(16).padStart(8, "0")).join("");
}

export async function hashPasscode(pin: string): Promise<string> {
  const normalized = pin.trim();
  const salted = `${HASH_SALT}${normalized}`;
  if (typeof globalThis.crypto !== "undefined" && globalThis.crypto.subtle) {
    const encoded = new TextEncoder().encode(salted);
    const digest = await globalThis.crypto.subtle.digest("SHA-256", encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  return sha256Fallback(salted);
}

export async function verifyPasscode(pin: string, expectedHash: string): Promise<boolean> {
  const actual = await hashPasscode(pin);
  return actual === expectedHash;
}

async function deriveAesKey(passcode: string, saltBytes: Uint8Array): Promise<CryptoKey> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new Error("Web Crypto API unavailable for AES-GCM encryption.");
  }
  const keyMaterial = await subtle.importKey(
    "raw",
    new TextEncoder().encode(passcode.trim()),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  return subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: saltBytes.buffer.slice(saltBytes.byteOffset, saltBytes.byteOffset + saltBytes.byteLength) as ArrayBuffer,
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

const MAX_TOKEN_LENGTH = 64_000;

export function extractTokenFromHash(hashOrToken: string): string {
  let token = (hashOrToken ?? "").trim();
  if (!token) return "";
  if (token.startsWith("#")) token = token.slice(1);
  if (token.startsWith("e=")) {
    token = token.slice(2);
  } else if (token.includes("e=")) {
    const params = new URLSearchParams(token);
    token = params.get("e") ?? "";
  }
  if (token.length > MAX_TOKEN_LENGTH) return "";
  return token;
}

export function getEnvelopeStorageKey(hashOrToken: string): string {
  const token = extractTokenFromHash(hashOrToken);
  return `lovekarlo_redeemed_${sha256Fallback(token).slice(0, 16)}`;
}

export function encodeEnvelopePayload(payload: SecretEnvelopePayload): string {
  return compressToEncodedURIComponent(JSON.stringify(payload));
}

export async function sealEnvelopePayload(
  payload: SecretEnvelopePayload,
  passcode?: string,
  hint?: string
): Promise<string> {
  const cleanPin = (passcode ?? "").replace(/\D/g, "");
  if (cleanPin.length !== 4) {
    return encodeEnvelopePayload(payload);
  }

  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const aesKey = await deriveAesKey(cleanPin, salt);

  const plaintextBytes = new TextEncoder().encode(JSON.stringify(payload));
  const cipherBuffer = await globalThis.crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv: iv.buffer.slice(iv.byteOffset, iv.byteOffset + iv.byteLength) as ArrayBuffer,
    },
    aesKey,
    plaintextBytes
  );

  const recipientFallback =
    payload.recipientName?.trim() ||
    payload.draft.salutation
      .replace(/^(Hey|To|Before|Dear|Azeez|Mohtarma|Meri pyari)\s+/i, "")
      .replace(/[,:()]/g, "")
      .trim() ||
    "You";

  const wrapper: EncryptedEnvelopeWrapper = {
    v: 2,
    locked: true,
    recipientName: recipientFallback,
    hint: hint?.trim() || undefined,
    salt: toBase64Url(salt),
    iv: toBase64Url(iv),
    ciphertext: toBase64Url(new Uint8Array(cipherBuffer)),
  };

  return compressToEncodedURIComponent(JSON.stringify(wrapper));
}

function safeJsonParse(raw: string): unknown {
  return JSON.parse(raw, (key, value) => {
    if (key === "__proto__" || key === "constructor" || key === "prototype") {
      return undefined;
    }
    return value;
  });
}

function clampText(val: unknown, maxLen = 2000): string {
  return typeof val === "string" ? val.slice(0, maxLen) : "";
}

const VALID_TOOLS = new Set([
  "first-memory",
  "love-letter",
  "date-affidavit",
  "coupon-book",
  "timeline-poster",
  "coffee-questions",
  "mental-load",
  "appreciation-audit",
  "spark-playbook",
  "coop-dates",
  "mixtape-card",
  "retro-frame",
  "alignment-pact",
  "guess-card",
  "heirloom-memento",
]);

const VALID_STAGES = new Set(["crush", "arranged", "dating", "long-distance", "married"]);
const VALID_VOICES = new Set(["natural-hinglish", "poetic-urdu", "clean-english", "witty-banter"]);
const VALID_PAPER_MOODS = new Set(["ivory-linen", "aged-parchment", "warm-parchment", "ink-black"]);

function sanitizeDraft(raw: unknown): SecretEnvelopePayload["draft"] | null {
  if (!raw || typeof raw !== "object") return null;
  const candidate = raw as Partial<SecretEnvelopePayload["draft"]>;
  if (typeof candidate.title !== "string" || !Array.isArray(candidate.paragraphs)) {
    return null;
  }
  return {
    title: clampText(candidate.title, 180),
    date_stamp: clampText(candidate.date_stamp, 140),
    salutation: clampText(candidate.salutation, 160),
    paragraphs: candidate.paragraphs
      .filter((p): p is string => typeof p === "string")
      .slice(0, 12)
      .map((p) => p.slice(0, 2000)),
    sign_off: clampText(candidate.sign_off, 160),
    ...(typeof candidate.postscript === "string"
      ? { postscript: candidate.postscript.slice(0, 320) }
      : {}),
  };
}

function normalizeDecodedPayload(raw: Partial<SecretEnvelopePayload>): SecretEnvelopePayload | null {
  if (
    !raw ||
    typeof raw !== "object" ||
    (raw.v !== 1 && raw.v !== 2) ||
    typeof raw.tool !== "string" ||
    !VALID_TOOLS.has(raw.tool) ||
    typeof raw.format !== "string"
  ) {
    return null;
  }

  const safeDraft = sanitizeDraft(raw.draft);
  if (!safeDraft) return null;

  const safeGeneration =
    raw.generation === "gen-z" || raw.generation === "millennial" || raw.generation === "80s-ashiq"
      ? raw.generation
      : undefined;

  return {
    v: raw.v,
    tool: raw.tool,
    subMode: raw.subMode === "apology-affidavit" ? "apology-affidavit" : "date-calendar",
    format: clampText(raw.format, 40) as SecretEnvelopePayload["format"],
    paperTheme: normalizePaperTheme(raw.paperTheme),
    ...(typeof raw.paperMood === "string" && VALID_PAPER_MOODS.has(raw.paperMood)
      ? { paperMood: raw.paperMood as SecretEnvelopePayload["paperMood"] }
      : {}),
    stage: (typeof raw.stage === "string" && VALID_STAGES.has(raw.stage)
      ? raw.stage
      : "dating") as SecretEnvelopePayload["stage"],
    voice: (typeof raw.voice === "string" && VALID_VOICES.has(raw.voice)
      ? raw.voice
      : "natural-hinglish") as SecretEnvelopePayload["voice"],
    ...(safeGeneration ? { generation: safeGeneration } : {}),
    ...(typeof raw.recipientName === "string" ? { recipientName: clampText(raw.recipientName, 80) } : {}),
    ...(typeof raw.senderName === "string" ? { senderName: clampText(raw.senderName, 80) } : {}),
    ...(typeof raw.pinHash === "string" ? { pinHash: clampText(raw.pinHash, 128) } : {}),
    ...(typeof raw.chapterLabel === "string" ? { chapterLabel: clampText(raw.chapterLabel, 120) } : {}),
    ...(typeof raw.songWhisper === "string" ? { songWhisper: clampText(raw.songWhisper, 200) } : {}),
    ...(typeof raw.deckTitle === "string" ? { deckTitle: clampText(raw.deckTitle, 140) } : {}),
    ...(typeof raw.couponValidity === "string" ? { couponValidity: clampText(raw.couponValidity, 100) } : {}),
    ...(typeof raw.posterSubtitle === "string" ? { posterSubtitle: clampText(raw.posterSubtitle, 160) } : {}),
    ...(typeof raw.moodPreset === "string" ? { moodPreset: clampText(raw.moodPreset, 40) as SecretEnvelopePayload["moodPreset"] } : {}),
    ...(typeof raw.teaser === "string" ? { teaser: clampText(raw.teaser, 160) } : {}),
    draft: safeDraft,
    ...(raw.affidavitMeta && typeof raw.affidavitMeta === "object"
      ? {
          affidavitMeta: {
            serialNumber: clampText(raw.affidavitMeta.serialNumber, 40),
            stampValue: clampText(raw.affidavitMeta.stampValue, 40),
            deponent: clampText(raw.affidavitMeta.deponent, 80),
            recipient: clampText(raw.affidavitMeta.recipient, 80),
            effectiveDate: clampText(raw.affidavitMeta.effectiveDate, 60),
            witness: clampText(raw.affidavitMeta.witness, 80),
            penaltyClause: clampText(raw.affidavitMeta.penaltyClause, 240),
          },
        }
      : {}),
    ...(Array.isArray(raw.calendarItems)
      ? {
          calendarItems: raw.calendarItems.slice(0, 16).map((item, idx) => ({
            id: clampText(item?.id, 40) || `cal-${idx + 1}`,
            slotLabel: clampText(item?.slotLabel, 60),
            title: clampText(item?.title, 140),
            detail: clampText(item?.detail, 300),
            budgetNote: clampText(item?.budgetNote, 60),
            completed: Boolean(item?.completed),
          })),
        }
      : {}),
    ...(Array.isArray(raw.coupons)
      ? {
          coupons: raw.coupons.slice(0, 10).map((c, idx) => ({
            id: clampText(c?.id, 40) || `coupon-${idx + 1}`,
            code: clampText(c?.code, 20),
            title: clampText(c?.title, 120),
            finePrint: clampText(c?.finePrint, 280),
          })),
        }
      : {}),
    ...(Array.isArray(raw.milestones)
      ? {
          milestones: raw.milestones.slice(0, 10).map((m, idx) => ({
            id: clampText(m?.id, 40) || `ms-${idx + 1}`,
            date: clampText(m?.date, 60),
            place: clampText(m?.place, 80),
            title: clampText(m?.title, 120),
            memory: clampText(m?.memory, 320),
          })),
        }
      : {}),
    ...(Array.isArray(raw.letterPack)
      ? {
          letterPack: raw.letterPack
            .slice(0, 6)
            .map((item, idx) => {
              const d = sanitizeDraft(item?.draft);
              return d
                ? {
                    id: clampText(item?.id, 40) || `pack-${idx + 1}`,
                    trigger: clampText(item?.trigger, 140),
                    draft: d,
                  }
                : null;
            })
            .filter((x): x is NonNullable<typeof x> => x !== null),
        }
      : {}),
    ...(Array.isArray(raw.questions)
      ? {
          questions: raw.questions.slice(0, 30).map((q, idx) => ({
            id: clampText(q?.id, 40) || `q-${idx + 1}`,
            deckId: clampText(q?.deckId, 40) as NonNullable<SecretEnvelopePayload["questions"]>[number]["deckId"],
            prompt: clampText(q?.prompt, 320),
            ...(typeof q?.followUp === "string" ? { followUp: clampText(q.followUp, 240) } : {}),
            ...(typeof q?.isCustom === "boolean" ? { isCustom: q.isCustom } : {}),
          })),
        }
      : {}),
    ...(Array.isArray(raw.mentalLoadDuties)
      ? {
          mentalLoadDuties: raw.mentalLoadDuties.slice(0, 8).map((d, idx) => ({
            id: clampText(d?.id, 40) || `ml-${idx + 1}`,
            owner: clampText(d?.owner, 80),
            duty: clampText(d?.duty, 240),
            cadence: clampText(d?.cadence, 80),
          })),
        }
      : {}),
    ...(Array.isArray(raw.appreciationEntries)
      ? {
          appreciationEntries: raw.appreciationEntries.slice(0, 8).map((a, idx) => ({
            id: clampText(a?.id, 40) || `aa-${idx + 1}`,
            notice: clampText(a?.notice, 260),
            impact: clampText(a?.impact, 260),
          })),
        }
      : {}),
    ...(Array.isArray(raw.sparkCards)
      ? {
          sparkCards: raw.sparkCards.slice(0, 6).map((s, idx) => ({
            id: clampText(s?.id, 40) || `sp-${idx + 1}`,
            cueTag: clampText(s?.cueTag, 80),
            opener: clampText(s?.opener, 280),
            whyItWorks: clampText(s?.whyItWorks, 220),
          })),
        }
      : {}),
    ...(Array.isArray(raw.coopActivities)
      ? {
          coopActivities: raw.coopActivities.slice(0, 8).map((c, idx) => ({
            id: clampText(c?.id, 40) || `co-${idx + 1}`,
            modeTag: clampText(c?.modeTag, 60),
            title: clampText(c?.title, 120),
            rule: clampText(c?.rule, 280),
            stakes: clampText(c?.stakes, 180),
          })),
        }
      : {}),
    ...(raw.keepsakeCardData &&
    typeof raw.keepsakeCardData === "object" &&
    Array.isArray(raw.keepsakeCardData.items)
      ? {
          keepsakeCardData: {
            presetId: clampText(raw.keepsakeCardData.presetId, 60) as NonNullable<SecretEnvelopePayload["keepsakeCardData"]>["presetId"],
            badgeLabel: clampText(raw.keepsakeCardData.badgeLabel, 80),
            variantTag: clampText(raw.keepsakeCardData.variantTag, 40) as NonNullable<SecretEnvelopePayload["keepsakeCardData"]>["variantTag"],
            footerStamp: clampText(raw.keepsakeCardData.footerStamp, 180),
            ...(typeof raw.keepsakeCardData.secretAnswerIndex === "number" &&
            Number.isInteger(raw.keepsakeCardData.secretAnswerIndex) &&
            raw.keepsakeCardData.secretAnswerIndex >= 0 &&
            raw.keepsakeCardData.secretAnswerIndex < raw.keepsakeCardData.items.length
              ? { secretAnswerIndex: raw.keepsakeCardData.secretAnswerIndex }
              : {}),
            ...(typeof raw.keepsakeCardData.secretRevealNote === "string"
              ? { secretRevealNote: clampText(raw.keepsakeCardData.secretRevealNote, 300) }
              : {}),
            items: raw.keepsakeCardData.items.slice(0, 8).map((it, idx) => ({
              id: clampText(it?.id, 40) || `item-${idx + 1}`,
              label: clampText(it?.label, 120),
              value: clampText(it?.value, 280),
              ...(typeof it?.meta === "string" ? { meta: clampText(it.meta, 120) } : {}),
            })),
          },
        }
      : {}),
  };
}

export type InspectedEnvelope =
  | { status: "invalid" }
  | { status: "locked"; envelope: EncryptedEnvelopeWrapper }
  | { status: "unlocked"; payload: SecretEnvelopePayload };

export function inspectEnvelopeToken(hashOrToken: string): InspectedEnvelope {
  try {
    const token = extractTokenFromHash(hashOrToken);
    if (!token) return { status: "invalid" };

    const json = decompressFromEncodedURIComponent(token);
    if (!json) return { status: "invalid" };

    const parsed = safeJsonParse(json) as Partial<EncryptedEnvelopeWrapper & SecretEnvelopePayload>;

    if (
      parsed.v === 2 &&
      parsed.locked === true &&
      typeof parsed.salt === "string" &&
      typeof parsed.iv === "string" &&
      typeof parsed.ciphertext === "string"
    ) {
      return {
        status: "locked",
        envelope: {
          v: 2,
          locked: true,
          recipientName: typeof parsed.recipientName === "string" ? parsed.recipientName : "You",
          hint: typeof parsed.hint === "string" ? parsed.hint : undefined,
          salt: parsed.salt,
          iv: parsed.iv,
          ciphertext: parsed.ciphertext,
        },
      };
    }

    const payload = normalizeDecodedPayload(parsed);
    if (!payload) return { status: "invalid" };
    return { status: "unlocked", payload };
  } catch {
    return { status: "invalid" };
  }
}

export async function unlockEnvelopeWithPasscode(
  envelope: EncryptedEnvelopeWrapper,
  passcode: string
): Promise<SecretEnvelopePayload | null> {
  try {
    const salt = fromBase64Url(envelope.salt);
    const iv = fromBase64Url(envelope.iv);
    const ciphertext = fromBase64Url(envelope.ciphertext);
    const aesKey = await deriveAesKey(passcode, salt);

    const plainBuffer = await globalThis.crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: iv.buffer.slice(iv.byteOffset, iv.byteOffset + iv.byteLength) as ArrayBuffer,
      },
      aesKey,
      ciphertext.buffer.slice(
        ciphertext.byteOffset,
        ciphertext.byteOffset + ciphertext.byteLength
      ) as ArrayBuffer
    );

    const parsed = safeJsonParse(new TextDecoder().decode(plainBuffer)) as Partial<SecretEnvelopePayload>;
    return normalizeDecodedPayload(parsed);
  } catch {
    return null;
  }
}

export function decodeEnvelopePayload(hashOrToken: string): SecretEnvelopePayload | null {
  const inspected = inspectEnvelopeToken(hashOrToken);
  if (inspected.status === "unlocked") return inspected.payload;
  return null;
}

export function buildSecretUrl(origin: string, payload: SecretEnvelopePayload): string {
  const cleanOrigin = origin.replace(/\/+$/, "");
  const encoded = encodeEnvelopePayload(payload);
  return `${cleanOrigin}/open#e=${encoded}`;
}

export async function buildSealedSecretUrl(
  origin: string,
  payload: SecretEnvelopePayload,
  passcode?: string,
  hint?: string
): Promise<string> {
  const cleanOrigin = origin.replace(/\/+$/, "");
  const encoded = await sealEnvelopePayload(payload, passcode, hint);
  return `${cleanOrigin}/open#e=${encoded}`;
}
