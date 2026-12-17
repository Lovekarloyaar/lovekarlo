import type {
  AffidavitSubMode,
  BlueprintPresetId,
  GenerationVibe,
  LetterLength,
  LetterPackMode,
  PaperMood,
  QuestionDeckId,
  RelationshipStage,
  RomanceStageSlug,
  StationeryFormat,
  ToolId,
  VoiceStyle,
} from "@/types/lovekarlo";

export interface NormalizedHotspotCoord {
  x: number;
  y: number;
  radius: number;
}

export interface StageToolRecommendation {
  id: string;
  romanIndex: string;
  tool: ToolId;
  title: string;
  description: string;
  noteTag?: string;
  subMode?: AffidavitSubMode;
  packMode?: LetterPackMode;
  letterLength?: LetterLength;
  voice?: VoiceStyle;
  format?: StationeryFormat;
  deckId?: QuestionDeckId;
  presetKey?: BlueprintPresetId;
}

export interface RomanceStageConfig {
  slug: RomanceStageSlug;
  numeral: "I" | "II" | "III" | "IV" | "V" | "VI";
  title: string;
  subtitle: string;
  shayari: string;
  shayariTag: string;
  stageContextNote: string;
  defaultPaperMood: PaperMood;
  defaultStudioStage: RelationshipStage;
  defaultVoice: VoiceStyle;
  aiToneRule: string;
  floatDurationSec: number;
  coordinates: {
    desktop: NormalizedHotspotCoord;
    mobile: NormalizedHotspotCoord;
  };
  highlightedTools: StageToolRecommendation[];
}

export const ROMANCE_STAGES: RomanceStageConfig[] = [
  {
    slug: "the-spark",
    numeral: "I",
    title: "The Spark",
    subtitle: "Pehli nazar ka jaadu — kuch kuch hota hai",
    shayari:
      "“Tum paas aaye, yun muskuraaye... tumne na jaane kya sapne dikhaaye.”",
    shayariTag: "Pehli Nazar · Filmy Ishq",
    stageContextNote: "Pehli Nazar",
    defaultPaperMood: "ivory-linen",
    defaultStudioStage: "arranged",
    defaultVoice: "natural-hinglish",
    aiToneRule:
      "Rich Indian romance full of Kuch Kuch Hota Hai butterflies, charming flirting, pehli nazar blush, Bollywood warmth, and soft shayari.",
    floatDurationSec: 4.2,
    coordinates: {
      desktop: { x: 24.48, y: 31.94, radius: 4.5 },
      mobile: { x: 24.48, y: 31.94, radius: 5.8 },
    },
    highlightedTools: [
      {
        id: "spark-questions",
        romanIndex: "i",
        tool: "coffee-questions",
        title: "25 Questions Over Chai & Coffee",
        description:
          "Dil ki baatein, cute Bollywood debates, and 'kya aap bhi wahi soch rahe ho?' prompts over garma-garam chai.",
        noteTag: "Pehli Mulaqat Deck",
      },
      {
        id: "spark-letter",
        romanIndex: "ii",
        tool: "love-letter",
        title: "Pehla Ishara · Love Note",
        description:
          "Slip them a charming DDLJ-meets-Jab-We-Met note with playful shayari that makes them blush and re-read twice.",
        noteTag: "Short Filmy Note",
        packMode: "single",
        letterLength: "short",
        voice: "natural-hinglish",
      },
    ],
  },
  {
    slug: "dating",
    numeral: "II",
    title: "Dating",
    subtitle: "Baarish, long drives aur palat ke dekhna",
    shayari:
      "“Agar woh tumse pyaar karti hai toh palat ke zaroor dekhegi... palat, palat, palat!”",
    shayariTag: "Dilwale Dulhania Le Jayenge",
    stageContextNote: "Ishq Wala Love",
    defaultPaperMood: "ivory-linen",
    defaultStudioStage: "dating",
    defaultVoice: "natural-hinglish",
    aiToneRule:
      "Expressive filmy romance overflowing with monsoon drives, palat moments, stolen glances, soulful Urdu shayari, and heart-fluttering warmth.",
    floatDurationSec: 5.1,
    coordinates: {
      desktop: { x: 42.93, y: 38.67, radius: 4.1 },
      mobile: { x: 42.93, y: 38.67, radius: 5.5 },
    },
    highlightedTools: [
      {
        id: "dating-memory",
        romanIndex: "i",
        tool: "first-memory",
        title: 'The "Pehli Mulaqat" Storyteller',
        description:
          "Turn your yellow kurta rains, Marine Drive winds, and Raj-Simran train moments into a timeless romantic keepsake page.",
        noteTag: "Aashiqana Gazette & Book Page",
      },
      {
        id: "dating-calendar",
        romanIndex: "ii",
        tool: "date-affidavit",
        title: "Aashiqon Ka Date Calendar",
        description:
          "Monsoon bhutta drives, candlelit terrace chai, old Hindi songs, and Shah Rukh arms-open promises across every week.",
        noteTag: "60+ Filmy Date Ideas",
        subMode: "date-calendar",
      },
    ],
  },
  {
    slug: "first-year",
    numeral: "III",
    title: "The First Year",
    subtitle: "Nok-jhok, roothna-manana aur beshumar pyaar",
    shayari:
      "“Narazgi chahe kitni bhi gehri ho, tumhari ek muskaan aur ek cup chai sab pighla deti hai.”",
    shayariTag: "Roothna & Manana",
    stageContextNote: "Nok-Jhok & Ishq",
    defaultPaperMood: "warm-parchment",
    defaultStudioStage: "dating",
    defaultVoice: "witty-banter",
    aiToneRule:
      "Playful Bollywood nok-jhok, loving teasing, heartfelt apologies, and cozy Indian couple rituals full of warmth.",
    floatDurationSec: 4.7,
    coordinates: {
      desktop: { x: 49.9, y: 16.94, radius: 4.6 },
      mobile: { x: 49.9, y: 16.94, radius: 5.8 },
    },
    highlightedTools: [
      {
        id: "first-year-affidavit",
        romanIndex: "i",
        tool: "date-affidavit",
        title: "₹100 Pyaar-Bhara Apology Affidavit",
        description:
          "Roothi hui jaan ko manane ke liye—settle sweet fights with a ₹100 stamp-paper bond, gajra fines, and ice-cream bribes.",
        noteTag: "Dilwale Apology Bond",
        subMode: "apology-affidavit",
      },
      {
        id: "first-year-coupons",
        romanIndex: "ii",
        tool: "coupon-book",
        title: "Dil-Se Couple Coupon Book",
        description:
          "Redeemable love tickets for 2 AM Maggi, 'tum jo bolo wohi movie', forehead kisses, and zero-ego hugs on demand.",
        noteTag: "Mohabbat Vouchers",
      },
      {
        id: "first-year-memory",
        romanIndex: "iii",
        tool: "first-memory",
        title: 'The "Hamari Kahani" Storyteller',
        description:
          "Celebrate the silly fight that ended in laughter inside your very own Yash Raj romantic collector's page.",
        noteTag: "Ishq Front-Page",
      },
    ],
  },
  {
    slug: "proposal",
    numeral: "IV",
    title: "The Proposal",
    subtitle: "Agar tum saath ho — toh har safar poora hai",
    shayari:
      "“Tere bina zindagi se koi shikwa toh nahi... par tere saath har pal jannat se kam bhi nahi.”",
    shayariTag: "Izhaar-e-Mohabbat",
    stageContextNote: "Dil Se Hamesha",
    defaultPaperMood: "ink-black",
    defaultStudioStage: "dating",
    defaultVoice: "poetic-urdu",
    aiToneRule:
      "Deeply passionate, cinematic Yash Chopra / Veer-Zaara romance packed with Urdu shayari, breathless devotion, and timeless love confessions.",
    floatDurationSec: 5.8,
    coordinates: {
      desktop: { x: 55.83, y: 32.22, radius: 4.4 },
      mobile: { x: 55.83, y: 32.22, radius: 5.6 },
    },
    highlightedTools: [
      {
        id: "proposal-letter",
        romanIndex: "i",
        tool: "love-letter",
        title: "Izhaar-e-Mohabbat Letter",
        description:
          "Pour your whole dil onto dark ink & gold foil—the kind of confession written under chaandni skies that brings happy tears.",
        noteTag: "Grand Romantic Confession",
        packMode: "single",
        letterLength: "full",
        voice: "poetic-urdu",
      },
      {
        id: "proposal-timeline",
        romanIndex: "ii",
        tool: "timeline-poster",
        title: "Hamari Dastaan Timeline Poster",
        description:
          "Map every train station, coffee corner, and late-night 'ghar pahunch ke call karna' that led to this eternal yes.",
        noteTag: "Golden Journey Print",
      },
    ],
  },
  {
    slug: "marriage",
    numeral: "V",
    title: "Marriage",
    subtitle: "Subah ki chai, sindoor shaamein aur hamesha tum",
    shayari:
      "“Rab ne bana di jodi — tumhaare saath har aam din bhi kisi tyohaar se kam nahi lagta.”",
    shayariTag: "Saathiya · Ghar & Sukoon",
    stageContextNote: "Rab Ne Bana Di Jodi",
    defaultPaperMood: "aged-parchment",
    defaultStudioStage: "married",
    defaultVoice: "poetic-urdu",
    aiToneRule:
      "Warm, affectionate Saathiya romance celebrating sindoor evenings, kitchen slow dances, morning chai rituals, and soulful shayari.",
    floatDurationSec: 4.5,
    coordinates: {
      desktop: { x: 59.27, y: 13.51, radius: 4.4 },
      mobile: { x: 59.27, y: 13.51, radius: 5.6 },
    },
    highlightedTools: [
      {
        id: "marriage-open-when",
        romanIndex: "i",
        tool: "love-letter",
        title: '"Open When..." Khwaab Pack',
        description:
          "Wax-sealed envelopes of love for tiring workdays, rainy evenings apart, or quiet mornings when words hold like an embrace.",
        noteTag: "Pyaar Ke Lifafe (3–5)",
        packMode: "pack",
        letterLength: "short",
      },
      {
        id: "marriage-calendar",
        romanIndex: "ii",
        tool: "date-affidavit",
        title: "Chaandni & Chai Date Calendar",
        description:
          "Keep romance alive like a golden-era film: kitchen slow dances, midnight kulfi runs, and terrace gaze sessions.",
        noteTag: "Everyday Romance Plan",
        subMode: "date-calendar",
      },
      {
        id: "marriage-coupons",
        romanIndex: "iii",
        tool: "coupon-book",
        title: "Ghar-Wala Ishq Coupon Book",
        description:
          "Sweet promises for lazy Sunday breakfasts in bed, tired-evening head massages, and spontaneous chaat outings.",
        noteTag: "Dil-Se Favours",
      },
    ],
  },
  {
    slug: "lifetime",
    numeral: "VI",
    title: "Lifetime Romance",
    subtitle: "Har janam, har saawan — sirf tum",
    shayari:
      "“Jab tak hai jaan, yeh haath nahi chhootega — umr bhar is dil mein sirf tumhara naam goonjega.”",
    shayariTag: "Veer-Zaara · Amar Prem",
    stageContextNote: "Janam-Janam Ka Saath",
    defaultPaperMood: "aged-parchment",
    defaultStudioStage: "married",
    defaultVoice: "poetic-urdu",
    aiToneRule:
      "Deep, poetic Veer-Zaara devotion across decades, rich with shayari, nostalgia, silver-hair tenderness, and eternal love.",
    floatDurationSec: 5.4,
    coordinates: {
      desktop: { x: 74.57, y: 8.25, radius: 4.8 },
      mobile: { x: 74.57, y: 8.25, radius: 5.8 },
    },
    highlightedTools: [
      {
        id: "lifetime-gazette",
        romanIndex: "i",
        tool: "first-memory",
        title: "Collector's Amar Prem Gazette",
        description:
          "Turn decades of monsoon evenings, gray-hair teasing, and lifelong ishq into a collector's front-page newspaper of your love.",
        noteTag: "Vintage Collector's Gazette",
        format: "vintage-gazette",
      },
      {
        id: "lifetime-timeline",
        romanIndex: "ii",
        tool: "timeline-poster",
        title: "Janam-Janam Timeline Poster",
        description:
          "Frame every home, every city, and every golden chapter of a love story that grew deeper with every passing saawan.",
        noteTag: "Heirloom Archival Print",
      },
      {
        id: "lifetime-letter",
        romanIndex: "iii",
        tool: "love-letter",
        title: "Legacy Love Letter",
        description:
          "A heartfelt, shayari-soaked love letter celebrating years of togetherness and choosing each other all over again.",
        noteTag: "Hamesha Wali Chitti",
        packMode: "single",
        letterLength: "full",
        voice: "poetic-urdu",
      },
    ],
  },
];

export const ROMANCE_STAGES_BY_SLUG: Record<RomanceStageSlug, RomanceStageConfig> =
  ROMANCE_STAGES.reduce(
    (acc, stage) => {
      acc[stage.slug] = stage;
      return acc;
    },
    {} as Record<RomanceStageSlug, RomanceStageConfig>
  );

export function getRomanceStage(slug: string | null | undefined): RomanceStageConfig | null {
  if (!slug) return null;
  return ROMANCE_STAGES_BY_SLUG[slug as RomanceStageSlug] ?? null;
}

export const ALL_SEVEN_INSTRUMENTS: StageToolRecommendation[] = [
  {
    id: "all-1",
    romanIndex: "I",
    tool: "first-memory",
    title: 'The "Pehli Mulaqat" Storyteller',
    description:
      "Turn yellow kurtas, monsoon drives, and stolen glances into a filmy book page, vintage gazette, or love postcard.",
  },
  {
    id: "all-2",
    romanIndex: "II",
    tool: "love-letter",
    title: 'The Love Letter & "Open When" Desk',
    description:
      "Write soulful shayari-soaked letters or seal 3–5 khwaab envelopes for rainy nights and missing-you hours.",
  },
  {
    id: "all-3",
    romanIndex: "III",
    tool: "date-affidavit",
    subMode: "date-calendar",
    title: "Aashiqon Ka Date Calendar",
    description:
      "Romantic weekly or year-long Indian date checklists—terrace chai, monsoon bhutta, retro cinema, and long drives.",
  },
  {
    id: "all-4",
    romanIndex: "IV",
    tool: "date-affidavit",
    subMode: "apology-affidavit",
    title: "₹100 Pyaar-Bhara Apology Affidavit",
    description:
      "Roothi hui jaan ko manao—win their smile back with an Indian ₹100 stamp-paper bond witnessed by Chai.",
  },
  {
    id: "all-5",
    romanIndex: "V",
    tool: "coupon-book",
    title: "Dil-Se Couple Coupon Book",
    description:
      "Love tickets for 2 AM Maggi, 'tum jo bolo wohi movie', forehead kisses, and warm midnight chai runs.",
  },
  {
    id: "all-6",
    romanIndex: "VI",
    tool: "timeline-poster",
    title: "Hamari Dastaan Timeline Poster",
    description:
      "Frame every city, coffee table, and 'palat' moment from stranger to forever on a museum-grade keepsake print.",
  },
  {
    id: "all-7",
    romanIndex: "VII",
    tool: "coffee-questions",
    title: "25 Questions Over Chai & Coffee",
    description:
      "200 Indian prompts across 8 decks: Hinge & Bumble openers, dry-text rescues, first-date games, courtship & midnight calls.",
  },
  {
    id: "all-8",
    romanIndex: "VIII",
    tool: "mental-load",
    title: "Shared Mental-Load Charter",
    description:
      "Research-backed balance sheet splitting errands, bookings, family calendars, and emotional upkeep fairly.",
  },
  {
    id: "all-9",
    romanIndex: "IX",
    tool: "appreciation-audit",
    title: "Quiet Efforts & Gratitude Ledger",
    description:
      "Notice the silent care, daily sacrifice, and steady errands your partner assumes went unseen.",
  },
  {
    id: "all-10",
    romanIndex: "X",
    tool: "spark-playbook",
    title: "Hinge, Bumble Openers & Chat Rescue",
    description:
      "Zero-'Hey' photo hooks, dry-texting rescues, NFAQ clarity prompts, and smooth bridges to IRL coffee.",
  },
  {
    id: "all-11",
    romanIndex: "XI",
    tool: "coop-dates",
    title: "Co-Op Date Games & Hinge/Bumble Challenges",
    description:
      "Shareable 6-quest challenge pass blending in-app games (2 Truths & 1 Lie) with bookstore, chaat & arcade dates.",
  },
];

export function buildStageStudioHref(params: {
  stage: RomanceStageConfig;
  rec?: StageToolRecommendation;
  tool?: ToolId;
  longDistance?: boolean;
  era?: GenerationVibe | null;
}): string {
  const { stage, rec, tool, longDistance = false, era } = params;
  const resolvedTool = rec?.tool ?? tool ?? "first-memory";
  const query = new URLSearchParams();
  query.set("tool", resolvedTool);
  query.set("stage", stage.slug);
  query.set("mood", stage.defaultPaperMood);
  query.set("ld", longDistance ? "1" : "0");

  if (era) query.set("era", era);
  if (rec?.subMode) query.set("subMode", rec.subMode);
  if (rec?.packMode) query.set("packMode", rec.packMode);
  if (rec?.letterLength) query.set("letterLength", rec.letterLength);
  if (rec?.voice) query.set("voice", rec.voice);
  if (rec?.format) query.set("format", rec.format);
  if (rec?.presetKey) query.set("preset", rec.presetKey);
  if (rec?.deckId) {
    query.set("deck", rec.deckId);
  } else if (resolvedTool === "coffee-questions" && stage.slug === "the-spark") {
    query.set("deck", "arranged-courtship");
  }

  return `/studio?${query.toString()}`;
}
