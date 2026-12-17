import {
  ERA_FORM_CONFIG,
  ERA_KEEPSAKE_CATALOG,
  type EraKeepsakeCopy,
} from "@/data/eraCatalog";
import {
  ROMANCE_STAGES_BY_SLUG,
  buildStageStudioHref,
  type StageToolRecommendation,
} from "@/data/romanceStages";
import {
  GENERATION_META,
  type GenerationVibe,
  type RomanceStageSlug,
} from "@/types/lovekarlo";

export type KeepsakeIntentTag =
  | "break-the-ice"
  | "plan-dates"
  | "repair-align"
  | "gift-frame";

export type KeepsakeOutputTag =
  | "print-frame"
  | "secret-link"
  | "play-together";

export type KeepsakeTagId =
  | GenerationVibe
  | RomanceStageSlug
  | KeepsakeIntentTag
  | KeepsakeOutputTag;

export type KeepsakeFilterCategory = "era" | "chapter" | "intent" | "output";

export interface KeepsakeFilterOption {
  id: KeepsakeTagId;
  label: string;
  category: KeepsakeFilterCategory;
}

export interface KeepsakeFilterGroup {
  category: KeepsakeFilterCategory;
  title: string;
  options: KeepsakeFilterOption[];
}

export const KEEPSAKE_FILTER_GROUPS: KeepsakeFilterGroup[] = [
  {
    category: "era",
    title: "Era",
    options: [
      { id: "gen-z", label: GENERATION_META["gen-z"].label, category: "era" },
      { id: "millennial", label: GENERATION_META.millennial.label, category: "era" },
      { id: "80s-ashiq", label: GENERATION_META["80s-ashiq"].label, category: "era" },
    ],
  },
  {
    category: "chapter",
    title: "Chapter",
    options: [
      { id: "the-spark", label: "I · Spark", category: "chapter" },
      { id: "dating", label: "II · Dating", category: "chapter" },
      { id: "first-year", label: "III · First Year", category: "chapter" },
      { id: "proposal", label: "IV · Commitment", category: "chapter" },
      { id: "marriage", label: "V · Marriage", category: "chapter" },
      { id: "lifetime", label: "VI · Lifetime", category: "chapter" },
    ],
  },
  {
    category: "intent",
    title: "Goal",
    options: [
      { id: "break-the-ice", label: "Break the Ice", category: "intent" },
      { id: "plan-dates", label: "Plan & Play Dates", category: "intent" },
      { id: "repair-align", label: "Repair & Align", category: "intent" },
      { id: "gift-frame", label: "Gift & Frame", category: "intent" },
    ],
  },
  {
    category: "output",
    title: "Output",
    options: [
      { id: "print-frame", label: "Print & Frame", category: "output" },
      { id: "secret-link", label: "Secret Link", category: "output" },
      { id: "play-together", label: "Play Together", category: "output" },
    ],
  },
];

export const KEEPSAKE_TAG_LABELS: Record<KeepsakeTagId, string> = Object.fromEntries(
  KEEPSAKE_FILTER_GROUPS.flatMap((g) => g.options.map((opt) => [opt.id, opt.label]))
) as Record<KeepsakeTagId, string>;

export const ALL_KEEPSAKE_TAG_IDS: KeepsakeTagId[] = KEEPSAKE_FILTER_GROUPS.flatMap(
  (g) => g.options.map((opt) => opt.id)
);

interface TagProfile {
  chapters: RomanceStageSlug[];
  intents: KeepsakeIntentTag[];
  outputs: KeepsakeOutputTag[];
}

const PRESET_TAG_PROFILES: Record<string, TagProfile> = {
  "spotify-blend": {
    chapters: ["dating", "first-year"],
    intents: ["plan-dates", "gift-frame"],
    outputs: ["print-frame", "secret-link"],
  },
  "highway-cd": {
    chapters: ["dating", "first-year"],
    intents: ["plan-dates", "gift-frame"],
    outputs: ["print-frame", "secret-link"],
  },
  "cassette-side-ab": {
    chapters: ["dating", "first-year"],
    intents: ["plan-dates", "gift-frame"],
    outputs: ["print-frame", "secret-link"],
  },
  "soft-launch-frame": {
    chapters: ["dating", "proposal"],
    intents: ["gift-frame"],
    outputs: ["print-frame"],
  },
  "voice-note-scripts": {
    chapters: ["the-spark", "dating"],
    intents: ["break-the-ice"],
    outputs: ["play-together", "secret-link"],
  },
  "graceful-exit": {
    chapters: ["the-spark", "dating"],
    intents: ["repair-align"],
    outputs: ["secret-link", "print-frame"],
  },
  "orkut-scrap": {
    chapters: ["the-spark", "dating"],
    intents: ["gift-frame"],
    outputs: ["print-frame", "secret-link"],
  },
  "meet-parents-brief": {
    chapters: ["proposal"],
    intents: ["repair-align", "plan-dates"],
    outputs: ["print-frame"],
  },
  "archies-card": {
    chapters: ["dating", "proposal"],
    intents: ["gift-frame"],
    outputs: ["print-frame"],
  },
  "antardeshiya-inland": {
    chapters: ["the-spark", "dating"],
    intents: ["gift-frame"],
    outputs: ["print-frame", "secret-link"],
  },
  "library-parchi": {
    chapters: ["the-spark"],
    intents: ["break-the-ice", "gift-frame"],
    outputs: ["print-frame", "secret-link"],
  },
  "ghazal-diwan": {
    chapters: ["dating", "lifetime"],
    intents: ["gift-frame"],
    outputs: ["print-frame"],
  },
  "nfaq-clarity": {
    chapters: ["the-spark", "dating"],
    intents: ["repair-align"],
    outputs: ["secret-link", "print-frame"],
  },
  "battery-protocol": {
    chapters: ["dating", "first-year"],
    intents: ["repair-align"],
    outputs: ["secret-link", "print-frame"],
  },
  "family-boundary": {
    chapters: ["proposal", "marriage"],
    intents: ["repair-align"],
    outputs: ["print-frame"],
  },
  "dual-career": {
    chapters: ["marriage"],
    intents: ["repair-align"],
    outputs: ["print-frame"],
  },
  "anti-roommate": {
    chapters: ["first-year", "marriage"],
    intents: ["repair-align", "plan-dates"],
    outputs: ["print-frame", "play-together"],
  },
  "chhat-festival": {
    chapters: ["marriage", "lifetime"],
    intents: ["plan-dates", "gift-frame"],
    outputs: ["print-frame"],
  },
  "two-truths-lie": {
    chapters: ["the-spark", "dating"],
    intents: ["break-the-ice"],
    outputs: ["play-together", "secret-link"],
  },
  "canon-or-endgame": {
    chapters: ["dating", "proposal"],
    intents: ["break-the-ice", "repair-align"],
    outputs: ["play-together", "secret-link"],
  },
  "nofaff-dossier": {
    chapters: ["the-spark", "proposal"],
    intents: ["break-the-ice", "repair-align"],
    outputs: ["play-together", "secret-link"],
  },
  "coded-glossary": {
    chapters: ["the-spark", "dating"],
    intents: ["break-the-ice"],
    outputs: ["play-together", "secret-link"],
  },
  "micro-mance-receipt": {
    chapters: ["dating", "first-year"],
    intents: ["gift-frame"],
    outputs: ["print-frame", "secret-link"],
  },
  "burnout-aid": {
    chapters: ["first-year", "marriage"],
    intents: ["repair-align", "gift-frame"],
    outputs: ["print-frame", "secret-link"],
  },
  "first-flat-manifesto": {
    chapters: ["first-year", "marriage"],
    intents: ["gift-frame", "repair-align"],
    outputs: ["print-frame"],
  },
  "cinema-shoebox": {
    chapters: ["dating", "lifetime"],
    intents: ["gift-frame"],
    outputs: ["print-frame"],
  },
  "silver-jubilee": {
    chapters: ["lifetime"],
    intents: ["gift-frame"],
    outputs: ["print-frame"],
  },
};

function resolveTagProfile(item: EraKeepsakeCopy): TagProfile {
  if (item.presetKey && PRESET_TAG_PROFILES[item.presetKey]) {
    return PRESET_TAG_PROFILES[item.presetKey];
  }
  switch (item.tool) {
    case "first-memory":
      return {
        chapters: ["the-spark", "dating"],
        intents: ["gift-frame"],
        outputs: ["print-frame", "secret-link"],
      };
    case "love-letter":
      return {
        chapters: ["dating", "first-year", "lifetime"],
        intents: ["gift-frame"],
        outputs: ["secret-link", "print-frame"],
      };
    case "date-affidavit":
      if (item.subMode === "apology-affidavit") {
        return {
          chapters: ["dating", "first-year", "marriage"],
          intents: ["repair-align"],
          outputs: ["secret-link", "print-frame"],
        };
      }
      return {
        chapters: ["dating", "first-year"],
        intents: ["plan-dates"],
        outputs: ["play-together", "print-frame"],
      };
    case "coupon-book":
      return {
        chapters: ["dating", "first-year", "marriage"],
        intents: ["gift-frame"],
        outputs: ["secret-link", "print-frame"],
      };
    case "timeline-poster":
      return {
        chapters: ["first-year", "proposal", "lifetime"],
        intents: ["gift-frame"],
        outputs: ["print-frame"],
      };
    case "coffee-questions":
      return {
        chapters: ["the-spark", "dating", "first-year"],
        intents: ["break-the-ice"],
        outputs: ["play-together", "print-frame"],
      };
    case "mental-load":
      return {
        chapters: ["proposal", "marriage"],
        intents: ["repair-align"],
        outputs: ["print-frame"],
      };
    case "appreciation-audit":
      return {
        chapters: ["first-year", "marriage", "lifetime"],
        intents: ["gift-frame", "repair-align"],
        outputs: ["print-frame", "secret-link"],
      };
    case "spark-playbook":
      return {
        chapters: ["the-spark"],
        intents: ["break-the-ice"],
        outputs: ["play-together", "secret-link"],
      };
    case "coop-dates":
      return {
        chapters: ["the-spark", "dating"],
        intents: ["plan-dates", "break-the-ice"],
        outputs: ["play-together", "print-frame"],
      };
    case "mixtape-card":
      return {
        chapters: ["dating", "first-year"],
        intents: ["plan-dates", "gift-frame"],
        outputs: ["print-frame", "secret-link"],
      };
    default:
      return {
        chapters: ["dating"],
        intents: ["gift-frame"],
        outputs: ["print-frame"],
      };
  }
}

export interface TaggedKeepsakeEntry {
  id: string;
  era: GenerationVibe;
  eraLabel: string;
  recommendation: StageToolRecommendation;
  primaryStage: RomanceStageSlug;
  chapters: RomanceStageSlug[];
  intents: KeepsakeIntentTag[];
  outputs: KeepsakeOutputTag[];
  tags: KeepsakeTagId[];
}

export const ALL_TAGGED_KEEPSAKES: TaggedKeepsakeEntry[] = (
  ["gen-z", "millennial", "80s-ashiq"] as GenerationVibe[]
).flatMap((era) => {
  const voice = ERA_FORM_CONFIG[era].defaultVoice;
  return ERA_KEEPSAKE_CATALOG[era].map((item, idx) => {
    const profile = resolveTagProfile(item);
    const recommendation: StageToolRecommendation = {
      id: `${era}-keepsake-${idx + 1}`,
      romanIndex: item.romanIndex,
      tool: item.tool,
      subMode: item.subMode,
      deckId: item.deckId,
      presetKey: item.presetKey,
      title: item.title,
      description: item.description,
      noteTag: item.badgeTag,
      format: item.defaultFormat,
      voice,
    };
    const tags: KeepsakeTagId[] = Array.from(
      new Set<KeepsakeTagId>([
        era,
        ...profile.chapters,
        ...profile.intents,
        ...profile.outputs,
      ])
    );
    return {
      id: recommendation.id,
      era,
      eraLabel: GENERATION_META[era].label,
      recommendation,
      primaryStage: profile.chapters[0],
      chapters: profile.chapters,
      intents: profile.intents,
      outputs: profile.outputs,
      tags,
    };
  });
});

export function getKeepsakeStudioHref(
  entry: TaggedKeepsakeEntry,
  longDistance: boolean,
  stageOverride?: RomanceStageSlug | null
): string {
  const stageSlug = stageOverride ?? entry.primaryStage;
  const stage = ROMANCE_STAGES_BY_SLUG[stageSlug] ?? ROMANCE_STAGES_BY_SLUG["the-spark"];
  return buildStageStudioHref({
    stage,
    rec: entry.recommendation,
    longDistance,
    era: entry.era,
  });
}

export function filterKeepsakes(params: {
  era?: GenerationVibe | "all";
  chapter?: RomanceStageSlug | "all";
  intent?: KeepsakeIntentTag | "all";
  output?: KeepsakeOutputTag | "all";
}): TaggedKeepsakeEntry[] {
  const { era = "all", chapter = "all", intent = "all", output = "all" } = params;
  const matched = ALL_TAGGED_KEEPSAKES.filter((entry) => {
    if (era !== "all" && entry.era !== era) return false;
    if (chapter !== "all" && !entry.chapters.includes(chapter)) return false;
    if (intent !== "all" && !entry.intents.includes(intent)) return false;
    if (output !== "all" && !entry.outputs.includes(output)) return false;
    return true;
  });
  if (chapter !== "all") {
    matched.sort((a, b) => {
      const aPrimary = a.primaryStage === chapter ? 0 : 1;
      const bPrimary = b.primaryStage === chapter ? 0 : 1;
      return aPrimary - bPrimary;
    });
  }
  return matched;
}

export interface KeepsakeFilterState {
  era: GenerationVibe | "all";
  chapter: RomanceStageSlug | "all";
  intent: KeepsakeIntentTag | "all";
  output: KeepsakeOutputTag | "all";
}

/**
 * Returns filter dropdown groups using top-down cascading (Era -> Chapter -> Goal -> Output)
 * so upstream navigation stays unconstrained while chapters/selections never display zero-match tags.
 */
export function getAvailableFilterGroups(
  state: KeepsakeFilterState
): KeepsakeFilterGroup[] {
  return KEEPSAKE_FILTER_GROUPS.map((group) => {
    const scope: Partial<KeepsakeFilterState> = {};
    if (group.category === "chapter") {
      scope.era = state.era;
    } else if (group.category === "intent") {
      scope.era = state.era;
      scope.chapter = state.chapter;
    } else if (group.category === "output") {
      scope.era = state.era;
      scope.chapter = state.chapter;
      scope.intent = state.intent;
    }

    return {
      ...group,
      options: group.options.filter(
        (opt) =>
          filterKeepsakes({
            ...scope,
            [group.category]: opt.id,
          }).length > 0
      ),
    };
  }).filter((group) => group.options.length > 0);
}

/**
 * Applies a filter update while pruning any stale sibling filter that would leave zero results.
 */
export function resolveKeepsakeFilterState(
  prev: KeepsakeFilterState,
  patch: Partial<KeepsakeFilterState>,
  priorityOrder: KeepsakeFilterCategory[] = ["era", "chapter", "intent", "output"]
): KeepsakeFilterState {
  const draft: KeepsakeFilterState = { ...prev, ...patch };
  const changedKeys = Object.keys(patch) as KeepsakeFilterCategory[];
  const ordered = [
    ...changedKeys,
    ...priorityOrder.filter((k) => !changedKeys.includes(k)),
  ];

  const resolved: KeepsakeFilterState = {
    era: "all",
    chapter: "all",
    intent: "all",
    output: "all",
  };

  for (const key of ordered) {
    const val = draft[key];
    if (val === "all") continue;
    const candidate: KeepsakeFilterState = { ...resolved, [key]: val };
    if (filterKeepsakes(candidate).length > 0) {
      if (key === "era") resolved.era = val as GenerationVibe;
      else if (key === "chapter") resolved.chapter = val as RomanceStageSlug;
      else if (key === "intent") resolved.intent = val as KeepsakeIntentTag;
      else resolved.output = val as KeepsakeOutputTag;
    }
  }

  return resolved;
}
