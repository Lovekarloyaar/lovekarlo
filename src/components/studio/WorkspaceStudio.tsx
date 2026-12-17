"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ChevronDown,
  Edit3,
  FileText,
  Link2,
  Loader2,
  RefreshCw,
  RotateCcw,
  Smartphone,
} from "lucide-react";
import TopBar from "@/components/TopBar";
import StationeryRenderer from "@/components/stationery/StationeryRenderer";
import StudioInputs from "@/components/studio/StudioInputs";
import SecretLinkModal from "@/components/studio/SecretLinkModal";
import CoffeeQuestionDeck from "@/components/studio/CoffeeQuestionDeck";
import { COFFEE_QUESTIONS, QUESTION_DECK_META } from "@/data/coffeeQuestions";
import { GENERATION_PROFILES, styleQuestionsForGeneration } from "@/data/generationPresets";
import { getSwapDateIdea } from "@/data/indianDateIdeas";
import { getMoodForStage, type TimelineStoryPreset } from "@/data/ishqMoods";
import { QUICK_PICK_COUPONS, buildDefaultCoupons } from "@/data/couponPresets";
import { getRomanceStage, type StageToolRecommendation } from "@/data/romanceStages";
import {
  ERA_FORM_CONFIG,
  ERA_KEEPSAKE_CATALOG,
  ERA_SAMPLE_LIBRARY,
  getEraToolDefaults,
  getStageConfigForEra,
} from "@/data/eraCatalog";
import { BLUEPRINT_BY_ID } from "@/data/keepsakeBlueprints";
import { normalizeEra, persistEra, readStoredEra } from "@/lib/eraStore";
import {
  buildDefaultLetterPack,
  createBlankSelfWriteArtifact,
  syncCoupleNamesInDraft,
  syncCoupleNamesInPack,
  synthesizeDraft,
  type GeneratedArtifact,
} from "@/lib/draftSynthesizer";
import {
  TOOL_REACTIVE_FIELDS,
  hasReactiveOptionChanged,
} from "@/lib/personalizationHelpers";
import {
  buildKeepsakeDownloadFilename,
  exportElementToA4Pdf,
  exportElementToPng,
  exportElementsToMultiPageA4Pdf,
} from "@/lib/exportUtils";
import {
  DEFAULT_TIMELINE_MILESTONES,
  DEFAULT_TOOL_INPUTS,
  TRUST_STRIP_SAMPLES,
} from "@/lib/samples";
import {
  PAPER_MOOD_META,
  PAPER_THEME_META,
  STAGE_LABELS,
  TOOL_META,
  normalizePaperMood,
  normalizePaperTheme,
  type AffidavitMeta,
  type AffidavitSubMode,
  type AppreciationEntry,
  type BlueprintPresetId,
  type CalendarItem,
  type CoopActivityItem,
  type CouponItem,
  type DraftContent,
  type GenerationVibe,
  type KeepsakeCardData,
  type LetterLength,
  type LetterPackItem,
  type LetterPackMode,
  type MentalLoadDuty,
  type PaperMood,
  type PaperTheme,
  type QuestionDeckId,
  type RelationshipStage,
  type SparkPromptCard,
  type StationeryFormat,
  type StudioInputsState,
  type TimelineMilestone,
  type ToolId,
  type VoiceStyle,
} from "@/types/lovekarlo";

const STAGE_TO_DECK_MAP: Record<RelationshipStage, QuestionDeckId> = {
  crush: "first-coffee",
  arranged: "arranged-courtship",
  dating: "playful-controversial",
  "long-distance": "long-distance-midnight",
  married: "married-reset",
};

const DECK_TO_STAGE_MAP: Record<QuestionDeckId, RelationshipStage> = {
  "first-coffee": "crush",
  "hinge-bumble-openers": "crush",
  "chat-smoothers": "crush",
  "first-date-sparks": "dating",
  "arranged-courtship": "arranged",
  "playful-controversial": "dating",
  "long-distance-midnight": "long-distance",
  "married-reset": "married",
};

function isValidTool(val: string | null): val is ToolId {
  return (
    val === "first-memory" ||
    val === "love-letter" ||
    val === "date-affidavit" ||
    val === "coupon-book" ||
    val === "timeline-poster" ||
    val === "coffee-questions" ||
    val === "mental-load" ||
    val === "appreciation-audit" ||
    val === "spark-playbook" ||
    val === "coop-dates" ||
    val === "mixtape-card" ||
    val === "retro-frame" ||
    val === "alignment-pact" ||
    val === "guess-card" ||
    val === "heirloom-memento"
  );
}

function isValidSubMode(val: string | null): val is AffidavitSubMode {
  return val === "date-calendar" || val === "apology-affidavit";
}

function matchesStageRecommendation(
  rec: StageToolRecommendation,
  state: StudioInputsState
): boolean {
  if (rec.tool !== state.tool) return false;
  if (rec.subMode && rec.subMode !== state.subMode) return false;
  if (rec.packMode && rec.packMode !== state.letterPackMode) return false;
  if (rec.presetKey && state.blueprintPreset && rec.presetKey !== state.blueprintPreset) {
    return false;
  }
  return true;
}

export default function WorkspaceStudio() {
  const searchParams = useSearchParams();
  const initialToolParam = searchParams.get("tool");
  const initialSampleParam = searchParams.get("sample");
  const initialSubModeParam = searchParams.get("subMode");
  const initialThemeParam = searchParams.get("theme");
  const initialStageParam = searchParams.get("stage");
  const initialMoodParam = searchParams.get("mood");
  const initialLdParam = searchParams.get("ld");
  const initialPackModeParam = searchParams.get("packMode");
  const initialLetterLengthParam = searchParams.get("letterLength");
  const initialVoiceParam = searchParams.get("voice");
  const initialFormatParam = searchParams.get("format");
  const initialDeckParam = searchParams.get("deck");
  const initialPresetParam = searchParams.get("preset");
  const initialEraParam = normalizeEra(searchParams.get("era"));

  const baseStageConfig = useMemo(
    () => getRomanceStage(initialStageParam),
    [initialStageParam]
  );

  const initialLongDistance = initialLdParam === "1";

  const allSamples = useMemo(
    () => [...TRUST_STRIP_SAMPLES, ...Object.values(ERA_SAMPLE_LIBRARY).flat()],
    []
  );

  const resolvedSample = useMemo(
    () => allSamples.find((s) => s.id === initialSampleParam) ?? null,
    [allSamples, initialSampleParam]
  );

  const initialTool: ToolId = resolvedSample
    ? resolvedSample.tool
    : isValidTool(initialToolParam)
      ? initialToolParam
      : "first-memory";

  const initialSubMode: AffidavitSubMode = resolvedSample
    ? resolvedSample.subMode
    : isValidSubMode(initialSubModeParam)
      ? initialSubModeParam
      : DEFAULT_TOOL_INPUTS[initialTool].subMode;

  const initialEra: GenerationVibe =
    initialEraParam ??
    resolvedSample?.inputs.generation ??
    "millennial";

  const initialStageResolved = useMemo(
    () => (baseStageConfig ? getStageConfigForEra(baseStageConfig, initialEra) : null),
    [baseStageConfig, initialEra]
  );

  const initialInputs: StudioInputsState = useMemo(() => {
    if (resolvedSample) {
      return {
        ...resolvedSample.inputs,
        generation: initialEraParam ?? resolvedSample.inputs.generation ?? initialEra,
      };
    }
    const eraForm = ERA_FORM_CONFIG[initialEra];
    const eraDefaults = getEraToolDefaults(initialEra);
    const base: StudioInputsState = {
      ...DEFAULT_TOOL_INPUTS[initialTool],
      ...eraDefaults,
      girlName: eraDefaults.recipient,
      boyName: eraDefaults.sender,
      senderRole: "boy",
      subMode: initialSubMode,
      generation: initialEra,
      voice: (initialVoiceParam as VoiceStyle | null) ?? eraForm.defaultVoice,
    };
    if (initialStageResolved) {
      base.stageSlug = initialStageResolved.slug;
      base.stageToneRule = initialStageResolved.aiToneRule;
      base.longDistanceContext = initialLongDistance;
      base.stage = initialLongDistance
        ? "long-distance"
        : initialStageResolved.defaultStudioStage;
      base.voice =
        (initialVoiceParam as VoiceStyle | null) ?? initialStageResolved.defaultVoice;
      if (initialLongDistance) {
        base.dateMode = "long-distance";
      }
    }

    if (initialPackModeParam === "single" || initialPackModeParam === "pack") {
      base.letterPackMode = initialPackModeParam as LetterPackMode;
    }
    if (initialLetterLengthParam === "short" || initialLetterLengthParam === "full") {
      base.letterLength = initialLetterLengthParam as LetterLength;
    }
    if (initialDeckParam && initialDeckParam in DECK_TO_STAGE_MAP) {
      const typedDeck = initialDeckParam as QuestionDeckId;
      base.questionDeck = typedDeck;
      base.stage = DECK_TO_STAGE_MAP[typedDeck];
    }
    if (initialPresetParam && initialPresetParam in BLUEPRINT_BY_ID) {
      base.blueprintPreset = initialPresetParam as BlueprintPresetId;
    }
    if (initialTool === "love-letter") {
      base.moodPreset = base.moodPreset ?? getMoodForStage(base.stageSlug, base.stage);
      base.recentMemory = "";
      base.occasionOrTrigger = "";
    }
    return base;
  }, [
    resolvedSample,
    initialTool,
    initialSubMode,
    initialEra,
    initialEraParam,
    initialStageResolved,
    initialLongDistance,
    initialVoiceParam,
    initialPackModeParam,
    initialLetterLengthParam,
    initialDeckParam,
    initialPresetParam,
  ]);

  const initialFormat: StationeryFormat = useMemo(() => {
    if (resolvedSample) return resolvedSample.format;
    if (
      initialFormatParam &&
      TOOL_META[initialTool].formats.some((f) => f.id === initialFormatParam)
    ) {
      return initialFormatParam as StationeryFormat;
    }
    if (initialTool === "date-affidavit") {
      return initialSubMode === "date-calendar"
        ? "grid-calendar"
        : "official-stamp-paper";
    }
    return TOOL_META[initialTool].defaultFormat;
  }, [resolvedSample, initialTool, initialSubMode, initialFormatParam]);

  const resolvedInitialMood: PaperMood | undefined = useMemo(
    () => normalizePaperMood(initialMoodParam) ?? initialStageResolved?.defaultPaperMood,
    [initialMoodParam, initialStageResolved]
  );

  const [inputs, setInputs] = useState<StudioInputsState>(initialInputs);
  const [hasPreselectedEra, setHasPreselectedEra] = useState<boolean>(
    Boolean(initialEraParam || resolvedSample)
  );
  const [format, setFormat] = useState<StationeryFormat>(initialFormat);
  const [paperMood, setPaperMood] = useState<PaperMood | undefined>(resolvedInitialMood);
  const [paperTheme, setPaperTheme] = useState<PaperTheme>(
    resolvedInitialMood
      ? PAPER_MOOD_META[resolvedInitialMood].fallbackTheme
      : initialThemeParam
        ? normalizePaperTheme(initialThemeParam)
        : resolvedSample
          ? resolvedSample.paperTheme
          : "wine-noir"
  );
  const [variantIndex, setVariantIndex] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);

  const initialGenerated = useMemo(() => {
    if (resolvedSample) {
      return {
        draft: resolvedSample.draft,
        calendarItems: resolvedSample.calendarItems ?? [],
        affidavitMeta:
          resolvedSample.affidavitMeta ?? synthesizeDraft(resolvedSample.inputs, 0).affidavitMeta,
      };
    }
    return synthesizeDraft(initialInputs, 0);
  }, [resolvedSample, initialInputs]);

  const [draft, setDraft] = useState<DraftContent>(initialGenerated.draft);
  const [calendarItems, setCalendarItems] = useState<CalendarItem[]>(
    initialGenerated.calendarItems
  );
  const [affidavitMeta, setAffidavitMeta] = useState<AffidavitMeta>(
    initialGenerated.affidavitMeta
  );
  const [coupons, setCoupons] = useState<CouponItem[]>(
    initialGenerated.coupons ?? synthesizeDraft(DEFAULT_TOOL_INPUTS["coupon-book"]).coupons ?? []
  );
  const [milestones, setMilestones] = useState<TimelineMilestone[]>(
    initialGenerated.milestones ?? DEFAULT_TIMELINE_MILESTONES
  );
  const [letterPack, setLetterPack] = useState<LetterPackItem[]>(
    initialGenerated.letterPack ?? buildDefaultLetterPack(initialInputs)
  );
  const [songWhisper, setSongWhisper] = useState<string | undefined>(
    initialGenerated.songWhisper
  );
  const [mentalLoadDuties, setMentalLoadDuties] = useState<MentalLoadDuty[]>(
    initialGenerated.mentalLoadDuties ?? ERA_FORM_CONFIG[initialEra].defaultMentalLoadDuties
  );
  const [appreciationEntries, setAppreciationEntries] = useState<AppreciationEntry[]>(
    initialGenerated.appreciationEntries ?? ERA_FORM_CONFIG[initialEra].defaultAppreciationEntries
  );
  const [sparkCards, setSparkCards] = useState<SparkPromptCard[]>(
    initialGenerated.sparkCards ?? ERA_FORM_CONFIG[initialEra].defaultSparkCards
  );
  const [coopActivities, setCoopActivities] = useState<CoopActivityItem[]>(
    initialGenerated.coopActivities ?? ERA_FORM_CONFIG[initialEra].defaultCoopActivities
  );
  const [keepsakeCardData, setKeepsakeCardData] = useState<KeepsakeCardData | undefined>(
    initialGenerated.keepsakeCardData
  );
  const [activePackIndex, setActivePackIndex] = useState(0);

  const [favoriteQuestionIds, setFavoriteQuestionIds] = useState<string[]>([]);

  const resolvedStageConfig = useMemo(
    () =>
      baseStageConfig
        ? getStageConfigForEra(baseStageConfig, inputs.generation ?? initialEra)
        : null,
    [baseStageConfig, inputs.generation, initialEra]
  );

  const [baselineArtifact, setBaselineArtifact] = useState(initialGenerated);
  const [mobileTab, setMobileTab] = useState<"form" | "preview">("form");
  const [showQuickEditFields, setShowQuickEditFields] = useState(false);
  const [secretModalOpen, setSecretModalOpen] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  const activeStageRec = useMemo(() => {
    if (!resolvedStageConfig) return null;
    return (
      resolvedStageConfig.highlightedTools.find((rec) =>
        matchesStageRecommendation(rec, inputs)
      ) ?? null
    );
  }, [resolvedStageConfig, inputs]);

  const activeKeepsakeTitle = useMemo(() => {
    const gen = inputs.generation ?? initialEra;
    const catalog = ERA_KEEPSAKE_CATALOG[gen] ?? [];
    if (inputs.blueprintPreset) {
      const bpCatalogMatch = catalog.find((k) => k.presetKey === inputs.blueprintPreset);
      if (bpCatalogMatch) return bpCatalogMatch.title;
    }
    if (activeStageRec?.title) return activeStageRec.title;
    const exact =
      catalog.find(
        (k) =>
          k.tool === inputs.tool &&
          (!k.subMode || k.subMode === inputs.subMode) &&
          (!k.deckId || k.deckId === inputs.questionDeck)
      ) ?? catalog.find((k) => k.tool === inputs.tool);
    return (
      exact?.title ??
      (inputs.blueprintPreset ? BLUEPRINT_BY_ID[inputs.blueprintPreset]?.shortLabel : undefined) ??
      TOOL_META[inputs.tool].title
    );
  }, [
    activeStageRec,
    inputs.generation,
    initialEra,
    inputs.tool,
    inputs.blueprintPreset,
    inputs.subMode,
    inputs.questionDeck,
  ]);

  const standardExportRef = useRef<HTMLDivElement | null>(null);
  const storyExportRef = useRef<HTMLDivElement | null>(null);
  const packExportRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    if (initialEraParam) {
      persistEra(initialEraParam);
      setHasPreselectedEra(true);
      return;
    }
    if (!resolvedSample) {
      const stored = readStoredEra();
      if (stored && stored !== inputs.generation) {
        setHasPreselectedEra(true);
        const eraVoice = ERA_FORM_CONFIG[stored].defaultVoice;
        const eraDefaults = getEraToolDefaults(stored);
        const nextInputs: StudioInputsState = {
          ...inputs,
          ...eraDefaults,
          girlName: eraDefaults.recipient,
          boyName: eraDefaults.sender,
          senderRole: "boy",
          generation: stored,
          voice: initialVoiceParam ? inputs.voice : eraVoice,
        };
        setInputs(nextInputs);
        const gen = synthesizeDraft(nextInputs, 0);
        setDraft(gen.draft);
        setCalendarItems(gen.calendarItems);
        setAffidavitMeta(gen.affidavitMeta);
        if (gen.mentalLoadDuties) setMentalLoadDuties(gen.mentalLoadDuties);
        if (gen.appreciationEntries) setAppreciationEntries(gen.appreciationEntries);
        if (gen.sparkCards) setSparkCards(gen.sparkCards);
        if (gen.coopActivities) setCoopActivities(gen.coopActivities);
        setKeepsakeCardData(gen.keepsakeCardData);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialEraParam]);

  useEffect(() => {
    if (resolvedSample) {
      setInputs(resolvedSample.inputs);
      setFormat(resolvedSample.format);
      if (!initialThemeParam) {
        setPaperTheme(resolvedSample.paperTheme);
      }
      const art = {
        draft: resolvedSample.draft,
        calendarItems: resolvedSample.calendarItems ?? [],
        affidavitMeta:
          resolvedSample.affidavitMeta ?? synthesizeDraft(resolvedSample.inputs, 0).affidavitMeta,
      };
      setDraft(art.draft);
      setCalendarItems(art.calendarItems);
      setAffidavitMeta(art.affidavitMeta);
      setBaselineArtifact(art);
    }
  }, [resolvedSample, initialThemeParam]);

  const applyGeneratedArtifact = (generated: GeneratedArtifact) => {
    setDraft(generated.draft);
    setCalendarItems(generated.calendarItems);
    setAffidavitMeta(generated.affidavitMeta);
    if (generated.coupons) setCoupons(generated.coupons);
    if (generated.milestones) setMilestones(generated.milestones);
    if (generated.letterPack) setLetterPack(generated.letterPack);
    if (generated.mentalLoadDuties) setMentalLoadDuties(generated.mentalLoadDuties);
    if (generated.appreciationEntries) setAppreciationEntries(generated.appreciationEntries);
    if (generated.sparkCards) setSparkCards(generated.sparkCards);
    if (generated.coopActivities) setCoopActivities(generated.coopActivities);
    setKeepsakeCardData(generated.keepsakeCardData);
    setSongWhisper(generated.songWhisper);
    setBaselineArtifact(generated);
  };

  const syncDateAffidavitSubMode = (nextSubMode: AffidavitSubMode) => {
    const nextInputs = { ...inputs, tool: "date-affidavit" as ToolId, subMode: nextSubMode };
    setInputs(nextInputs);
    setFormat(nextSubMode === "date-calendar" ? "grid-calendar" : "official-stamp-paper");
    const generated = nextInputs.writeMyself
      ? createBlankSelfWriteArtifact(nextInputs)
      : synthesizeDraft(nextInputs, 0);
    applyGeneratedArtifact(generated);
  };

  const handleInputsChange = (nextRaw: StudioInputsState) => {
    const next: StudioInputsState = { ...nextRaw };

    if (nextRaw.stage !== inputs.stage) {
      if (nextRaw.stage === "long-distance") {
        next.longDistanceContext = true;
        next.dateMode = "long-distance";
      } else if (inputs.stage === "long-distance" && !initialLongDistance) {
        next.longDistanceContext = false;
        next.dateMode = "in-person";
      }
    }

    setInputs(next);

    if (next.sender !== inputs.sender || next.recipient !== inputs.recipient) {
      setDraft((prev) =>
        syncCoupleNamesInDraft(
          prev,
          inputs.sender,
          inputs.recipient,
          next.sender,
          next.recipient
        )
      );
      setLetterPack((prev) =>
        syncCoupleNamesInPack(
          prev,
          inputs.sender,
          inputs.recipient,
          next.sender,
          next.recipient
        )
      );
      setAffidavitMeta((prev) => ({
        ...prev,
        deponent: next.sender.trim() || prev.deponent,
        recipient: next.recipient.trim() || prev.recipient,
      }));
      if (inputs.sender.trim() && next.sender.trim()) {
        const oldS = inputs.sender.trim();
        const newS = next.sender.trim();
        setMentalLoadDuties((prev) =>
          prev.map((d) => ({
            ...d,
            owner: d.owner.replaceAll(oldS, newS),
          }))
        );
      }
      if (inputs.recipient.trim() && next.recipient.trim()) {
        const oldR = inputs.recipient.trim();
        const newR = next.recipient.trim();
        setMentalLoadDuties((prev) =>
          prev.map((d) => ({
            ...d,
            owner: d.owner.replaceAll(oldR, newR),
          }))
        );
      }
    }

    const sharedChanged =
      next.generation !== inputs.generation ||
      next.stage !== inputs.stage ||
      next.voice !== inputs.voice ||
      next.longDistanceContext !== inputs.longDistanceContext;

    if (next.tool === "timeline-poster" && !sharedChanged) {
      if (next.posterTitle !== inputs.posterTitle || next.posterYears !== inputs.posterYears) {
        const gen = next.generation ?? "millennial";
        const eraSuffix = GENERATION_PROFILES[gen].timelineStampSuffix;
        const rawYears = next.posterYears.trim() || "2024 — 2026";
        const stampedYears = rawYears.includes(eraSuffix)
          ? rawYears
          : `${rawYears} • ${eraSuffix}`;
        setDraft((prev) => ({
          ...prev,
          title: next.posterTitle.trim() || `${next.sender || "Rohan"} & ${next.recipient || "Meera"}`,
          date_stamp: `${STAGE_LABELS[next.stage]} • ${stampedYears}`,
        }));
      }
      return;
    }

    if (
      next.tool === "coupon-book" &&
      !sharedChanged &&
      next.couponValidity !== inputs.couponValidity &&
      next.couponCount === inputs.couponCount &&
      next.couponInsideJokes === inputs.couponInsideJokes
    ) {
      setDraft((prev) => ({
        ...prev,
        date_stamp: `${STAGE_LABELS[next.stage]} • ${next.couponValidity.trim() || "Redeemable Anytime in 2026–27"}`,
      }));
      return;
    }

    if (next.tool === "date-affidavit" && next.subMode !== inputs.subMode) {
      setFormat(next.subMode === "date-calendar" ? "grid-calendar" : "official-stamp-paper");
    }

    if (next.writeMyself) {
      if (next.tool === "date-affidavit" && next.subMode !== inputs.subMode) {
        applyGeneratedArtifact(createBlankSelfWriteArtifact(next));
      }
      return;
    }

    const toolFieldChanged = hasReactiveOptionChanged(
      inputs,
      next,
      TOOL_REACTIVE_FIELDS[next.tool]
    );

    if (sharedChanged || toolFieldChanged) {
      const targetVariant =
        next.tool === "date-affidavit" && !sharedChanged ? 0 : variantIndex;
      const generated = synthesizeDraft(next, targetVariant);
      applyGeneratedArtifact(generated);
    }
  };

  const runGeneration = async (nextVariant: number) => {
    if (inputs.tool === "coffee-questions") {
      setExportStatus(`Deck: ${QUESTION_DECK_META[inputs.questionDeck].title.split(":")[0]}`);
      setTimeout(() => setExportStatus(null), 2000);
      return;
    }

    if (inputs.writeMyself) {
      applyGeneratedArtifact(createBlankSelfWriteArtifact(inputs));
      return;
    }

    setIsGenerating(true);
    try {
      const action =
        inputs.tool === "coupon-book"
          ? "coupons"
          : inputs.tool === "love-letter" && inputs.letterPackMode === "pack"
            ? "letter-pack"
            : "draft";

      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inputs,
          variantIndex: nextVariant,
          action,
          milestones,
          packTriggers: letterPack.map((p) => p.trigger),
        }),
      });

      const localFallback = synthesizeDraft(inputs, nextVariant);
      if (res.ok) {
        const data = (await res.json()) as GeneratedArtifact;
        if (data?.draft?.title && Array.isArray(data?.draft?.paragraphs)) {
          applyGeneratedArtifact({
            draft: data.draft,
            calendarItems: data.calendarItems ?? [],
            affidavitMeta: data.affidavitMeta ?? localFallback.affidavitMeta,
            coupons: data.coupons,
            milestones: data.milestones,
            letterPack: data.letterPack,
            mentalLoadDuties: data.mentalLoadDuties ?? localFallback.mentalLoadDuties,
            appreciationEntries: data.appreciationEntries ?? localFallback.appreciationEntries,
            sparkCards: data.sparkCards ?? localFallback.sparkCards,
            coopActivities: data.coopActivities ?? localFallback.coopActivities,
            keepsakeCardData: data.keepsakeCardData ?? localFallback.keepsakeCardData,
            songWhisper: data.songWhisper ?? localFallback.songWhisper,
          });
          return;
        }
      }
      applyGeneratedArtifact(localFallback);
    } catch {
      applyGeneratedArtifact(synthesizeDraft(inputs, nextVariant));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerate = async () => {
    setVariantIndex(0);
    await runGeneration(0);
    setMobileTab("preview");
  };

  const handleRegenerate = async () => {
    const nextVar = variantIndex + 1;
    setVariantIndex(nextVar);
    await runGeneration(nextVar);
  };

  const handlePolishMilestones = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inputs, action: "polish-timeline", milestones }),
      });
      if (res.ok) {
        const data = (await res.json()) as { milestones?: TimelineMilestone[] };
        if (Array.isArray(data?.milestones) && data.milestones.length > 0) {
          setMilestones(data.milestones);
          setMobileTab("preview");
          setExportStatus("Timeline captions polished");
          setTimeout(() => setExportStatus(null), 2000);
        }
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleResetEdits = () => {
    setDraft(baselineArtifact.draft);
    setCalendarItems(baselineArtifact.calendarItems);
    setAffidavitMeta(baselineArtifact.affidavitMeta);
    if (baselineArtifact.mentalLoadDuties) setMentalLoadDuties(baselineArtifact.mentalLoadDuties);
    if (baselineArtifact.appreciationEntries) setAppreciationEntries(baselineArtifact.appreciationEntries);
    if (baselineArtifact.sparkCards) setSparkCards(baselineArtifact.sparkCards);
    if (baselineArtifact.coopActivities) setCoopActivities(baselineArtifact.coopActivities);
    setKeepsakeCardData(baselineArtifact.keepsakeCardData);
  };

  const activeDraft = useMemo(() => {
    if (
      inputs.tool === "love-letter" &&
      inputs.letterPackMode === "pack" &&
      letterPack[activePackIndex]
    ) {
      return letterPack[activePackIndex].draft;
    }
    if (inputs.tool === "coffee-questions") {
      const fromName = inputs.sender.trim() || "Kabir";
      const toName = inputs.recipient.trim() || "Ananya";
      return {
        ...draft,
        title: draft.title || "25 Questions Over Chai & Coffee",
        date_stamp: `${fromName} × ${toName}`,
      };
    }
    return draft;
  }, [inputs.tool, inputs.letterPackMode, inputs.sender, inputs.recipient, letterPack, activePackIndex, draft]);

  const handleActiveDraftChange = (nextDraft: DraftContent) => {
    if (inputs.tool === "love-letter" && inputs.letterPackMode === "pack") {
      setLetterPack((prev) =>
        prev.map((item, idx) =>
          idx === activePackIndex ? { ...item, draft: nextDraft } : item
        )
      );
    } else {
      setDraft(nextDraft);
    }
  };

  const activeQuestionsList = useMemo(
    () =>
      styleQuestionsForGeneration(
        COFFEE_QUESTIONS.filter((q) => q.deckId === inputs.questionDeck),
        inputs.generation ?? "millennial",
        inputs.stage
      ),
    [inputs.questionDeck, inputs.generation, inputs.stage]
  );

  const pocketExportQuestions = useMemo(() => {
    const favs = activeQuestionsList.filter((q) => favoriteQuestionIds.includes(q.id));
    const rest = activeQuestionsList.filter((q) => !favoriteQuestionIds.includes(q.id));
    return [...favs, ...rest].slice(0, 25);
  }, [activeQuestionsList, favoriteQuestionIds]);

  const resolvedGirlName =
    inputs.girlName ?? (inputs.senderRole === "girl" ? inputs.sender : inputs.recipient);
  const resolvedBoyName =
    inputs.boyName ?? (inputs.senderRole === "girl" ? inputs.recipient : inputs.sender);

  const handleExportPdf = async () => {
    try {
      setExportStatus("Generating PDF...");
      const bgHex =
        format === "midnight-gold"
          ? PAPER_THEME_META["obsidian-gold"].exportBgHex
          : paperMood
            ? PAPER_MOOD_META[paperMood].exportBgHex
            : PAPER_THEME_META[paperTheme].exportBgHex;

      const pdfFilename = buildKeepsakeDownloadFilename({
        girlName: resolvedGirlName,
        boyName: resolvedBoyName,
        keepsakeName: activeKeepsakeTitle,
        extension: "pdf",
      });

      if (inputs.tool === "love-letter" && inputs.letterPackMode === "pack") {
        const nodes = packExportRefs.current.filter((n): n is HTMLDivElement => Boolean(n));
        if (nodes.length > 0) {
          await exportElementsToMultiPageA4Pdf(nodes, pdfFilename, bgHex);
          setExportStatus("Multi-page PDF ready");
          return;
        }
      }

      if (!standardExportRef.current) return;
      await exportElementToA4Pdf(standardExportRef.current, pdfFilename, bgHex);
      setExportStatus("PDF ready");
    } catch {
      setExportStatus("PDF export failed");
    } finally {
      setTimeout(() => setExportStatus(null), 2500);
    }
  };

  const handleExportStory = async () => {
    if (!storyExportRef.current) return;
    try {
      setExportStatus("Rendering 9:16 Card...");
      const pngFilename = buildKeepsakeDownloadFilename({
        girlName: resolvedGirlName,
        boyName: resolvedBoyName,
        keepsakeName: activeKeepsakeTitle,
        extension: "png",
      });
      await exportElementToPng(storyExportRef.current, pngFilename);
      setExportStatus("9:16 Card ready");
    } catch {
      setExportStatus("Card export failed");
    } finally {
      setTimeout(() => setExportStatus(null), 2500);
    }
  };

  const availableFormats = TOOL_META[inputs.tool].formats;
  const effectivePaperMood: PaperMood =
    paperMood ??
    (paperTheme === "obsidian-gold"
      ? "ink-black"
      : paperTheme === "ivory-parchment"
        ? "ivory-linen"
        : "aged-parchment");

  return (
    <div className="min-h-screen flex flex-col bg-[#090607] text-[#F6EFE6] overflow-x-clip">
      <TopBar
        mode="studio"
        toolLabel={activeKeepsakeTitle}
        backHref={
          resolvedStageConfig
            ? `/keepsakes?era=${encodeURIComponent(inputs.generation ?? initialEra)}&chapter=${encodeURIComponent(resolvedStageConfig.slug)}`
            : `/keepsakes?era=${encodeURIComponent(inputs.generation ?? initialEra)}`
        }
        backLabel="Keepsakes"
      />

      {/* Mobile Form / Preview Tab Switcher */}
      <div className="sticky top-0 z-30 border-b border-[rgba(200,147,66,0.2)] bg-[#090607] px-3 py-2 lg:hidden">
        <div className="grid grid-cols-2 gap-1.5 rounded-[3px] border border-[rgba(200,147,66,0.22)] bg-[#110B0D] p-1">
          <button
            type="button"
            onClick={() => setMobileTab("form")}
            className={`min-h-[38px] rounded-[2px] py-1.5 text-xs font-medium transition-colors ${
              mobileTab === "form"
                ? "bg-[#8B1E3B] text-[#F6EFE6]"
                : "text-[#B8A9A1] hover:text-[#F6EFE6]"
            }`}
          >
            {inputs.tool === "coffee-questions" ? "1. Stage & Mood" : "1. Guided Inputs"}
          </button>
          <button
            type="button"
            onClick={() => setMobileTab("preview")}
            className={`min-h-[38px] rounded-[2px] py-1.5 text-xs font-medium transition-colors ${
              mobileTab === "preview"
                ? "bg-[#8B1E3B] text-[#F6EFE6]"
                : "text-[#B8A9A1] hover:text-[#F6EFE6]"
            }`}
          >
            {inputs.tool === "coffee-questions" ? "2. Question Cards" : "2. Stationery Output"}
          </button>
        </div>
      </div>

      {/* Main Split-Screen Workspace */}
      <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-6 px-3 py-5 sm:px-6 sm:py-6 lg:grid-cols-12 lg:items-start lg:px-8">
        {/* LEFT PANE: GUIDED INPUTS */}
        <section
          aria-label="Guided Inputs"
          className={`lg:col-span-5 ${mobileTab === "form" ? "block" : "hidden lg:block"}`}
        >
          <div className="rounded-[3px] border border-[rgba(200,147,66,0.2)] bg-[#110B0D] p-4 sm:p-6">
            <StudioInputs
              inputs={inputs}
              onChange={handleInputsChange}
              onGenerate={handleGenerate}
              isGenerating={isGenerating}
              hasPreselectedEra={hasPreselectedEra}
              letterPack={letterPack}
              activePackIndex={activePackIndex}
              onSelectPackIndex={setActivePackIndex}
              onUpdatePackTrigger={(idx, trig) =>
                setLetterPack((prev) =>
                  prev.map((item, i) => (i === idx ? { ...item, trigger: trig } : item))
                )
              }
              onAddPackItem={() =>
                setLetterPack((prev) => [
                  ...prev,
                  {
                    id: `pack-${Date.now()}`,
                    trigger: "Open when you need a reminder",
                    draft: synthesizeDraft(inputs, prev.length).draft,
                  },
                ])
              }
              onRemovePackItem={(idx) => {
                setLetterPack((prev) => prev.filter((_, i) => i !== idx));
                setActivePackIndex(0);
              }}
              coupons={coupons}
              onApplyQuickCoupon={(title, finePrint) =>
                setCoupons((prev) => {
                  const existingIdx = prev.findIndex((c) => c.title.trim() === title.trim());
                  if (existingIdx >= 0) {
                    const unused = QUICK_PICK_COUPONS.find(
                      (q) => !prev.some((c) => c.title.trim() === q.title.trim())
                    );
                    const replacement = unused ?? {
                      title: "Personal Favour — Dealer's Choice",
                      finePrint: "Redeemable on demand with zero sighs.",
                    };
                    return prev.map((c, i) =>
                      i === existingIdx ? { ...c, title: replacement.title, finePrint: replacement.finePrint } : c
                    );
                  }
                  const defaultSet = new Set(buildDefaultCoupons(8).map((d) => d.title));
                  const quickSet = new Set(QUICK_PICK_COUPONS.map((q) => q.title.trim()));
                  const defaultIdx = prev.findIndex((c) => defaultSet.has(c.title));
                  let idx = defaultIdx;
                  if (idx < 0) {
                    idx = prev.length - 1;
                    for (let k = prev.length - 1; k >= 0; k--) {
                      if (!quickSet.has(prev[k].title.trim())) {
                        idx = k;
                        break;
                      }
                    }
                  }
                  return prev.map((c, i) =>
                    i === idx ? { ...c, title, finePrint } : c
                  );
                })
              }
              milestones={milestones}
              onMilestonesChange={setMilestones}
              onApplyTimelinePreset={(preset: TimelineStoryPreset) => {
                setMilestones(preset.milestones);
                setInputs((prev) => ({ ...prev, posterYears: preset.titleYears }));
                setDraft((prev) => ({ ...prev, date_stamp: preset.titleYears }));
                setMobileTab("preview");
              }}
              onPolishMilestones={handlePolishMilestones}
            />
          </div>
        </section>

        {/* RIGHT PANE: LIVE STATIONERY PREVIEW (sticky on desktop laptops) */}
        <section
          aria-label="Live Stationery Preview"
          className={`lg:col-span-7 lg:sticky lg:top-[76px] ${
            mobileTab === "preview" ? "block" : "hidden lg:block"
          }`}
        >
          <div className="space-y-4">
            {/* Compact Dropdown Controls for Layout, Paper Style & Pack Envelope */}
            <div className="rounded-[4px] border border-[rgba(200,147,66,0.2)] bg-[#110B0D] p-3 sm:p-4">
              <div
                className={`grid gap-3 ${
                  availableFormats.length > 1 &&
                  inputs.tool === "love-letter" &&
                  inputs.letterPackMode === "pack"
                    ? "grid-cols-1 sm:grid-cols-3"
                    : availableFormats.length > 1 ||
                        (inputs.tool === "love-letter" && inputs.letterPackMode === "pack")
                      ? "grid-cols-2"
                      : "grid-cols-1"
                }`}
              >
                {availableFormats.length > 1 ? (
                  <label className="block space-y-1">
                    <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#C89342]">
                      Layout
                    </span>
                    <div className="relative">
                      <select
                        aria-label="Select stationery layout"
                        data-testid="select-output-layout"
                        value={format}
                        onChange={(e) => {
                          const nextFmt = e.target.value as StationeryFormat;
                          if (inputs.tool === "date-affidavit") {
                            if (nextFmt === "grid-calendar") {
                              syncDateAffidavitSubMode("date-calendar");
                              return;
                            }
                            if (nextFmt === "official-stamp-paper") {
                              syncDateAffidavitSubMode("apology-affidavit");
                              return;
                            }
                          }
                          setFormat(nextFmt);
                        }}
                        className="w-full cursor-pointer appearance-none rounded-[4px] border border-[rgba(200,147,66,0.26)] bg-[#090607] py-2 pl-3 pr-8 text-xs font-medium text-[#F6EFE6] transition-colors focus:border-[#C89342] focus:outline-none sm:text-sm"
                      >
                        {availableFormats.map((fmt) => (
                          <option key={fmt.id} value={fmt.id} className="bg-[#090607]">
                            {fmt.label}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#C89342]"
                        aria-hidden="true"
                      />
                    </div>
                  </label>
                ) : null}

                <label className="block space-y-1">
                  <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#C89342]">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-full border border-white/30"
                      style={{ backgroundColor: PAPER_MOOD_META[effectivePaperMood].swatchBg }}
                    />
                    <span>Paper Style</span>
                  </span>
                  <div className="relative">
                    <select
                      aria-label="Select paper style"
                      data-testid="select-output-style"
                      value={effectivePaperMood}
                      onChange={(e) => {
                        const mid = e.target.value as PaperMood;
                        setPaperMood(mid);
                        setPaperTheme(PAPER_MOOD_META[mid].fallbackTheme);
                      }}
                      className="w-full cursor-pointer appearance-none rounded-[4px] border border-[rgba(200,147,66,0.26)] bg-[#090607] py-2 pl-3 pr-8 text-xs font-medium text-[#F6EFE6] transition-colors focus:border-[#C89342] focus:outline-none sm:text-sm"
                    >
                      {(Object.keys(PAPER_MOOD_META) as PaperMood[]).map((mid) => (
                        <option key={mid} value={mid} className="bg-[#090607]">
                          {PAPER_MOOD_META[mid].label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#C89342]"
                      aria-hidden="true"
                    />
                  </div>
                </label>

                {inputs.tool === "love-letter" && inputs.letterPackMode === "pack" ? (
                  <label className="block space-y-1">
                    <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#C89342]">
                      Envelope
                    </span>
                    <div className="relative">
                      <select
                        aria-label="Select envelope"
                        data-testid="select-output-envelope"
                        value={String(activePackIndex)}
                        onChange={(e) => setActivePackIndex(Number(e.target.value))}
                        className="w-full cursor-pointer appearance-none rounded-[4px] border border-[rgba(200,147,66,0.26)] bg-[#090607] py-2 pl-3 pr-8 text-xs font-medium text-[#F6EFE6] transition-colors focus:border-[#C89342] focus:outline-none sm:text-sm"
                      >
                        {letterPack.map((item, idx) => (
                          <option key={item.id} value={idx} className="bg-[#090607]">
                            #{idx + 1} · {item.trigger}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#C89342]"
                        aria-hidden="true"
                      />
                    </div>
                  </label>
                ) : null}
              </div>
            </div>

            {/* Live Click-to-Edit Sheet */}
            <div className="rounded-[4px] border border-[rgba(200,147,66,0.2)] bg-[#110B0D] p-3 sm:p-5">
              {inputs.tool !== "coffee-questions" ? (
                <>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#9A8A82]">
                    <span className="hidden sm:inline">Tap any line below to edit directly</span>
                    <div className="flex flex-wrap items-center gap-2 ml-auto">
                      <button
                        type="button"
                        data-testid="btn-quick-edit-sheet"
                        onClick={() => setShowQuickEditFields((v) => !v)}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-[4px] border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          showQuickEditFields
                            ? "border-[#C89342] bg-[#261319] text-[#F6EFE6]"
                            : "border-[rgba(200,147,66,0.24)] bg-[#090607] text-[#D8CCC4] hover:border-[#C89342] hover:text-[#F6EFE6]"
                        }`}
                      >
                        <Edit3 className="h-3 w-3 text-[#C89342]" />
                        <span>{showQuickEditFields ? "Close Edit" : "Edit Text"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleResetEdits}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-[4px] border border-[rgba(200,147,66,0.24)] bg-[#090607] px-2.5 py-1 text-[11px] font-medium text-[#D8CCC4] transition-colors hover:border-[#C89342] hover:text-[#F6EFE6]"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Reset</span>
                      </button>
                      <button
                        type="button"
                        disabled={isGenerating}
                        onClick={handleRegenerate}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-[4px] border border-[#C89342]/50 bg-[#8B1E3B] px-2.5 py-1 text-[11px] font-medium text-[#F6EFE6] transition-colors hover:bg-[#9E2445] disabled:opacity-60"
                      >
                        {isGenerating ? (
                          <Loader2 className="h-3 w-3 animate-spin text-[#D9A754]" />
                        ) : (
                          <RefreshCw className="h-3 w-3 text-[#D9A754]" />
                        )}
                        <span>{isGenerating ? "Drafting…" : "Regenerate"}</span>
                      </button>
                    </div>
                  </div>

                  {showQuickEditFields ? (
                    <div className="mb-4 grid grid-cols-1 gap-2.5 rounded-[4px] border border-[rgba(200,147,66,0.22)] bg-[#090607] p-3 sm:grid-cols-2">
                      <label className="block space-y-1 sm:col-span-2">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#C89342]">
                          Headline
                        </span>
                        <input
                          type="text"
                          value={activeDraft.title}
                          onChange={(e) =>
                            handleActiveDraftChange({ ...activeDraft, title: e.target.value })
                          }
                          className="w-full rounded-[4px] border border-[rgba(200,147,66,0.24)] bg-[#110B0D] px-2.5 py-1.5 text-xs text-[#F6EFE6] focus:border-[#C89342] focus:outline-none"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#C89342]">
                          Salutation
                        </span>
                        <input
                          type="text"
                          value={activeDraft.salutation}
                          onChange={(e) =>
                            handleActiveDraftChange({ ...activeDraft, salutation: e.target.value })
                          }
                          className="w-full rounded-[4px] border border-[rgba(200,147,66,0.24)] bg-[#110B0D] px-2.5 py-1.5 text-xs text-[#F6EFE6] focus:border-[#C89342] focus:outline-none"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#C89342]">
                          Sign-off
                        </span>
                        <input
                          type="text"
                          value={activeDraft.sign_off}
                          onChange={(e) =>
                            handleActiveDraftChange({ ...activeDraft, sign_off: e.target.value })
                          }
                          className="w-full rounded-[4px] border border-[rgba(200,147,66,0.24)] bg-[#110B0D] px-2.5 py-1.5 text-xs text-[#F6EFE6] focus:border-[#C89342] focus:outline-none"
                        />
                      </label>
                      <label className="block space-y-1 sm:col-span-2">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#C89342]">
                          Body Note
                        </span>
                        <textarea
                          rows={2}
                          value={activeDraft.paragraphs[0] ?? ""}
                          onChange={(e) => {
                            const nextParas = [...activeDraft.paragraphs];
                            nextParas[0] = e.target.value;
                            handleActiveDraftChange({ ...activeDraft, paragraphs: nextParas });
                          }}
                          className="w-full rounded-[4px] border border-[rgba(200,147,66,0.24)] bg-[#110B0D] px-2.5 py-1.5 text-xs text-[#F6EFE6] focus:border-[#C89342] focus:outline-none"
                        />
                      </label>
                    </div>
                  ) : null}
                </>
              ) : null}

              {inputs.tool === "coffee-questions" ? (
                <>
                  <CoffeeQuestionDeck
                    questions={activeQuestionsList}
                    favoriteIds={favoriteQuestionIds}
                    onToggleFavorite={(id) =>
                      setFavoriteQuestionIds((prev) =>
                        prev.includes(id)
                          ? prev.filter((x) => x !== id)
                          : prev.length < 25
                            ? [...prev, id]
                            : prev
                      )
                    }
                    paperTheme={paperTheme}
                    paperMood={paperMood}
                    deckId={inputs.questionDeck}
                    draft={activeDraft}
                    activeStage={inputs.stage}
                    onSelectStage={(nextStage) =>
                      handleInputsChange({
                        ...inputs,
                        stage: nextStage,
                        questionDeck: STAGE_TO_DECK_MAP[nextStage],
                        longDistanceContext: nextStage === "long-distance",
                      })
                    }
                  />
                  {/* Hidden ref node for 25-card A4 PDF export */}
                  <div className="pointer-events-none fixed -left-[9999px] top-0" aria-hidden="true">
                    <div ref={standardExportRef}>
                      <StationeryRenderer
                        format="question-deck"
                        paperTheme={paperTheme}
                        paperMood={paperMood}
                        draft={activeDraft}
                        deckTitle={QUESTION_DECK_META[inputs.questionDeck].title}
                        questions={pocketExportQuestions}
                        editable={false}
                      />
                    </div>
                  </div>
                </>
              ) : (
                <div ref={standardExportRef}>
                  <StationeryRenderer
                    format={format}
                    paperTheme={paperTheme}
                    paperMood={paperMood}
                    draft={activeDraft}
                    chapterLabel={
                      resolvedStageConfig
                        ? `Chapter ${resolvedStageConfig.numeral} • ${resolvedStageConfig.title}`
                        : undefined
                    }
                    songWhisper={inputs.tool === "love-letter" ? songWhisper : undefined}
                    calendarItems={calendarItems}
                    affidavitMeta={affidavitMeta}
                    coupons={coupons}
                    couponValidity={inputs.couponValidity}
                    milestones={milestones}
                    mentalLoadDuties={mentalLoadDuties}
                    appreciationEntries={appreciationEntries}
                    sparkCards={sparkCards}
                    coopActivities={coopActivities}
                    keepsakeCardData={keepsakeCardData}
                    editable={true}
                    onDraftChange={handleActiveDraftChange}
                    onCalendarToggle={(id) =>
                      setCalendarItems((prev) =>
                        prev.map((item) =>
                          item.id === id ? { ...item, completed: !item.completed } : item
                        )
                      )
                    }
                    onCalendarItemChange={(id, field, value) =>
                      setCalendarItems((prev) =>
                        prev.map((item) =>
                          item.id === id ? { ...item, [field]: value } : item
                        )
                      )
                    }
                    onSwapCalendarItem={(id) =>
                      setCalendarItems((prev) =>
                        prev.map((item) => {
                          if (item.id !== id) return item;
                          const nextIdea = getSwapDateIdea({
                            mode: inputs.dateMode,
                            budget: inputs.budgetTier,
                            currentTitle: item.title,
                          });
                          return {
                            ...item,
                            title: nextIdea.title,
                            detail: nextIdea.detail,
                            budgetNote: nextIdea.budget,
                          };
                        })
                      )
                    }
                    onAffidavitChange={setAffidavitMeta}
                    onCouponChange={(id, field, value) =>
                      setCoupons((prev) =>
                        prev.map((c) => (c.id === id ? { ...c, [field]: value } : c))
                      )
                    }
                    onMilestoneChange={(id, field, value) =>
                      setMilestones((prev) =>
                        prev.map((m) => (m.id === id ? { ...m, [field]: value } : m))
                      )
                    }
                    onMentalLoadDutyChange={(id, field, value) =>
                      setMentalLoadDuties((prev) =>
                        prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
                      )
                    }
                    onAppreciationEntryChange={(id, field, value) =>
                      setAppreciationEntries((prev) =>
                        prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
                      )
                    }
                    onSparkCardChange={(id, field, value) =>
                      setSparkCards((prev) =>
                        prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
                      )
                    }
                    onCoopActivityChange={(id, field, value) =>
                      setCoopActivities((prev) =>
                        prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
                      )
                    }
                    onKeepsakeItemChange={(id, field, value) =>
                      setKeepsakeCardData((prev) =>
                        prev
                          ? {
                              ...prev,
                              items: prev.items.map((it) =>
                                it.id === id ? { ...it, [field]: value } : it
                              ),
                            }
                          : prev
                      )
                    }
                    onSecretRevealNoteChange={(value) =>
                      setKeepsakeCardData((prev) =>
                        prev ? { ...prev, secretRevealNote: value } : prev
                      )
                    }
                  />
                </div>
              )}
            </div>

            {/* Download Action Bar (full-width thumb-friendly grid on mobile) */}
            <div className="flex flex-col gap-3 rounded-[3px] border border-[rgba(200,147,66,0.2)] bg-[#110B0D] p-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:p-4">
              <div className="flex items-center justify-between gap-2 sm:justify-start">
                <span className="text-xs font-medium tracking-[0.04em] text-[#B8A9A1]">
                  Download
                </span>
                {exportStatus ? (
                  <span className="rounded-[3px] border border-[#C89342]/45 bg-[#1A1114] px-2.5 py-0.5 text-[11px] font-medium text-[#F6EFE6]">
                    {exportStatus}
                  </span>
                ) : null}
              </div>

              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
                <button
                  type="button"
                  onClick={handleExportPdf}
                  className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-[3px] border border-[rgba(200,147,66,0.28)] bg-[#090607] px-3 py-2 text-xs font-medium text-[#F6EFE6] transition-colors hover:border-[#C89342] sm:px-3.5"
                >
                  <FileText className="h-3.5 w-3.5 text-[#C89342]" />
                  <span>PDF</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportStory}
                  className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-[3px] border border-[rgba(200,147,66,0.28)] bg-[#090607] px-3 py-2 text-xs font-medium text-[#F6EFE6] transition-colors hover:border-[#C89342] sm:px-3.5"
                >
                  <Smartphone className="h-3.5 w-3.5 text-[#C89342]" />
                  <span>Photo / PNG</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSecretModalOpen(true)}
                  className="col-span-2 inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-[3px] border border-[#C89342]/50 bg-[#8B1E3B] px-4 py-2 text-xs font-medium text-[#F6EFE6] transition-colors hover:bg-[#9E2445] sm:col-span-1"
                >
                  <Link2 className="h-3.5 w-3.5 text-[#D9A754]" />
                  <span>Secret Link</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Off-screen 9:16 Story Renderer (true 540x960 layout @ pixelRatio 2 = 1080x1920 PNG) */}
      <div className="pointer-events-none fixed left-[-10000px] top-0 -z-50 w-[540px]" aria-hidden="true">
        <div ref={storyExportRef}>
          <StationeryRenderer
            format={inputs.tool === "coffee-questions" ? "question-deck" : format}
            paperTheme={paperTheme}
            paperMood={paperMood}
            draft={activeDraft}
            chapterLabel={
              resolvedStageConfig
                ? `Chapter ${resolvedStageConfig.numeral} • ${resolvedStageConfig.title}`
                : undefined
            }
            songWhisper={inputs.tool === "love-letter" ? songWhisper : undefined}
            deckTitle={
              inputs.tool === "coffee-questions"
                ? QUESTION_DECK_META[inputs.questionDeck].title
                : undefined
            }
            calendarItems={calendarItems}
            affidavitMeta={affidavitMeta}
            coupons={coupons}
            couponValidity={inputs.couponValidity}
            milestones={milestones}
            questions={pocketExportQuestions}
            mentalLoadDuties={mentalLoadDuties}
            appreciationEntries={appreciationEntries}
            sparkCards={sparkCards}
            coopActivities={coopActivities}
            keepsakeCardData={keepsakeCardData}
            editable={false}
            exportVariant="story-9-16"
          />
        </div>
      </div>

      {/* Off-screen Multi-Page Pack Nodes */}
      {inputs.tool === "love-letter" && inputs.letterPackMode === "pack" ? (
        <div className="pointer-events-none fixed left-[-10000px] top-0 -z-50 w-[672px]" aria-hidden="true">
          {letterPack.map((item, idx) => (
            <div
              key={item.id}
              ref={(el) => {
                packExportRefs.current[idx] = el;
              }}
            >
              <StationeryRenderer
                format={format}
                paperTheme={paperTheme}
                paperMood={paperMood}
                draft={item.draft}
                songWhisper={songWhisper}
                editable={false}
              />
            </div>
          ))}
        </div>
      ) : null}

      {/* Secret Envelope Modal */}
      <SecretLinkModal
        open={secretModalOpen}
        onClose={() => setSecretModalOpen(false)}
        inputs={inputs}
        format={format}
        paperTheme={paperTheme}
        paperMood={paperMood}
        draft={activeDraft}
        calendarItems={calendarItems}
        affidavitMeta={affidavitMeta}
        coupons={coupons}
        milestones={milestones}
        letterPack={letterPack}
        questions={pocketExportQuestions}
        mentalLoadDuties={mentalLoadDuties}
        appreciationEntries={appreciationEntries}
        sparkCards={sparkCards}
        coopActivities={coopActivities}
        keepsakeCardData={keepsakeCardData}
        songWhisper={inputs.tool === "love-letter" ? songWhisper : undefined}
        deckTitle={
          inputs.tool === "coffee-questions"
            ? QUESTION_DECK_META[inputs.questionDeck].title
            : undefined
        }
        chapterLabel={
          resolvedStageConfig
            ? `Chapter ${resolvedStageConfig.numeral} • ${resolvedStageConfig.title}`
            : undefined
        }
      />
    </div>
  );
}
