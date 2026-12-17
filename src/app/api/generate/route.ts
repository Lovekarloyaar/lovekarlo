import { NextRequest, NextResponse } from "next/server";
import {
  buildBespokeQuestionsFallback,
  buildCustomCouponsFallback,
  polishMilestonesFallback,
  synthesizeDraft,
} from "@/lib/draftSynthesizer";
import {
  BANNED_PHRASES,
  GENERATION_CALIBRATION_RULES,
  buildMasterSystemPrompt,
  buildUserPrompt,
  findBannedPhrases,
} from "@/lib/promptEngine";
import {
  STAGE_LABELS,
  TOOL_META,
  VOICE_LABELS,
  type CoffeeQuestion,
  type CouponItem,
  type DraftContent,
  type LetterPackItem,
  type RelationshipStage,
  type StudioInputsState,
  type TimelineMilestone,
  type VoiceStyle,
} from "@/types/lovekarlo";

const RATE_LIMIT_MAX = 15;
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;
const MAX_BODY_BYTES = 24_576;
const MAX_FIELD_LEN = 500;
const MAX_TRACKED_IPS = 2000;
const ALLOWED_ACTIONS = new Set([
  "draft",
  "coupons",
  "polish-timeline",
  "bespoke-questions",
  "letter-pack",
]);
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  if (ipHits.size >= MAX_TRACKED_IPS) {
    ipHits.forEach((timestamps: number[], key: string) => {
      const valid = timestamps.filter((ts: number) => now - ts < RATE_LIMIT_WINDOW_MS);
      if (valid.length === 0) ipHits.delete(key);
      else ipHits.set(key, valid);
    });
    if (ipHits.size >= MAX_TRACKED_IPS) {
      const oldestKey = ipHits.keys().next().value;
      if (oldestKey) ipHits.delete(oldestKey);
    }
  }
  const recent = (ipHits.get(ip) ?? []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  return false;
}

function getClientIp(req: NextRequest): string {
  const cfIp = req.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return "local";
}

function clampString(val: unknown, fallback = "", max = MAX_FIELD_LEN): string {
  if (typeof val !== "string") return fallback;
  return val.slice(0, max);
}

function noStoreJson(payload: unknown, init?: ResponseInit) {
  return NextResponse.json(payload, {
    ...init,
    headers: {
      ...(init?.headers ?? {}),
      "Cache-Control": "no-store",
    },
  });
}

function sanitizeInputs(raw: StudioInputsState): StudioInputsState {
  const safeStage: RelationshipStage =
    typeof raw.stage === "string" && Object.prototype.hasOwnProperty.call(STAGE_LABELS, raw.stage)
      ? (raw.stage as RelationshipStage)
      : "dating";
  const safeVoice: VoiceStyle =
    typeof raw.voice === "string" && Object.prototype.hasOwnProperty.call(VOICE_LABELS, raw.voice)
      ? (raw.voice as VoiceStyle)
      : "natural-hinglish";
  return {
    ...raw,
    stage: safeStage,
    voice: safeVoice,
    subMode: raw.subMode === "apology-affidavit" ? "apology-affidavit" : "date-calendar",
    sender: clampString(raw.sender, "", 80),
    recipient: clampString(raw.recipient, "", 80),
    girlName: raw.girlName ? clampString(raw.girlName, "", 80) : undefined,
    boyName: raw.boyName ? clampString(raw.boyName, "", 80) : undefined,
    senderRole: raw.senderRole === "girl" ? "girl" : "boy",
    milestone: clampString(raw.milestone, ""),
    placeAndTime: clampString(raw.placeAndTime, ""),
    visualDetail: clampString(raw.visualDetail, ""),
    tinyMoment: clampString(raw.tinyMoment, ""),
    insideJoke: clampString(raw.insideJoke, ""),
    occasionOrTrigger: clampString(raw.occasionOrTrigger, ""),
    appreciateOne: clampString(raw.appreciateOne, ""),
    appreciateTwo: clampString(raw.appreciateTwo, ""),
    recentMemory: clampString(raw.recentMemory, ""),
    cityVibe: clampString(raw.cityVibe, ""),
    sharedInterests: clampString(raw.sharedInterests, ""),
    whatMessedUp: clampString(raw.whatMessedUp, ""),
    funnyPenalty: clampString(raw.funnyPenalty, ""),
    effectiveDate: clampString(raw.effectiveDate, ""),
    witnessName: clampString(raw.witnessName, ""),
    couponValidity: clampString(raw.couponValidity, ""),
    couponInsideJokes: clampString(raw.couponInsideJokes, ""),
    posterTitle: clampString(raw.posterTitle, ""),
    posterYears: clampString(raw.posterYears, ""),
    questionCueOne: clampString(raw.questionCueOne, ""),
    questionCueTwo: clampString(raw.questionCueTwo, ""),
    mentalLoadFocus: raw.mentalLoadFocus ? clampString(raw.mentalLoadFocus, "", 240) : undefined,
    appreciationFocus: raw.appreciationFocus ? clampString(raw.appreciationFocus, "", 240) : undefined,
    sparkFocus: raw.sparkFocus ? clampString(raw.sparkFocus, "", 240) : undefined,
    coopActivityFocus: raw.coopActivityFocus ? clampString(raw.coopActivityFocus, "", 240) : undefined,
    blueprintFocus: raw.blueprintFocus ? clampString(raw.blueprintFocus, "", 240) : undefined,
    stageToneRule: raw.stageToneRule ? clampString(raw.stageToneRule, "", 400) : undefined,
    generation:
      raw.generation === "gen-z" || raw.generation === "millennial" || raw.generation === "80s-ashiq"
        ? raw.generation
        : undefined,
  };
}

function isValidDraftJson(obj: unknown): obj is DraftContent {
  if (!obj || typeof obj !== "object") return false;
  const candidate = obj as Partial<DraftContent>;
  return (
    typeof candidate.title === "string" &&
    candidate.title.trim().length > 0 &&
    typeof candidate.date_stamp === "string" &&
    typeof candidate.salutation === "string" &&
    Array.isArray(candidate.paragraphs) &&
    candidate.paragraphs.length > 0 &&
    candidate.paragraphs.every((p) => typeof p === "string" && p.trim().length > 0) &&
    typeof candidate.sign_off === "string"
  );
}

async function callGeminiJson(
  apiKey: string,
  systemPrompt: string,
  userPrompt: string,
  maxTokens = 550,
  temperature = 0.75
): Promise<unknown | null> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const geminiRes = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(12_000),
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        maxOutputTokens: maxTokens,
        temperature,
      },
    }),
  });

  if (!geminiRes.ok) return null;
  const data = await geminiRes.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (typeof rawText !== "string") return null;
  try {
    return JSON.parse(rawText);
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  let body: {
    inputs?: StudioInputsState;
    variantIndex?: number;
    action?: "draft" | "coupons" | "polish-timeline" | "bespoke-questions" | "letter-pack";
    milestones?: TimelineMilestone[];
    packTriggers?: string[];
  } | null = null;

  let rawBody = "";
  try {
    rawBody = await req.text();
    if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "Payload too large" }, { status: 413 });
    }
    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }

  const rawInputs = body?.inputs;
  const variantIndex =
    typeof body?.variantIndex === "number" && Number.isFinite(body.variantIndex)
      ? Math.max(0, Math.min(20, Math.floor(body.variantIndex)))
      : 0;
  const action = body?.action ?? "draft";

  if (
    !rawInputs ||
    typeof rawInputs !== "object" ||
    typeof rawInputs.tool !== "string" ||
    !Object.prototype.hasOwnProperty.call(TOOL_META, rawInputs.tool) ||
    !ALLOWED_ACTIONS.has(action)
  ) {
    return NextResponse.json({ error: "Invalid or missing studio inputs" }, { status: 400 });
  }

  const inputs = sanitizeInputs(rawInputs);
  const safeMilestones = Array.isArray(body?.milestones)
    ? body.milestones.slice(0, 8).map((m) => ({
        id: clampString(m?.id, "ms", 40),
        date: clampString(m?.date, "", 60),
        place: clampString(m?.place, "", 80),
        title: clampString(m?.title, "", 120),
        memory: clampString(m?.memory, "", 280),
      }))
    : undefined;
  const safePackTriggers = Array.isArray(body?.packTriggers)
    ? body.packTriggers.slice(0, 5).map((t) => clampString(t, "Open When", 140))
    : undefined;

  const baseFallback = synthesizeDraft(inputs, variantIndex);
  const customMilestones =
    safeMilestones && safeMilestones.length > 0
      ? safeMilestones
      : baseFallback.milestones;
  const fallback =
    inputs.tool === "timeline-poster" && customMilestones
      ? { ...baseFallback, milestones: customMilestones }
      : baseFallback;

  const clientIp = getClientIp(req);
  if (isRateLimited(clientIp)) {
    return NextResponse.json(
      { ...fallback, source: "fallback", rateLimited: true },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    if (action === "polish-timeline" && safeMilestones) {
      return NextResponse.json(
        {
          milestones: polishMilestonesFallback(safeMilestones),
          source: "fallback",
        },
        { headers: { "Cache-Control": "no-store" } }
      );
    }
    if (action === "bespoke-questions") {
      return NextResponse.json(
        {
          questions: buildBespokeQuestionsFallback(inputs),
          source: "fallback",
        },
        { headers: { "Cache-Control": "no-store" } }
      );
    }
    if (action === "coupons") {
      return NextResponse.json(
        {
          coupons: buildCustomCouponsFallback(inputs, variantIndex),
          draft: fallback.draft,
          source: "fallback",
        },
        { headers: { "Cache-Control": "no-store" } }
      );
    }
    return NextResponse.json(
      { ...fallback, source: "fallback" },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const bannedLine = BANNED_PHRASES.map((p) => `"${p}"`).join(", ");
  const genHint = inputs.generation
    ? ` Generation Vibe: ${GENERATION_CALIBRATION_RULES[inputs.generation]}`
    : "";

  try {
    // ACTION: CUSTOM COUPON BOOK
    if (action === "coupons" || inputs.tool === "coupon-book") {
      const count = inputs.couponCount === 8 ? 8 : 6;
      const stageRuleHint = inputs.stageToneRule
        ? ` Stage Tone: ${inputs.stageToneRule}`
        : "";
      const ldHint = inputs.longDistanceContext
        ? " Keep coupons practical across long distance."
        : "";
      const sys = `You write playful, deeply personal Indian couple coupons. No clichés. Never use ${bannedLine}.${stageRuleHint}${genHint}${ldHint} Return JSON: { "coupons": [{ "title": "3-6 words", "finePrint": "1 witty grounded sentence" }] } with exactly ${count} coupons.`;
      const usr = `Stage: ${inputs.stage}, Voice: ${inputs.voice}, From ${inputs.sender} to ${inputs.recipient}. Inside jokes/cues: ${inputs.couponInsideJokes || "chai, late drives, lazy Sundays"}.`;
      const parsed = (await callGeminiJson(apiKey, sys, usr, 650, 0.8)) as {
        coupons?: Array<{ title?: string; finePrint?: string }>;
      } | null;

      if (parsed?.coupons && Array.isArray(parsed.coupons) && parsed.coupons.length >= 4) {
        const mapped: CouponItem[] = parsed.coupons.slice(0, count).map((c, idx) => ({
          id: `coupon-${idx + 1}`,
          code: `NO. ${String(idx + 1).padStart(2, "0")}`,
          title: (c.title ?? "Personal Favour").trim(),
          finePrint: (c.finePrint ?? "Redeemable on demand with zero sighs.").trim(),
        }));
        if (findBannedPhrases(JSON.stringify(mapped)).length === 0) {
          return noStoreJson({ ...fallback, coupons: mapped, source: "gemini" });
        }
      }
      return noStoreJson({ ...fallback, source: "fallback" });
    }

    // ACTION: POLISH TIMELINE CAPTIONS
    if (action === "polish-timeline" && safeMilestones) {
      const stageRuleHint = inputs.stageToneRule
        ? ` Follow Stage Tone: ${inputs.stageToneRule}`
        : "";
      const sys = `You are an editorial museum curator tightening rough relationship timeline notes into crisp 1-line captions. Preserve EVERY date, city, and specific detail.${stageRuleHint}${genHint} Never use ${bannedLine}. Return JSON: { "milestones": [{ "id": "...", "date": "...", "place": "...", "title": "2-5 words", "memory": "1 crisp sentence" }] }.`;
      const usr = `Polish these milestones in a ${inputs.voice} voice:\n${JSON.stringify(safeMilestones)}`;
      const parsed = (await callGeminiJson(apiKey, sys, usr, 650, 0.6)) as {
        milestones?: TimelineMilestone[];
      } | null;

      if (parsed?.milestones && Array.isArray(parsed.milestones) && parsed.milestones.length > 0) {
        if (findBannedPhrases(JSON.stringify(parsed.milestones)).length === 0) {
          return noStoreJson({ milestones: parsed.milestones, source: "gemini" });
        }
      }
      return noStoreJson({
        milestones: polishMilestonesFallback(safeMilestones),
        source: "fallback",
      });
    }

    // ACTION: BESPOKE 5 COFFEE QUESTIONS
    if (action === "bespoke-questions") {
      const stageRuleHint = inputs.stageToneRule
        ? ` Follow Stage Tone: ${inputs.stageToneRule}`
        : "";
      const ldHint = inputs.longDistanceContext
        ? " Tailor prompts nicely for late-night video calls / long distance."
        : "";
      const sys = `Write 5 sharp, warm, non-cheesy Indian conversation card questions for two people over coffee.${stageRuleHint}${genHint}${ldHint} Never use ${bannedLine}. Return JSON: { "questions": [{ "prompt": "1-2 sentences", "followUp": "optional short nudge" }] }.`;
      const usr = `Stage: ${inputs.stage}, Voice: ${inputs.voice}, Deck: ${inputs.questionDeck}. Cue 1: ${inputs.questionCueOne}. Cue 2: ${inputs.questionCueTwo}.`;
      const parsed = (await callGeminiJson(apiKey, sys, usr, 550, 0.8)) as {
        questions?: Array<{ prompt?: string; followUp?: string }>;
      } | null;

      if (parsed?.questions && Array.isArray(parsed.questions) && parsed.questions.length > 0) {
        const customQs: CoffeeQuestion[] = parsed.questions.slice(0, 5).map((q, idx) => ({
          id: `custom-q-${idx + 1}`,
          deckId: inputs.questionDeck,
          isCustom: true,
          prompt: (q.prompt ?? "What's something small you noticed today?").trim(),
          followUp: q.followUp?.trim() || undefined,
        }));
        if (findBannedPhrases(JSON.stringify(customQs)).length === 0) {
          return noStoreJson({ questions: customQs, source: "gemini" });
        }
      }
      return noStoreJson({
        questions: buildBespokeQuestionsFallback(inputs),
        source: "fallback",
      });
    }

    // ACTION: OPEN WHEN LETTER PACK (3-5 LETTERS)
    if (action === "letter-pack" && safePackTriggers) {
      const triggers = safePackTriggers;
      const sys =
        buildMasterSystemPrompt({
          artifactType: "Open When Letter Pack",
          stage: inputs.stage,
          voice: inputs.voice,
          wordCount: 95,
          stageSlug: inputs.stageSlug,
          stageToneRule: inputs.stageToneRule,
          longDistanceContext: inputs.longDistanceContext,
          generation: inputs.generation,
        }) +
        `\nIMPORTANT: Return JSON { "letters": [{ "trigger": "...", "draft": { "title": "...", "date_stamp": "...", "salutation": "...", "paragraphs": ["...", "..."], "sign_off": "...", "postscript": "..." } }] } for all ${triggers.length} triggers.`;

      const moodHint = inputs.moodPreset ? ` Mood: ${inputs.moodPreset}.` : "";
      const usr = `People: From ${inputs.sender} to ${inputs.recipient}.${moodHint} Appreciate: ${inputs.appreciateOne}; ${inputs.appreciateTwo}. Memory: ${inputs.recentMemory || "shared chai and midnight laughter"}. Triggers: ${triggers.join(" | ")}`;
      const parsed = (await callGeminiJson(apiKey, sys, usr, 1100, 0.75)) as {
        letters?: Array<{ trigger?: string; draft?: DraftContent }>;
      } | null;

      if (parsed?.letters && Array.isArray(parsed.letters) && parsed.letters.length > 0) {
        const pack: LetterPackItem[] = parsed.letters.slice(0, 5).map((item, idx) => ({
          id: `pack-${idx + 1}`,
          trigger: (item.trigger ?? triggers[idx] ?? "Open When").trim(),
          draft: isValidDraftJson(item.draft)
            ? item.draft
            : fallback.letterPack?.[idx]?.draft ?? fallback.draft,
        }));
        if (findBannedPhrases(JSON.stringify(pack)).length === 0) {
          return noStoreJson({
            ...fallback,
            draft: pack[0].draft,
            letterPack: pack,
            source: "gemini",
          });
        }
      }
      return noStoreJson({ ...fallback, source: "fallback" });
    }

    // DEFAULT ACTION: SINGLE ARTIFACT DRAFT
    const isAffidavit =
      inputs.tool === "date-affidavit" && inputs.subMode === "apology-affidavit";
    const isCalendar =
      inputs.tool === "date-affidavit" && inputs.subMode === "date-calendar";

    const artifactType = isAffidavit
      ? "₹100 Stamp-Paper Apology Affidavit"
      : isCalendar
        ? "Date Calendar Ledger Intro"
        : TOOL_META[inputs.tool].title;

    const systemPrompt = buildMasterSystemPrompt({
      artifactType,
      stage: inputs.stage,
      voice: inputs.voice,
      wordCount: inputs.letterLength === "full" ? 220 : 120,
      isAffidavit,
      stageSlug: inputs.stageSlug,
      stageToneRule: inputs.stageToneRule,
      longDistanceContext: inputs.longDistanceContext,
      generation: inputs.generation,
    });

    const userPrompt = buildUserPrompt({
      artifactType,
      sender: inputs.sender,
      recipient: inputs.recipient,
      milestone: isAffidavit
        ? inputs.whatMessedUp
        : isCalendar
          ? `${inputs.calendarSpan} date plan (${inputs.budgetTier}, ${inputs.dateMode})`
          : inputs.milestone || inputs.occasionOrTrigger,
      placeAndTime: isAffidavit
        ? inputs.effectiveDate
        : isCalendar
          ? inputs.cityVibe
          : inputs.placeAndTime || inputs.recentMemory,
      details: isAffidavit
        ? [inputs.whatMessedUp, inputs.funnyPenalty, `Witness: ${inputs.witnessName || "Chai"}`]
        : isCalendar
          ? [inputs.sharedInterests, inputs.budgetTier, inputs.dateMode]
          : inputs.tool === "mental-load"
            ? [inputs.mentalLoadFocus ?? "Shared groceries, bills, and planning ownership"]
            : inputs.tool === "appreciation-audit"
              ? [inputs.appreciationFocus ?? "Quiet daily errands, patience, and unseen effort"]
              : inputs.tool === "spark-playbook"
                ? [inputs.sparkFocus ?? "Playful photo hooks, dry-text rescues, and first coffee bridges"]
                : inputs.tool === "coop-dates"
                  ? [inputs.coopActivityFocus ?? "Side-by-side bookstore swaps and app mini-games"]
                  : inputs.blueprintFocus
                    ? [inputs.blueprintFocus]
                    : [
                  inputs.visualDetail,
                  inputs.tinyMoment,
                  inputs.appreciateOne,
                  inputs.appreciateTwo,
                  inputs.recentMemory,
                  inputs.moodPreset ? `Mood: ${inputs.moodPreset}` : "",
                ],
      insideJoke: inputs.insideJoke,
    });

    const parsed = await callGeminiJson(
      apiKey,
      systemPrompt,
      userPrompt,
      550,
      variantIndex > 0 ? 0.9 : 0.72
    );

    if (!isValidDraftJson(parsed)) {
      return noStoreJson({ ...fallback, source: "fallback" });
    }

    const joined = [
      parsed.title,
      parsed.date_stamp,
      parsed.salutation,
      ...parsed.paragraphs,
      parsed.sign_off,
      parsed.postscript ?? "",
    ].join("\n");

    if (findBannedPhrases(joined).length > 0) {
      return noStoreJson({ ...fallback, source: "fallback" });
    }

    return noStoreJson({
      draft: {
        title: parsed.title.trim(),
        date_stamp: parsed.date_stamp.trim(),
        salutation: parsed.salutation.trim(),
        paragraphs: parsed.paragraphs.map((p) => p.trim()),
        sign_off: parsed.sign_off.trim(),
        postscript: parsed.postscript?.trim() || undefined,
      },
      calendarItems: fallback.calendarItems,
      affidavitMeta: fallback.affidavitMeta,
      milestones: fallback.milestones,
      mentalLoadDuties: fallback.mentalLoadDuties,
      appreciationEntries: fallback.appreciationEntries,
      sparkCards: fallback.sparkCards,
      coopActivities: fallback.coopActivities,
      keepsakeCardData: fallback.keepsakeCardData,
      songWhisper: fallback.songWhisper,
      source: "gemini",
    });
  } catch {
    return noStoreJson({ ...fallback, source: "fallback" });
  }
}
