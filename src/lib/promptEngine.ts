import { ROMANCE_STAGES_BY_SLUG } from "@/data/romanceStages";
import type {
  DraftContent,
  GenerationVibe,
  RelationshipStage,
  RomanceStageSlug,
  VoiceStyle,
} from "@/types/lovekarlo";

export const BANNED_PHRASES = [
  "tapestry",
  "ethereal",
  "symphony",
  "intertwined",
  "my darling",
  "dearest",
  "forever and always",
  "destiny brought us",
  "stars aligned",
  "butterflies in my stomach",
  "ocean of love",
  "small, unscripted moments",
] as const;

export const STAGE_CALIBRATION_RULES: Record<RelationshipStage, string> = {
  crush:
    "Crush Stage: Let the Pehli Nazar flutter shine through—Kuch Kuch Hota Hai butterflies, noticing every smile, teasing gently, and sneaking in a soft sher.",
  arranged:
    "Arranged-to-Love Stage: Blend warm respect with classic Rab Ne Bana Di Jodi / Vivah charm—small moments of comfort, blushing over chai, and looking forward to growing close.",
  dating:
    "Dating Stage: Full Jab We Met & DDLJ energy—monsoon drives, 'palat' glances, old Bollywood playlists, shared samosas, and unapologetic pyaar.",
  "long-distance":
    "Long-Distance Stage: Classic Veer-Zaara devotion across miles—looking at the same chaand, late-night calls, missed hugs, and counting down to the next airport/station reunion.",
  married:
    "Married Stage: Cozy Saathiya domestic romance—sindoor evenings, kitchen slow dances before chai boils over, and loving every ordinary day together.",
};

export const VOICE_CALIBRATION_RULES: Record<VoiceStyle, string> = {
  "clean-english":
    "Clean English: Warm, expressive, deeply romantic Indian storytelling—use vivid nostalgic imagery, Bollywood cinema references, and gentle emotional depth.",
  "natural-hinglish":
    "Natural Hinglish: Write like true Indian dil-ki-baat—English woven naturally with Hindi/Urdu romance (yaar, sach bataun, sukoon, ishq, dil, chaandni, khwahish, bas tum) and light shayari.",
  "poetic-urdu":
    "Poetic / Urdu-Infused: Rich ghazal and shayari soul (chaandni, guftagu, sukoon, mohabbat, ishq, dastaan, lamha)—write lines that read like classic poetry meant to be saved forever.",
  "witty-banter":
    "Witty / Banter Mode: Playful Bollywood nok-jhok (Geet & Aditya style)—affectionate roasting, filmi drama, and unmistakable pyaar hidden right behind every joke.",
};

export const GENERATION_CALIBRATION_RULES: Record<GenerationVibe, string> = {
  "gen-z":
    "Gen Z Voice: Use effortless urban Hinglish & Gen Z intimacy—green flags, soft launches, pookie warmth, 2 AM voice notes, Spotify Blends, iced coffee runs, Anuv Jain lyrics, zero awkward formality.",
  millennial:
    "Millennial Voice: Capture 2000s–2010s Bollywood nostalgia—Jab We Met train banter, YJHD dreams, KK & Pritam playlists on wired earphones, 100-SMS nights, Orkut scraps, and cutting chai talks.",
  "80s-ashiq":
    "80s Ke Aashiq Voice: Write like golden 1980s Yash Chopra / QSQT / Chandni cinema—respectful Aap/Huzoor adab, inland khat tucked inside books, dried rose petals, Kishore Da melodies, cassette Side-A nostalgia, and classic shayari.",
};

export interface MasterPromptParams {
  artifactType: string;
  stage: RelationshipStage;
  voice: VoiceStyle;
  generation?: GenerationVibe;
  wordCount: number;
  isAffidavit?: boolean;
  stageSlug?: RomanceStageSlug;
  stageToneRule?: string;
  longDistanceContext?: boolean;
}

export function buildMasterSystemPrompt(params: MasterPromptParams): string {
  const stageRule = STAGE_CALIBRATION_RULES[params.stage];
  const voiceRule = VOICE_CALIBRATION_RULES[params.voice];
  const generationRule = params.generation
    ? `\n- ${GENERATION_CALIBRATION_RULES[params.generation]}`
    : "";
  const stageConfig = params.stageSlug
    ? ROMANCE_STAGES_BY_SLUG[params.stageSlug]
    : undefined;
  const resolvedToneRule = params.stageToneRule?.trim() || stageConfig?.aiToneRule;
  const chapterLine = resolvedToneRule
    ? `\n- Stage Chapter Calibration (${stageConfig ? `${stageConfig.numeral}. ${stageConfig.title}` : params.stageSlug}): ${resolvedToneRule}`
    : "";
  const ldLine = params.longDistanceContext
    ? "\n- Long-Distance Mode Active: Ground emotion in physical distance, time zones, calls, or awaiting the next reunion without cliché."
    : "";
  const affidavitRule = params.isAffidavit
    ? "\n- Apology Affidavit Mode: Strictly mock-legal Indian stamp-paper humor from start to finish—zero sentimental filler lines."
    : "";

  return `ROLE:
You are a deeply romantic Indian poet, shayar, and Bollywood screenwriter at heart. You craft personal romantic keepsakes that make boys and girls blush, smile, and feel like the lead of their own classic Hindi love story.

ROMANTIC STORYTELLING GUIDELINES:
1. Ground every piece in the user's specific inputs (places, clothes, food, mishaps) while elevating them with unmistakable Indian romance, classic film references (DDLJ, Kuch Kuch Hota Hai, Jab We Met, Veer-Zaara, Yeh Jawaani Hai Deewani), sher-o-shayari, and warm Dil-Se affection.
2. STRICTLY AVOID THESE TIRED WESTERN WORDS: ${BANNED_PHRASES.map((p) => `"${p}"`).join(", ")}.
3. Use soulful imagery (chaandni, barsaat, cutting chai, train-window breezes, gajra, old Kishore/Arijit playlists, palat moments) whenever it brings emotional magic.
4. Let shayari or romantic Hindi/Urdu lines glow naturally where appropriate so the keepsake feels unforgettable and heartfelt.

LAYER 1 CALIBRATION:
- ${stageRule}
- ${voiceRule}${generationRule}${chapterLine}${ldLine}${affidavitRule}

CALIBRATION FOR THIS REQUEST:
- Artifact Type: ${params.artifactType}
- Relationship Stage: ${params.stage}
- Language & Voice: ${params.voice}
- Length Target: ${params.wordCount} words

OUTPUT FORMAT:
Return ONLY valid JSON with these exact keys so the stationery layout can render it directly:
{
  "title": "Short evocative headline (3-6 words)",
  "date_stamp": "Formatted date or location line",
  "salutation": "Natural opening (e.g., 'Hey Meera,' or 'To the girl in the yellow kurta,')",
  "paragraphs": ["Paragraph 1", "Paragraph 2", "Paragraph 3"],
  "sign_off": "Warm closing line + sender name",
  "postscript": "Optional 1-line witty or tender P.S. referencing a tiny detail"
}`;
}

export interface UserPromptParams {
  artifactType: string;
  sender: string;
  recipient: string;
  milestone: string;
  placeAndTime: string;
  details: string[];
  insideJoke?: string;
}

export function buildUserPrompt(params: UserPromptParams): string {
  const cleanDetails = params.details.map((d) => d.trim()).filter(Boolean);

  const lines = [
    `Create a ${params.artifactType} using ONLY these real details:`,
    `- People: From ${params.sender.trim() || "Me"} to ${params.recipient.trim() || "You"}`,
    `- Milestone/Occasion: ${params.milestone.trim() || "A quiet turning point"}`,
    `- Setting: ${params.placeAndTime.trim() || "Somewhere we lingered too long"}`,
    `- Anchoring Details/Keywords: ${cleanDetails.length > 0 ? cleanDetails.join(", ") : "a shared cup of coffee"}`,
  ];

  if (params.insideJoke?.trim()) {
    lines.push(`- Song or Inside Joke: ${params.insideJoke.trim()}`);
  }

  return lines.join("\n");
}

export function findBannedPhrases(text: string): string[] {
  const lower = text.toLowerCase();
  return BANNED_PHRASES.filter((phrase) => {
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`\\b${escaped}\\b`, "i").test(lower);
  });
}

export function assertAntiCringe(draft: DraftContent): void {
  const combined = [
    draft.title,
    draft.date_stamp,
    draft.salutation,
    ...draft.paragraphs,
    draft.sign_off,
    draft.postscript ?? "",
  ].join("\n");

  const hits = findBannedPhrases(combined);
  if (hits.length > 0) {
    throw new Error(`Anti-cringe violation: found banned phrases (${hits.join(", ")})`);
  }
}
