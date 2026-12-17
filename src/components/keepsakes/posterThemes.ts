import type { AffidavitSubMode, BlueprintPresetId, ToolId } from "@/types/lovekarlo";

export type PosterMoodKey = "rose" | "saffron" | "sage" | "sky" | "sepia";

export interface PosterTheme {
  mood: PosterMoodKey;
  bgHex: string;
  cardBgClass: string;
  fadeCss: string;
  washPrimary: string;
  washSecondary: string;
  accentColor: string;
  ink: string;
}

export const POSTER_THEMES: Record<PosterMoodKey, PosterTheme> = {
  rose: {
    mood: "rose",
    bgHex: "#FBF2F4",
    cardBgClass: "border-[rgba(200,147,66,0.36)]",
    fadeCss:
      "linear-gradient(90deg, rgba(251,242,244,0.99) 0%, rgba(251,242,244,0.88) 36%, rgba(251,242,244,0.12) 66%, rgba(251,242,244,0) 100%)",
    washPrimary: "#F4C2CB",
    washSecondary: "#F9DEAE",
    accentColor: "#D86D7C",
    ink: "#582733",
  },
  saffron: {
    mood: "saffron",
    bgHex: "#FDF6E7",
    cardBgClass: "border-[rgba(204,148,54,0.38)]",
    fadeCss:
      "linear-gradient(90deg, rgba(253,246,231,0.99) 0%, rgba(253,246,231,0.88) 36%, rgba(253,246,231,0.12) 66%, rgba(253,246,231,0) 100%)",
    washPrimary: "#F5D08A",
    washSecondary: "#AED3C1",
    accentColor: "#DC823D",
    ink: "#522C1D",
  },
  sage: {
    mood: "sage",
    bgHex: "#F2F7F1",
    cardBgClass: "border-[rgba(116,154,126,0.38)]",
    fadeCss:
      "linear-gradient(90deg, rgba(242,247,241,0.99) 0%, rgba(242,247,241,0.88) 36%, rgba(242,247,241,0.12) 66%, rgba(242,247,241,0) 100%)",
    washPrimary: "#BAD6C0",
    washSecondary: "#F2C6BA",
    accentColor: "#4D8A68",
    ink: "#263F34",
  },
  sky: {
    mood: "sky",
    bgHex: "#EFF5FA",
    cardBgClass: "border-[rgba(116,152,188,0.4)]",
    fadeCss:
      "linear-gradient(90deg, rgba(239,245,250,0.99) 0%, rgba(239,245,250,0.88) 36%, rgba(239,245,250,0.12) 66%, rgba(239,245,250,0) 100%)",
    washPrimary: "#BED7EA",
    washSecondary: "#F5D6A8",
    accentColor: "#4A7CA6",
    ink: "#25394D",
  },
  sepia: {
    mood: "sepia",
    bgHex: "#F8EFE3",
    cardBgClass: "border-[rgba(176,126,72,0.42)]",
    fadeCss:
      "linear-gradient(90deg, rgba(248,239,227,0.99) 0%, rgba(248,239,227,0.88) 36%, rgba(248,239,227,0.12) 66%, rgba(248,239,227,0) 100%)",
    washPrimary: "#E7CAA2",
    washSecondary: "#E7B4BE",
    accentColor: "#9A4A3A",
    ink: "#4A2721",
  },
};

const PRESET_MOOD_MAP: Partial<Record<BlueprintPresetId, PosterMoodKey>> = {
  "spotify-blend": "sage",
  "highway-cd": "sky",
  "cassette-side-ab": "sepia",
  "soft-launch-frame": "rose",
  "voice-note-scripts": "sage",
  "graceful-exit": "sky",
  "orkut-scrap": "sky",
  "meet-parents-brief": "saffron",
  "archies-card": "rose",
  "antardeshiya-inland": "sky",
  "library-parchi": "sepia",
  "ghazal-diwan": "sepia",
  "nfaq-clarity": "sage",
  "battery-protocol": "sky",
  "family-boundary": "sage",
  "dual-career": "sky",
  "anti-roommate": "rose",
  "chhat-festival": "saffron",
  "two-truths-lie": "saffron",
  "canon-or-endgame": "rose",
  "nofaff-dossier": "sage",
  "coded-glossary": "sepia",
  "micro-mance-receipt": "rose",
  "burnout-aid": "sage",
  "first-flat-manifesto": "saffron",
  "cinema-shoebox": "sepia",
  "silver-jubilee": "sepia",
};

export function getPosterTheme(
  tool: ToolId,
  subMode?: AffidavitSubMode,
  presetKey?: BlueprintPresetId
): PosterTheme {
  if (presetKey && PRESET_MOOD_MAP[presetKey]) {
    return POSTER_THEMES[PRESET_MOOD_MAP[presetKey]!];
  }
  switch (tool) {
    case "first-memory":
    case "love-letter":
    case "spark-playbook":
      return POSTER_THEMES.rose;
    case "date-affidavit":
      return subMode === "apology-affidavit" ? POSTER_THEMES.sage : POSTER_THEMES.saffron;
    case "coupon-book":
    case "coffee-questions":
    case "coop-dates":
      return POSTER_THEMES.saffron;
    case "mental-load":
      return POSTER_THEMES.sage;
    case "timeline-poster":
    case "appreciation-audit":
      return POSTER_THEMES.sepia;
    default:
      return POSTER_THEMES.rose;
  }
}
