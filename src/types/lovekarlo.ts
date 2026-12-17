export type ToolId =
  | "first-memory"
  | "love-letter"
  | "date-affidavit"
  | "coupon-book"
  | "timeline-poster"
  | "coffee-questions"
  | "mental-load"
  | "appreciation-audit"
  | "spark-playbook"
  | "coop-dates"
  | "mixtape-card"
  | "retro-frame"
  | "alignment-pact"
  | "guess-card"
  | "heirloom-memento";

export type AffidavitSubMode = "date-calendar" | "apology-affidavit";
export type LetterPackMode = "single" | "pack";

export type RelationshipStage =
  | "crush"
  | "arranged"
  | "dating"
  | "long-distance"
  | "married";

export type RomanceStageSlug =
  | "the-spark"
  | "dating"
  | "first-year"
  | "proposal"
  | "marriage"
  | "lifetime";

export type PaperMood =
  | "ivory-linen"
  | "warm-parchment"
  | "ink-black"
  | "aged-parchment";

export type VoiceStyle =
  | "clean-english"
  | "natural-hinglish"
  | "poetic-urdu"
  | "witty-banter";

export type PaperTheme =
  | "wine-noir"
  | "obsidian-gold"
  | "crimson-velvet"
  | "ivory-parchment";

export type StationeryFormat =
  | "book-page"
  | "vintage-gazette"
  | "minimalist-postcard"
  | "classic-letterhead"
  | "midnight-gold"
  | "typewriter-draft"
  | "grid-calendar"
  | "official-stamp-paper"
  | "coupon-tickets"
  | "timeline-gold-thread"
  | "timeline-metro"
  | "timeline-index"
  | "question-deck"
  | "charter-ledger"
  | "gratitude-receipt"
  | "prompt-playbook"
  | "activity-board"
  | "cassette-inlay"
  | "retro-fold-card"
  | "alignment-pact"
  | "interactive-guess-card"
  | "heirloom-memento";

export type LetterLength = "short" | "full";
export type CalendarSpan = "4-week" | "12-month";
export type BudgetTier = "₹0" | "₹500" | "₹2000+";
export type DateMode = "in-person" | "long-distance";

export type RomanticMoodId =
  | "barsaat-chai"
  | "pehli-nazar"
  | "nok-jhok"
  | "chaandni-raat"
  | "hamesha-saathiya";

export type GenerationVibe = "gen-z" | "millennial" | "80s-ashiq";

export const GENERATION_META: Record<
  GenerationVibe,
  { id: GenerationVibe; label: string; shortTag: string; badge: string; cue: string }
> = {
  "gen-z": {
    id: "gen-z",
    label: "Gen Z",
    shortTag: "Soft launch",
    badge: "Gen Z • Green Flags & Soft Launch",
    cue: "Pookie banter, Spotify Blend, cold brew & honest Hinglish",
  },
  millennial: {
    id: "millennial",
    label: "Millennials",
    shortTag: "Mixtape era",
    badge: "Millennials • YJHD & Mixtape Era",
    cue: "KK & Pritam playlists, Jab We Met vibes, Orkut & cutting chai",
  },
  "80s-ashiq": {
    id: "80s-ashiq",
    label: "80s Ke Ashiq",
    shortTag: "Khat & chandni",
    badge: "80s Ke Aashiq • Khat & Chandni Era",
    cue: "Kishore da melodies, inland chithhi, gulab petals & Urdu adab",
  },
};

export type QuestionDeckId =
  | "arranged-courtship"
  | "first-coffee"
  | "playful-controversial"
  | "long-distance-midnight"
  | "married-reset"
  | "hinge-bumble-openers"
  | "chat-smoothers"
  | "first-date-sparks";

export interface DraftContent {
  title: string;
  date_stamp: string;
  salutation: string;
  paragraphs: string[];
  sign_off: string;
  postscript?: string;
}

export interface CalendarItem {
  id: string;
  slotLabel: string;
  title: string;
  detail: string;
  budgetNote: string;
  completed: boolean;
}

export interface AffidavitMeta {
  serialNumber: string;
  stampValue: string;
  deponent: string;
  recipient: string;
  effectiveDate: string;
  witness: string;
  penaltyClause: string;
}

export interface CouponItem {
  id: string;
  code: string;
  title: string;
  finePrint: string;
}

export interface TimelineMilestone {
  id: string;
  date: string;
  place: string;
  title: string;
  memory: string;
}

export interface LetterPackItem {
  id: string;
  trigger: string;
  draft: DraftContent;
}

export interface CoffeeQuestion {
  id: string;
  deckId: QuestionDeckId;
  prompt: string;
  followUp?: string;
  isCustom?: boolean;
}

export interface MentalLoadDuty {
  id: string;
  owner: string;
  duty: string;
  cadence: string;
}

export interface AppreciationEntry {
  id: string;
  notice: string;
  impact: string;
}

export interface SparkPromptCard {
  id: string;
  cueTag: string;
  opener: string;
  whyItWorks: string;
}

export interface CoopActivityItem {
  id: string;
  modeTag: string;
  title: string;
  rule: string;
  stakes: string;
}

export type BlueprintPresetId =
  | "spotify-blend"
  | "highway-cd"
  | "cassette-side-ab"
  | "soft-launch-frame"
  | "voice-note-scripts"
  | "graceful-exit"
  | "orkut-scrap"
  | "meet-parents-brief"
  | "archies-card"
  | "antardeshiya-inland"
  | "library-parchi"
  | "ghazal-diwan"
  | "nfaq-clarity"
  | "battery-protocol"
  | "family-boundary"
  | "dual-career"
  | "anti-roommate"
  | "two-truths-lie"
  | "canon-or-endgame"
  | "nofaff-dossier"
  | "coded-glossary"
  | "micro-mance-receipt"
  | "burnout-aid"
  | "first-flat-manifesto"
  | "cinema-shoebox"
  | "chhat-festival"
  | "silver-jubilee";

export type BlueprintVisualVariant =
  | "blend"
  | "highway-cd"
  | "cassette"
  | "soft-launch"
  | "voice-scripts"
  | "graceful-exit"
  | "orkut-scrap"
  | "wingman-brief"
  | "archies-floral"
  | "inland-blue"
  | "library-parchi"
  | "ghazal-diwan"
  | "pact"
  | "guess"
  | "receipt"
  | "plaque"
  | "shoebox"
  | "jubilee";

export interface KeepsakeLineItem {
  id: string;
  label: string;
  value: string;
  meta?: string;
}

export interface KeepsakeCardData {
  presetId: BlueprintPresetId;
  badgeLabel: string;
  variantTag: BlueprintVisualVariant;
  items: KeepsakeLineItem[];
  secretAnswerIndex?: number;
  secretRevealNote?: string;
  footerStamp: string;
}

export interface StudioInputsState {
  tool: ToolId;
  subMode: AffidavitSubMode;
  stage: RelationshipStage;
  voice: VoiceStyle;
  generation?: GenerationVibe;
  writeMyself: boolean;
  // Shared names
  sender: string;
  recipient: string;
  girlName?: string;
  boyName?: string;
  senderRole?: "boy" | "girl";
  // Tool 1: "Our First" Memory Engine (6 micro-prompts)
  milestone: string;
  placeAndTime: string;
  visualDetail: string;
  tinyMoment: string;
  insideJoke: string;
  // Tool 2: Love Letter & "Open When" Studio
  letterPackMode: LetterPackMode;
  moodPreset?: RomanticMoodId;
  occasionOrTrigger: string;
  appreciateOne: string;
  appreciateTwo: string;
  recentMemory: string;
  letterLength: LetterLength;
  // Tool 3A: Date Calendar
  cityVibe: string;
  budgetTier: BudgetTier;
  dateMode: DateMode;
  sharedInterests: string;
  calendarSpan: CalendarSpan;
  // Tool 3B: Apology Affidavit
  whatMessedUp: string;
  funnyPenalty: string;
  effectiveDate: string;
  witnessName: string;
  // Tool 4: Couple Coupon Book
  couponCount: 6 | 8;
  couponValidity: string;
  couponInsideJokes: string;
  // Tool 5: Relationship Timeline Poster
  posterTitle: string;
  posterYears: string;
  // Tool 6: 25 Questions Over Coffee
  questionDeck: QuestionDeckId;
  questionCueOne: string;
  questionCueTwo: string;
  // Tool 7 & 8: Research-backed Care Charter & Quiet Thanks Ledger
  mentalLoadFocus?: string;
  appreciationFocus?: string;
  // Tool 9 & 10: Hinge/Bumble Starters, Chat Smoothers & Co-Op Date Activities
  sparkFocus?: string;
  coopActivityFocus?: string;
  // Tool 11–15: 20-Keepsake Era Blueprints
  blueprintPreset?: BlueprintPresetId;
  blueprintFocus?: string;
  secretBluffIndex?: number;
  // Stage-aware sky routing metadata
  stageSlug?: RomanceStageSlug;
  stageToneRule?: string;
  longDistanceContext?: boolean;
}

export interface SecretEnvelopePayload {
  v: 1 | 2;
  tool: ToolId;
  subMode: AffidavitSubMode;
  format: StationeryFormat;
  paperTheme: PaperTheme;
  paperMood?: PaperMood;
  stage: RelationshipStage;
  voice: VoiceStyle;
  generation?: GenerationVibe;
  recipientName?: string;
  senderName?: string;
  draft: DraftContent;
  calendarItems?: CalendarItem[];
  affidavitMeta?: AffidavitMeta;
  coupons?: CouponItem[];
  couponValidity?: string;
  milestones?: TimelineMilestone[];
  posterSubtitle?: string;
  letterPack?: LetterPackItem[];
  questions?: CoffeeQuestion[];
  mentalLoadDuties?: MentalLoadDuty[];
  appreciationEntries?: AppreciationEntry[];
  sparkCards?: SparkPromptCard[];
  coopActivities?: CoopActivityItem[];
  keepsakeCardData?: KeepsakeCardData;
  songWhisper?: string;
  deckTitle?: string;
  chapterLabel?: string;
  moodPreset?: RomanticMoodId;
  teaser?: string;
  pinHash?: string;
}

export interface EncryptedEnvelopeWrapper {
  v: 2;
  locked: true;
  recipientName: string;
  hint?: string;
  salt: string;
  iv: string;
  ciphertext: string;
}

export interface SamplePreset {
  id: string;
  badge: string;
  headline: string;
  subtitle: string;
  tool: ToolId;
  subMode: AffidavitSubMode;
  format: StationeryFormat;
  paperTheme: PaperTheme;
  inputs: StudioInputsState;
  draft: DraftContent;
  calendarItems?: CalendarItem[];
  affidavitMeta?: AffidavitMeta;
}

export const PAPER_THEME_META: Record<
  PaperTheme,
  {
    id: PaperTheme;
    label: string;
    shortLabel: string;
    swatchBg: string;
    swatchAccent: string;
    exportBgHex: string;
  }
> = {
  "wine-noir": {
    id: "wine-noir",
    label: "Rose Noir & Gold",
    shortLabel: "Rose Noir",
    swatchBg: "#1A070D",
    swatchAccent: "#E8A849",
    exportBgHex: "#120509",
  },
  "obsidian-gold": {
    id: "obsidian-gold",
    label: "Obsidian & 24k Gold",
    shortLabel: "24k Gold",
    swatchBg: "#110E0B",
    swatchAccent: "#F2C96E",
    exportBgHex: "#090807",
  },
  "crimson-velvet": {
    id: "crimson-velvet",
    label: "Royal Rose Velvet",
    shortLabel: "Rose Velvet",
    swatchBg: "#4D0E1F",
    swatchAccent: "#F5D68A",
    exportBgHex: "#370714",
  },
  "ivory-parchment": {
    id: "ivory-parchment",
    label: "Petal Rose & Gold",
    shortLabel: "Petal Rose",
    swatchBg: "#FCE2E8",
    swatchAccent: "#C89342",
    exportBgHex: "#FCE4EA",
  },
};

export function normalizePaperTheme(theme: string | null | undefined): PaperTheme {
  if (theme === "ink-black" || theme === "obsidian-gold") return "obsidian-gold";
  if (
    theme === "parchment" ||
    theme === "ivory-parchment" ||
    theme === "ivory-linen" ||
    theme === "warm-parchment"
  ) {
    return "ivory-parchment";
  }
  if (theme === "aged-parchment" || theme === "crimson-velvet") return "crimson-velvet";
  if (theme === "wine-noir") return "wine-noir";
  return "wine-noir";
}

export const PAPER_MOOD_META: Record<
  PaperMood,
  {
    id: PaperMood;
    label: string;
    subtitle: string;
    swatchBg: string;
    swatchAccent: string;
    exportBgHex: string;
    fallbackTheme: PaperTheme;
  }
> = {
  "ivory-linen": {
    id: "ivory-linen",
    label: "Blush Rose & Gold",
    subtitle: "Romantic rose-petal silk with warm golden trim",
    swatchBg: "#FBE2E8",
    swatchAccent: "#C89342",
    exportBgHex: "#FCE4EA",
    fallbackTheme: "ivory-parchment",
  },
  "warm-parchment": {
    id: "warm-parchment",
    label: "Spun Gold & Honey",
    subtitle: "Sunlit champagne-gold sheet with gilded rules",
    swatchBg: "#FCEAB9",
    swatchAccent: "#B8862D",
    exportBgHex: "#FCECC8",
    fallbackTheme: "ivory-parchment",
  },
  "ink-black": {
    id: "ink-black",
    label: "Midnight & 24k Gold",
    subtitle: "Deep velvet stock with shimmering gold-foil ink",
    swatchBg: "#12060A",
    swatchAccent: "#E8A849",
    exportBgHex: "#12060A",
    fallbackTheme: "obsidian-gold",
  },
  "aged-parchment": {
    id: "aged-parchment",
    label: "Velvet Rose & Gold",
    subtitle: "Royal rose-crimson velvet sealed in crimson wax",
    swatchBg: "#4A0D1D",
    swatchAccent: "#E8A849",
    exportBgHex: "#370714",
    fallbackTheme: "crimson-velvet",
  },
};

export function normalizePaperMood(mood: string | null | undefined): PaperMood | undefined {
  if (
    mood === "ivory-linen" ||
    mood === "warm-parchment" ||
    mood === "ink-black" ||
    mood === "aged-parchment"
  ) {
    return mood;
  }
  return undefined;
}

export const TOOL_META: Record<
  ToolId,
  {
    id: ToolId;
    title: string;
    shortTitle: string;
    tagline: string;
    description: string;
    defaultFormat: StationeryFormat;
    formats: { id: StationeryFormat; label: string; description: string }[];
  }
> = {
  "first-memory": {
    id: "first-memory",
    title: 'The "Pehli Mulaqat" Storyteller',
    shortTitle: "Memory Engine",
    tagline: "Turn filmy real moments into an unforgettable romantic keepsake",
    description:
      "Transform a yellow kurta, monsoon drizzle, or missed metro into a book page, vintage gazette, or love postcard.",
    defaultFormat: "book-page",
    formats: [
      { id: "book-page", label: "Book Page", description: "Serif romance & drop-cap" },
      { id: "vintage-gazette", label: "Vintage Gazette", description: "Ishq front-page edition" },
      { id: "minimalist-postcard", label: "Love Postcard", description: "Wax-stamped keepsake" },
    ],
  },
  "love-letter": {
    id: "love-letter",
    title: 'The Love Letter & "Open When" Desk',
    shortTitle: "Letter & Open When",
    tagline: "Heartfelt love letters, shayari, and wax-sealed Open When packs",
    description:
      "Filmy romance and deep Urdu/Hinglish feelings—written for missing-you nights, chaandni walks, or lazy Sundays.",
    defaultFormat: "classic-letterhead",
    formats: [
      { id: "classic-letterhead", label: "Classic Letterhead", description: "Linen weave & gold crest" },
      { id: "midnight-gold", label: "Midnight & Gold", description: "Obsidian card & gold rule" },
      { id: "typewriter-draft", label: "Typewriter Draft", description: "Nostalgic love letter" },
    ],
  },
  "date-affidavit": {
    id: "date-affidavit",
    title: "Aashiqon Ka Calendar & Affidavit",
    shortTitle: "Calendar & Affidavit",
    tagline: "Filmy date calendars or ₹100 pyaar-bhara stamp-paper apologies",
    description:
      "Plan dreamy monsoon drives and terrace chai dates—or win their smile back with an Indian ₹100 apology bond.",
    defaultFormat: "official-stamp-paper",
    formats: [
      { id: "grid-calendar", label: "Date Calendar", description: "Romantic date checklist" },
      { id: "official-stamp-paper", label: "₹100 Stamp Paper", description: "Pyaar-bhara apology bond" },
    ],
  },
  "coupon-book": {
    id: "coupon-book",
    title: "Dil-Se Couple Coupon Book",
    shortTitle: "Coupon Book",
    tagline: "6 or 8 redeemable pyaar-bhare tickets stamped with love",
    description:
      "Heirloom vouchers for 2 AM Maggi, Shah Rukh rain hugs, forehead kisses, and zero-ego apologies.",
    defaultFormat: "coupon-tickets",
    formats: [
      { id: "coupon-tickets", label: "Heirloom Tickets", description: "Perforated love vouchers" },
    ],
  },
  "timeline-poster": {
    id: "timeline-poster",
    title: "Hamari Dastaan Timeline Poster",
    shortTitle: "Timeline Poster",
    tagline: "Map every 'palat' moment, city, and inside joke on archival print",
    description:
      "Frame your love story from pehli mulaqat to hamesha in Gold Thread, Metro Map, or Archival Index.",
    defaultFormat: "timeline-gold-thread",
    formats: [
      { id: "timeline-gold-thread", label: "Gold Thread", description: "Alternating vertical spine" },
      { id: "timeline-metro", label: "Minimalist Metro Map", description: "Connected stops & cities" },
      { id: "timeline-index", label: "Archival Index", description: "Swiss typographic table" },
    ],
  },
  "coffee-questions": {
    id: "coffee-questions",
    title: "25 Questions Over Chai & Coffee",
    shortTitle: "Chai Questions",
    tagline: "125 romantic Indian dil-ki-baat prompts · 25 per deck",
    description:
      "From Rab Ne Bana Di Jodi courtship dates to filmy debates and Veer-Zaara midnight calls.",
    defaultFormat: "question-deck",
    formats: [
      { id: "question-deck", label: "Conversation Deck", description: "Interactive flip cards & printable 25-card sheet" },
    ],
  },
  "mental-load": {
    id: "mental-load",
    title: "Shared Mental-Load & Care Charter",
    shortTitle: "Care Charter",
    tagline: "Turn invisible cognitive labor into fair, conflict-free shared ownership",
    description:
      "Make planning, errands, check-ins, and household or emotional labor visible and 50/50 owned—ending quiet resentment before it builds.",
    defaultFormat: "charter-ledger",
    formats: [
      { id: "charter-ledger", label: "Care & Ownership Ledger", description: "Balanced shared duty sheet" },
    ],
  },
  "appreciation-audit": {
    id: "appreciation-audit",
    title: "Quiet Thanks & Appreciation Ledger",
    shortTitle: "Quiet Thanks",
    tagline: "Deposit genuine gratitude into your emotional bank account",
    description:
      "Name five unseen everyday acts—showing up, buffering stress, remembering small preferences—so neither partner feels taken for granted.",
    defaultFormat: "gratitude-receipt",
    formats: [
      { id: "gratitude-receipt", label: "Appreciation Receipt", description: "Itemized gratitude & impact note" },
    ],
  },
  "spark-playbook": {
    id: "spark-playbook",
    title: "Hinge, Bumble Openers & Chat Rescue",
    shortTitle: "Openers & Rescues",
    tagline: "Kill dry texting & 'Hey' loops with playful first moves and voice-note bridges",
    description:
      "Turn dead-end app matches into real momentum using photo-hook openers, dry-text smoothers, NFAQ clarity prompts, and effortless IRL coffee pivots.",
    defaultFormat: "prompt-playbook",
    formats: [
      { id: "prompt-playbook", label: "Match & Chat Playbook", description: "5-card opener, smoother & invite cheat-sheet" },
    ],
  },
  "coop-dates": {
    id: "coop-dates",
    title: "Co-Op Date Games & Hinge/Bumble Challenges",
    shortTitle: "Co-Op Date Games",
    tagline: "Replace stiff interview dinners with side-by-side quests & in-app mini-games",
    description:
      "Share a 6-quest challenge pass built for both Hinge/Bumble chat games (2 Truths & A Lie, Hot-Take Court) and real-life bookstore/chaat/arcade first dates.",
    defaultFormat: "activity-board",
    formats: [
      { id: "activity-board", label: "Co-Op Date Game Card", description: "6-quest playful activity pass & stakes" },
    ],
  },
  "mixtape-card": {
    id: "mixtape-card",
    title: "Mixtape, Spotify Blend & Cassette J-Card",
    shortTitle: "Mixtape & Music",
    tagline: "Turn shared tracks into Spotify Blends, highway CDs, or Side A/B cassettes",
    description:
      "Archive the songs that soundtrack your drives, late-night calls, and nostalgic mixtapes on bespoke music liner art.",
    defaultFormat: "cassette-inlay",
    formats: [
      { id: "cassette-inlay", label: "Mixtape / Cassette Inlay", description: "Tracklist liner with Side A & Side B stories" },
    ],
  },
  "retro-frame": {
    id: "retro-frame",
    title: "Retro Greeting Cards, Frames & Scripts",
    shortTitle: "Retro Cards",
    tagline: "From soft-launch IG frames and Orkut scraps to Archies cards & inland daak",
    description:
      "Create era-native photo frames, voice-note scripts, Orkut testimonials, Archies folds, sky-blue inland letters, or library slips.",
    defaultFormat: "retro-fold-card",
    formats: [
      { id: "retro-fold-card", label: "Archival Fold / Frame", description: "Era-styled keepsake card or folded sheet" },
    ],
  },
  "alignment-pact": {
    id: "alignment-pact",
    title: "Boundaries, Clarity & Partnership Pacts",
    shortTitle: "Pacts & Boundaries",
    tagline: "Replace silent stress with honest NFAQ clarity, career pacts, and boundary shields",
    description:
      "Put unspoken expectations on paper cleanly—from social-battery protocols to family boundaries and Sunday anti-roommate resets.",
    defaultFormat: "alignment-pact",
    formats: [
      { id: "alignment-pact", label: "Alignment Compact", description: "Structured 5-clause mutual agreement sheet" },
    ],
  },
  "guess-card": {
    id: "guess-card",
    title: "Playable Secret Challenge & Quiz Cards",
    shortTitle: "Playable Secrets",
    tagline: "Interactive Secret Links where your match guesses the bluff or decodes the signal",
    description:
      "Send a 2-Truths-1-Lie challenge, Canon-vs-Endgame audit, No-Faff dossier, or Coded Signal quiz they can tap to answer.",
    defaultFormat: "interactive-guess-card",
    formats: [
      { id: "interactive-guess-card", label: "Playable Challenge Card", description: "Clickable Secret-Link quiz & reveal" },
    ],
  },
  "heirloom-memento": {
    id: "heirloom-memento",
    title: "Heirloom Receipts, Cinema Stubs & Tributes",
    shortTitle: "Heirloom Mementos",
    tagline: "Preserve micro-mance receipts, first-flat keys, cinema stubs, and Silver-Jubilee honors",
    description:
      "Frame fleeting receipts, burnout aid vouchers, festival blessings, and decades of quiet devotion on heirloom stock.",
    defaultFormat: "heirloom-memento",
    formats: [
      { id: "heirloom-memento", label: "Heirloom Memento Sheet", description: "Receipt, plaque, shoebox, or jubilee folio" },
    ],
  },
};

export const STAGE_LABELS: Record<RelationshipStage, string> = {
  crush: "Crush",
  arranged: "Arranged",
  dating: "Dating",
  "long-distance": "Long-Distance",
  married: "Married",
};

export const VOICE_LABELS: Record<VoiceStyle, string> = {
  "clean-english": "Clean English",
  "natural-hinglish": "Natural Hinglish",
  "poetic-urdu": "Poetic / Urdu",
  "witty-banter": "Witty / Banter",
};

export const FORMAT_LABELS: Record<StationeryFormat, string> = {
  "book-page": "Book Page",
  "vintage-gazette": "Vintage Gazette",
  "minimalist-postcard": "Minimalist Postcard",
  "classic-letterhead": "Classic Letterhead",
  "midnight-gold": "Midnight Black & Gold",
  "typewriter-draft": "Typewriter Draft",
  "grid-calendar": "Grid Calendar",
  "official-stamp-paper": "Official Stamp Paper",
  "coupon-tickets": "Heirloom Tickets",
  "timeline-gold-thread": "Gold Thread",
  "timeline-metro": "Minimalist Metro Map",
  "timeline-index": "Archival Index",
  "question-deck": "Conversation Deck",
  "charter-ledger": "Care & Ownership Ledger",
  "gratitude-receipt": "Appreciation Receipt",
  "prompt-playbook": "Match & Chat Playbook",
  "activity-board": "Co-Op Date Game Card",
  "cassette-inlay": "Mixtape / Cassette Inlay",
  "retro-fold-card": "Archival Fold / Frame",
  "alignment-pact": "Alignment Compact",
  "interactive-guess-card": "Playable Challenge Card",
  "heirloom-memento": "Heirloom Memento Sheet",
};
