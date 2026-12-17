"use client";

import React from "react";
import { Check, RefreshCw } from "lucide-react";
import {
  type AffidavitMeta,
  type AppreciationEntry,
  type CalendarItem,
  type CoffeeQuestion,
  type CoopActivityItem,
  type CouponItem,
  type DraftContent,
  type KeepsakeCardData,
  type MentalLoadDuty,
  type PaperMood,
  type PaperTheme,
  type SparkPromptCard,
  type StationeryFormat,
  type TimelineMilestone,
} from "@/types/lovekarlo";
import EditableText from "@/components/stationery/EditableText";
import WaxSeal from "@/components/stationery/WaxSeal";
import { getTimelineInitials } from "@/lib/draftSynthesizer";

interface StationeryRendererProps {
  format: StationeryFormat;
  paperTheme: PaperTheme;
  paperMood?: PaperMood;
  draft: DraftContent;
  chapterLabel?: string;
  songWhisper?: string;
  deckTitle?: string;
  calendarItems?: CalendarItem[];
  affidavitMeta?: AffidavitMeta;
  interactiveAffidavit?: boolean;
  affidavitVerdict?: "pardoned" | "ice-cream-owed" | null;
  onAffidavitVerdict?: (verdict: "pardoned" | "ice-cream-owed") => void;
  coupons?: CouponItem[];
  couponValidity?: string;
  redeemedCouponIds?: Record<string, string>;
  interactiveRedeem?: boolean;
  milestones?: TimelineMilestone[];
  questions?: CoffeeQuestion[];
  mentalLoadDuties?: MentalLoadDuty[];
  appreciationEntries?: AppreciationEntry[];
  sparkCards?: SparkPromptCard[];
  coopActivities?: CoopActivityItem[];
  keepsakeCardData?: KeepsakeCardData;
  interactiveGuess?: boolean;
  selectedGuessIndex?: number | null;
  onSelectGuessIndex?: (index: number) => void;
  editable?: boolean;
  onDraftChange?: (next: DraftContent) => void;
  onCalendarToggle?: (id: string) => void;
  onCalendarItemChange?: (id: string, field: "title" | "detail", value: string) => void;
  onSwapCalendarItem?: (id: string) => void;
  onAffidavitChange?: (next: AffidavitMeta) => void;
  onCouponChange?: (id: string, field: "title" | "finePrint", value: string) => void;
  onRedeemCoupon?: (id: string) => void;
  onMilestoneChange?: (
    id: string,
    field: "date" | "place" | "title" | "memory",
    value: string
  ) => void;
  onMentalLoadDutyChange?: (
    id: string,
    field: "owner" | "duty" | "cadence",
    value: string
  ) => void;
  onAppreciationEntryChange?: (
    id: string,
    field: "notice" | "impact",
    value: string
  ) => void;
  onSparkCardChange?: (
    id: string,
    field: "cueTag" | "opener" | "whyItWorks",
    value: string
  ) => void;
  onCoopActivityChange?: (
    id: string,
    field: "modeTag" | "title" | "rule" | "stakes",
    value: string
  ) => void;
  onKeepsakeItemChange?: (
    id: string,
    field: "label" | "value" | "meta",
    value: string
  ) => void;
  onSecretRevealNoteChange?: (value: string) => void;
  exportVariant?: "standard" | "story-9-16";
}

function getInitials(signOff: string, salutation: string): string {
  const fromSign = signOff.replace(/[^a-zA-Z\s]/g, "").trim().split(/\s+/).pop()?.[0];
  const fromSal = salutation.replace(/[^a-zA-Z\s]/g, "").trim().split(/\s+/).pop()?.[0];
  return `${fromSign || "K"}${fromSal || ""}`.slice(0, 2).toUpperCase();
}

function getThemeStyles(
  paperTheme: PaperTheme,
  format: StationeryFormat,
  paperMood?: PaperMood
) {
  if (paperMood === "ivory-linen") {
    return {
      isDark: false,
      surface:
        "bg-[#FBF2F4] text-[#2B0C14] border-[#C89342]/65 [&_h1]:text-[#6B0F28] [&_h2]:text-[#6B0F28] [&_h3]:text-[#6B0F28] linen-weave",
      cardInner: "bg-[#FFFAFA] border-[#C89342]/38",
      muted: "text-[#7B1E37]/85",
      rule: "border-[#C89342]/40",
      stampBg: "border-[#8B1E3B]/50 bg-[#F5D8DF]",
      storyBg: "bg-[#FBF2F4] text-[#2B0C14]",
    };
  }
  if (paperMood === "warm-parchment") {
    return {
      isDark: false,
      surface:
        "bg-[#F7EDD8] text-[#28160B] border-[#B8862D]/65 [&_h1]:text-[#5C2D0C] [&_h2]:text-[#5C2D0C] [&_h3]:text-[#5C2D0C]",
      cardInner: "bg-[#FFFCF5] border-[#B8862D]/40",
      muted: "text-[#783D19]/85",
      rule: "border-[#B8862D]/40",
      stampBg: "border-[#9A6B1E]/60 bg-[#F1DFA8]",
      storyBg: "bg-[#F7EDD8] text-[#28160B]",
    };
  }
  if (paperMood === "ink-black") {
    return {
      isDark: true,
      surface:
        "bg-[#120A0D] text-[#F6EFE6] border-[#C89342]/65 [&_p]:text-[#EFE4DA]/90 [&_h1]:text-[#D9A754] [&_h2]:text-[#D9A754] [&_h3]:text-[#D9A754]",
      cardInner: "bg-[#1C1014] border-[#C89342]/35 text-[#F6EFE6]",
      muted: "text-[#C8B4AA]",
      rule: "border-[#C89342]/35",
      stampBg: "border-[#C89342]/55 bg-[#190D11] text-[#D9A754]",
      storyBg: "bg-[#120A0D] text-[#F6EFE6]",
    };
  }
  if (paperMood === "aged-parchment") {
    return {
      isDark: true,
      surface:
        "bg-[#380A17] text-[#F6EFE6] border-[#C89342]/65 [&_p]:text-[#F6EFE6]/92 [&_h1]:text-[#D9A754] [&_h2]:text-[#D9A754] [&_h3]:text-[#D9A754] paper-grain-aged",
      cardInner: "bg-[#4F1123]/80 border-[#C89342]/40 text-[#F6EFE6]",
      muted: "text-[#D9A754]/90",
      rule: "border-[#C89342]/40",
      stampBg: "border-[#C89342]/60 bg-[#430D1B] text-[#D9A754]",
      storyBg: "bg-[#380A17] text-[#F6EFE6]",
    };
  }

  const theme: PaperTheme = format === "midnight-gold" ? "obsidian-gold" : paperTheme;
  switch (theme) {
    case "wine-noir":
      return {
        isDark: true,
        surface:
          "bg-gradient-to-br from-[#1E0810] via-[#15070B] to-[#0D0306] text-[#FFE8EE] border-[#E8A849]/55 [&_h1]:text-[#F5D68A] [&_h2]:text-[#F5D68A]",
        cardInner: "bg-[#280B14] border-[#E8A849]/35",
        muted: "text-[#F4A2B0]/80",
        rule: "border-[#E8A849]/35",
        stampBg: "border-[#E8A849]/60 bg-[#2C0B16]",
        storyBg: "bg-[#120509] text-[#FFE8EE]",
      };
    case "crimson-velvet":
      return {
        isDark: true,
        surface:
          "bg-gradient-to-br from-[#4D0E1F] via-[#3B0A17] to-[#28060F] text-[#FFF0F3] border-[#F5D68A]/65 [&_h1]:text-[#F5D68A] [&_h2]:text-[#F5D68A]",
        cardInner: "bg-[#5B1125] border-[#F5D68A]/40",
        muted: "text-[#F5D68A]/85",
        rule: "border-[#F5D68A]/40",
        stampBg: "border-[#F5D68A]/65 bg-[#530E20]",
        storyBg: "bg-[#370714] text-[#FFF0F3]",
      };
    case "ivory-parchment":
      return {
        isDark: false,
        surface:
          "bg-gradient-to-br from-[#FFF0F3] via-[#FCE2E8] to-[#F7CAD5] text-[#350B16] border-[#C89342]/65 [&_h1]:text-[#6B0F28] [&_h2]:text-[#6B0F28]",
        cardInner: "bg-[#FFF7F9] border-[#C89342]/40",
        muted: "text-[#83213D]/75",
        rule: "border-[#C89342]/40",
        stampBg: "border-[#9F1239]/55 bg-[#FAD8E2]",
        storyBg: "bg-[#FCE4EA] text-[#350B16]",
      };
    case "obsidian-gold":
    default:
      return {
        isDark: true,
        surface:
          "bg-gradient-to-br from-[#17120E] via-[#110E0B] to-[#090705] text-[#F5EFE4] border-[#F2C96E]/60 [&_h1]:text-[#F2C96E] [&_h2]:text-[#F2C96E]",
        cardInner: "bg-[#1D1813] border-[#F2C96E]/35",
        muted: "text-[#F2C96E]/75",
        rule: "border-[#F2C96E]/40",
        stampBg: "border-[#F2C96E]/60 bg-[#1B1611]",
        storyBg: "bg-[#090807] text-[#F5EFE4]",
      };
  }
}

export default function StationeryRenderer({
  format,
  paperTheme,
  paperMood,
  draft,
  chapterLabel,
  songWhisper,
  deckTitle,
  calendarItems = [],
  affidavitMeta,
  interactiveAffidavit = false,
  affidavitVerdict = null,
  onAffidavitVerdict,
  coupons = [],
  couponValidity = "Redeemable Anytime",
  redeemedCouponIds = {},
  interactiveRedeem = false,
  milestones = [],
  questions = [],
  mentalLoadDuties = [],
  appreciationEntries = [],
  sparkCards = [],
  coopActivities = [],
  keepsakeCardData,
  interactiveGuess = false,
  selectedGuessIndex = null,
  onSelectGuessIndex,
  editable = false,
  onDraftChange,
  onCalendarToggle,
  onCalendarItemChange,
  onSwapCalendarItem,
  onAffidavitChange,
  onCouponChange,
  onRedeemCoupon,
  onMilestoneChange,
  onMentalLoadDutyChange,
  onAppreciationEntryChange,
  onSparkCardChange,
  onCoopActivityChange,
  onKeepsakeItemChange,
  onSecretRevealNoteChange,
  exportVariant = "standard",
}: StationeryRendererProps) {
  const palette = getThemeStyles(paperTheme, format, paperMood);

  const updateField = <K extends keyof DraftContent>(key: K, value: DraftContent[K]) => {
    if (!onDraftChange) return;
    onDraftChange({ ...draft, [key]: value });
  };

  const updateParagraph = (index: number, value: string) => {
    if (!onDraftChange) return;
    const next = [...draft.paragraphs];
    next[index] = value;
    onDraftChange({ ...draft, paragraphs: next });
  };

  const initials = format.startsWith("timeline-")
    ? getTimelineInitials(draft.title, draft.sign_off, draft.salutation)
    : getInitials(draft.sign_off, draft.salutation);

  const renderInnerStationery = () => {
    // 1. BOOK PAGE
    if (format === "book-page") {
      return (
        <article
          className={`relative mx-auto w-full max-w-2xl rounded-[3px] border p-5 shadow-paper sm:p-11 ${palette.surface}`}
        >
          <div
            className={`mb-5 flex flex-col gap-1 border-b pb-3 text-[11px] uppercase tracking-[0.16em] sm:mb-6 ${palette.rule} ${
              palette.isDark ? "text-[#D9A754]" : "text-[#8A5E1E]"
            }`}
          >
            {chapterLabel ? <span className="font-medium">{chapterLabel}</span> : null}
            <EditableText
              value={draft.date_stamp}
              onChange={(v) => updateField("date_stamp", v)}
              editable={editable}
              tag="span"
              className={`text-[10px] tracking-[0.1em] ${palette.muted}`}
              ariaLabel="Date stamp"
            />
          </div>

          <EditableText
            value={draft.title}
            onChange={(v) => updateField("title", v)}
            editable={editable}
            tag="h1"
            className="mb-3 font-serif text-3xl font-semibold tracking-tight sm:text-4xl"
            ariaLabel="Title"
          />

          <div
            className={`mb-6 h-px w-20 ${
              palette.isDark ? "bg-[#C89342]/65" : "bg-[#9A6E28]/50"
            }`}
          />

          <EditableText
            value={draft.salutation}
            onChange={(v) => updateField("salutation", v)}
            editable={editable}
            tag="p"
            className={`mb-5 font-serif text-lg italic ${palette.muted}`}
            ariaLabel="Salutation"
          />

          <div className="space-y-4 font-serif text-[17px] leading-relaxed sm:text-[18px]">
            {draft.paragraphs.map((para, idx) => (
              <EditableText
                key={idx}
                value={para}
                onChange={(v) => updateParagraph(idx, v)}
                editable={editable}
                multiline
                tag="p"
                className={idx === 0 ? "drop-cap" : ""}
                ariaLabel={`Paragraph ${idx + 1}`}
              />
            ))}
          </div>

          <div className={`mt-8 flex items-end justify-between gap-4 border-t pt-5 ${palette.rule}`}>
            <div className="min-w-0 flex-1 space-y-1">
              <EditableText
                value={draft.sign_off}
                onChange={(v) => updateField("sign_off", v)}
                editable={editable}
                tag="p"
                className="font-serif text-lg font-medium"
                ariaLabel="Sign off"
              />
              {draft.postscript !== undefined ? (
                <EditableText
                  value={draft.postscript}
                  onChange={(v) => updateField("postscript", v)}
                  editable={editable}
                  tag="p"
                  className={`font-serif text-sm italic ${palette.muted}`}
                  ariaLabel="Postscript"
                />
              ) : null}
            </div>
            <span className="shrink-0 whitespace-nowrap font-serif text-xs tracking-widest text-gold">
              — 01 —
            </span>
          </div>
        </article>
      );
    }

    // 2. VINTAGE GAZETTE
    if (format === "vintage-gazette") {
      return (
        <article
          className={`relative mx-auto w-full max-w-2xl rounded-sm border p-6 shadow-paper sm:p-9 ${palette.surface}`}
        >
          <div className={`border-b-2 pb-3 text-center ${palette.isDark ? "border-[#E8A849]" : "border-[#C89342]"}`}>
            <h2 className="font-serif text-2xl font-bold uppercase tracking-[0.14em] sm:text-3xl">
              The Chronicle
            </h2>
          </div>

          <div
            className={`flex flex-wrap items-center justify-between gap-2 border-b py-2 text-[11px] font-mono uppercase tracking-wider ${palette.rule} ${palette.muted}`}
          >
            <EditableText
              value={draft.date_stamp}
              onChange={(v) => updateField("date_stamp", v)}
              editable={editable}
              tag="span"
              ariaLabel="Date stamp"
            />
            <span>Special Edition</span>
          </div>

          <div className="my-5 text-center">
            <EditableText
              value={draft.title}
              onChange={(v) => updateField("title", v)}
              editable={editable}
              tag="h1"
              className="font-serif text-2xl font-bold uppercase leading-tight tracking-wide sm:text-3xl"
              ariaLabel="Headline"
            />
            <EditableText
              value={draft.salutation}
              onChange={(v) => updateField("salutation", v)}
              editable={editable}
              tag="p"
              className={`mt-2 font-serif text-base italic ${palette.muted}`}
              ariaLabel="Subhead"
            />
          </div>

          <div className={`grid grid-cols-1 gap-5 border-t pt-5 md:grid-cols-2 ${palette.rule}`}>
            <div className="space-y-3.5 font-serif text-[15.5px] leading-relaxed">
              {draft.paragraphs
                .filter((_, idx) => idx % 2 === 0)
                .map((para, idx) => {
                  const realIdx = idx * 2;
                  return (
                    <EditableText
                      key={realIdx}
                      value={para}
                      onChange={(v) => updateParagraph(realIdx, v)}
                      editable={editable}
                      multiline
                      tag="p"
                      className={realIdx === 0 ? "drop-cap" : ""}
                      ariaLabel={`Column 1 paragraph ${idx + 1}`}
                    />
                  );
                })}
            </div>
            <div
              className={`space-y-3.5 font-serif text-[15.5px] leading-relaxed md:border-l md:pl-5 ${palette.rule}`}
            >
              {draft.paragraphs
                .filter((_, idx) => idx % 2 === 1)
                .map((para, idx) => {
                  const realIdx = idx * 2 + 1;
                  return (
                    <EditableText
                      key={realIdx}
                      value={para}
                      onChange={(v) => updateParagraph(realIdx, v)}
                      editable={editable}
                      multiline
                      tag="p"
                      ariaLabel={`Column 2 paragraph ${idx + 1}`}
                    />
                  );
                })}
              <div className={`mt-4 border-t pt-3 ${palette.rule}`}>
                <EditableText
                  value={draft.sign_off}
                  onChange={(v) => updateField("sign_off", v)}
                  editable={editable}
                  tag="p"
                  className="font-serif text-sm font-semibold uppercase tracking-wider"
                  ariaLabel="Sign off"
                />
                {draft.postscript ? (
                  <EditableText
                    value={draft.postscript}
                    onChange={(v) => updateField("postscript", v)}
                    editable={editable}
                    tag="p"
                    className={`mt-1 font-serif text-xs italic ${palette.muted}`}
                    ariaLabel="Postscript"
                  />
                ) : null}
              </div>
            </div>
          </div>
        </article>
      );
    }

    // 3. MINIMALIST POSTCARD
    if (format === "minimalist-postcard") {
      return (
        <article
          className={`relative mx-auto w-full max-w-2xl rounded-sm border p-6 shadow-paper sm:p-8 ${palette.surface}`}
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
            <div className="space-y-3.5 md:col-span-7">
              <EditableText
                value={draft.title}
                onChange={(v) => updateField("title", v)}
                editable={editable}
                tag="h1"
                className="font-serif text-2xl font-semibold tracking-tight"
                ariaLabel="Postcard title"
              />
              <EditableText
                value={draft.salutation}
                onChange={(v) => updateField("salutation", v)}
                editable={editable}
                tag="p"
                className={`font-serif text-base italic ${palette.muted}`}
                ariaLabel="Salutation"
              />
              <div className="space-y-3 font-serif text-[15.5px] leading-relaxed">
                {draft.paragraphs.map((para, idx) => (
                  <EditableText
                    key={idx}
                    value={para}
                    onChange={(v) => updateParagraph(idx, v)}
                    editable={editable}
                    multiline
                    tag="p"
                    ariaLabel={`Paragraph ${idx + 1}`}
                  />
                ))}
              </div>
            </div>

            <div
              className={`flex flex-col justify-between border-t pt-5 md:col-span-5 md:border-l md:border-t-0 md:pl-6 md:pt-0 ${palette.rule}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.25em] text-gold">
                    Par Avion
                  </span>
                  <EditableText
                    value={draft.date_stamp}
                    onChange={(v) => updateField("date_stamp", v)}
                    editable={editable}
                    tag="p"
                    className={`font-mono text-[11px] ${palette.muted}`}
                    ariaLabel="Date stamp"
                  />
                </div>
                <div className="flex h-16 w-14 flex-col items-center justify-center border-2 border-dashed border-gold/75 bg-gold/15 p-1 text-center">
                  <span className="font-serif text-sm font-bold tracking-widest text-gold">
                    {initials}
                  </span>
                  <span className="font-mono text-[8px] uppercase tracking-wider text-gold">
                    POST · IN
                  </span>
                </div>
              </div>

              <div className="my-6 space-y-3">
                <div className={`border-b pb-1.5 ${palette.rule}`}>
                  <EditableText
                    value={draft.sign_off}
                    onChange={(v) => updateField("sign_off", v)}
                    editable={editable}
                    tag="p"
                    className="font-serif text-base font-medium"
                    ariaLabel="Sign off"
                  />
                </div>
                <div className={`border-b pb-1.5 ${palette.rule}`}>
                  <EditableText
                    value={draft.postscript ?? "P.S. Agli chai aur chaandni shaam sirf tumhare naam."}
                    onChange={(v) => updateField("postscript", v)}
                    editable={editable}
                    tag="p"
                    className={`font-serif text-xs italic ${palette.muted}`}
                    ariaLabel="Postscript"
                  />
                </div>
                <div className={`h-4 border-b ${palette.rule}`} />
              </div>
            </div>
          </div>
        </article>
      );
    }

    // 4 & 5. CLASSIC LETTERHEAD & MIDNIGHT BLACK & GOLD
    if (format === "classic-letterhead" || format === "midnight-gold") {
      return (
        <article
          className={`relative mx-auto w-full max-w-2xl rounded-sm border p-4 shadow-paper sm:p-11 ${palette.surface}`}
        >
          <div className={`border p-4 sm:p-8 ${palette.rule}`}>
            <div className="mb-6 flex flex-col items-center text-center">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-gold/70 bg-gold/10 font-serif text-sm font-semibold tracking-widest text-gold">
                {initials}
              </div>
              <EditableText
                value={draft.date_stamp}
                onChange={(v) => updateField("date_stamp", v)}
                editable={editable}
                tag="p"
                className="font-mono text-[11px] uppercase tracking-[0.22em] text-gold"
                ariaLabel="Date stamp"
              />
              <EditableText
                value={draft.title}
                onChange={(v) => updateField("title", v)}
                editable={editable}
                tag="h1"
                className="mt-2 font-serif text-2xl font-semibold tracking-tight sm:text-3xl"
                ariaLabel="Title"
              />
              {songWhisper ? (
                <p className={`mt-2 font-serif text-xs italic ${palette.muted}`}>
                  {songWhisper}
                </p>
              ) : null}
            </div>

            <EditableText
              value={draft.salutation}
              onChange={(v) => updateField("salutation", v)}
              editable={editable}
              tag="p"
              className={`mb-4 font-serif text-lg italic ${palette.muted}`}
              ariaLabel="Salutation"
            />

            <div className="space-y-4 font-serif text-[17px] leading-relaxed">
              {draft.paragraphs.map((para, idx) => (
                <EditableText
                  key={idx}
                  value={para}
                  onChange={(v) => updateParagraph(idx, v)}
                  editable={editable}
                  multiline
                  tag="p"
                  ariaLabel={`Paragraph ${idx + 1}`}
                />
              ))}
            </div>

            <div className="mt-8 flex items-end justify-between gap-4">
              <div className="min-w-0 flex-1 space-y-1.5">
                <EditableText
                  value={draft.sign_off}
                  onChange={(v) => updateField("sign_off", v)}
                  editable={editable}
                  tag="p"
                  className="font-serif text-lg font-medium"
                  ariaLabel="Sign off"
                />
                {draft.postscript ? (
                  <EditableText
                    value={draft.postscript}
                    onChange={(v) => updateField("postscript", v)}
                    editable={editable}
                    tag="p"
                    className={`font-serif text-sm italic ${palette.muted}`}
                    ariaLabel="Postscript"
                  />
                ) : null}
              </div>
              <WaxSeal
                monogram={initials[0] || "LK"}
                tone={format === "midnight-gold" ? "gold" : "crimson"}
                size="sm"
                className="shrink-0"
              />
            </div>
          </div>
        </article>
      );
    }

    // 6. TYPEWRITER DRAFT
    if (format === "typewriter-draft") {
      return (
        <article
          className={`relative mx-auto w-full max-w-2xl rounded-sm border p-7 shadow-paper sm:p-10 font-mono ${palette.surface}`}
        >
          <div className={`mb-6 flex flex-wrap items-center justify-between gap-2 border-b pb-3 text-[11px] ${palette.rule}`}>
            <span className="uppercase tracking-widest text-gold">
              TYPEWRITER DRAFT // LOCAL ONLY
            </span>
            <EditableText
              value={draft.date_stamp}
              onChange={(v) => updateField("date_stamp", v)}
              editable={editable}
              tag="span"
              className={palette.muted}
              ariaLabel="Date stamp"
            />
          </div>

          <EditableText
            value={draft.title}
            onChange={(v) => updateField("title", v)}
            editable={editable}
            tag="h1"
            className="mb-2 text-lg font-bold uppercase tracking-wide sm:text-xl"
            ariaLabel="Title"
          />

          {songWhisper ? (
            <p className="mb-4 text-[11px] italic text-gold">{songWhisper}</p>
          ) : (
            <div className="mb-3" />
          )}

          <EditableText
            value={draft.salutation}
            onChange={(v) => updateField("salutation", v)}
            editable={editable}
            tag="p"
            className={`mb-4 text-sm ${palette.muted}`}
            ariaLabel="Salutation"
          />

          <div className="space-y-4 border-l-2 border-gold/65 pl-4 text-sm leading-7">
            {draft.paragraphs.map((para, idx) => (
              <EditableText
                key={idx}
                value={para}
                onChange={(v) => updateParagraph(idx, v)}
                editable={editable}
                multiline
                tag="p"
                ariaLabel={`Paragraph ${idx + 1}`}
              />
            ))}
          </div>

          <div className={`mt-7 border-t pt-4 text-sm ${palette.rule}`}>
            <EditableText
              value={draft.sign_off}
              onChange={(v) => updateField("sign_off", v)}
              editable={editable}
              tag="p"
              className="font-bold"
              ariaLabel="Sign off"
            />
            {draft.postscript ? (
              <EditableText
                value={draft.postscript}
                onChange={(v) => updateField("postscript", v)}
                editable={editable}
                tag="p"
                className={`mt-1.5 text-xs ${palette.muted}`}
                ariaLabel="Postscript"
              />
            ) : null}
          </div>
        </article>
      );
    }

    // 7. GRID CALENDAR (with Swap Idea button!)
    if (format === "grid-calendar") {
      return (
        <article
          className={`relative mx-auto w-full max-w-2xl rounded-sm border p-6 shadow-paper sm:p-9 ${palette.surface}`}
        >
          <div className={`mb-5 border-b pb-4 ${palette.rule}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-gold">
                Date Calendar
              </span>
              <EditableText
                value={draft.date_stamp}
                onChange={(v) => updateField("date_stamp", v)}
                editable={editable}
                tag="span"
                className={`font-mono text-[11px] ${palette.muted}`}
                ariaLabel="Date stamp"
              />
            </div>
            <EditableText
              value={draft.title}
              onChange={(v) => updateField("title", v)}
              editable={editable}
              tag="h1"
              className="mt-1.5 font-serif text-2xl font-semibold sm:text-3xl"
              ariaLabel="Calendar title"
            />
            <EditableText
              value={draft.salutation}
              onChange={(v) => updateField("salutation", v)}
              editable={editable}
              tag="p"
              className="mt-1 font-serif text-base italic text-gold"
              ariaLabel="Couple line"
            />
            {draft.paragraphs[0] ? (
              <EditableText
                value={draft.paragraphs[0]}
                onChange={(v) => updateParagraph(0, v)}
                editable={editable}
                multiline
                tag="p"
                className={`mt-2 text-xs leading-relaxed ${palette.muted}`}
                ariaLabel="Calendar intro"
              />
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(exportVariant === "story-9-16" ? calendarItems.slice(0, 6) : calendarItems).map((item) => (
              <div
                key={item.id}
                className={`group rounded-sm border p-3.5 transition-colors ${palette.cardInner} ${
                  item.completed ? "opacity-75" : ""
                }`}
              >
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-gold">
                    {item.slotLabel}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {editable && onSwapCalendarItem ? (
                      <button
                        type="button"
                        onClick={() => onSwapCalendarItem(item.id)}
                        title="Swap for another Indian date idea"
                        className="inline-flex items-center gap-1 rounded border border-gold/40 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-gold transition-colors hover:bg-gold/15"
                      >
                        <RefreshCw className="h-2.5 w-2.5" />
                        <span>Swap</span>
                      </button>
                    ) : null}
                    <span className="rounded border border-gold/40 px-1.5 py-0.5 font-mono text-[10px] text-gold">
                      {item.budgetNote}
                    </span>
                    <button
                      type="button"
                      onClick={() => onCalendarToggle?.(item.id)}
                      aria-label={`Toggle ${item.title}`}
                      className={`flex h-5 w-5 items-center justify-center rounded-sm border transition-colors ${
                        item.completed
                          ? "border-[#E8A849] bg-[#9F1239] text-[#FFF0F3]"
                          : "border-gold/70 hover:border-[#F5D68A]"
                      }`}
                    >
                      {item.completed ? <Check className="h-3.5 w-3.5" /> : null}
                    </button>
                  </div>
                </div>
                <EditableText
                  value={item.title}
                  onChange={(v) => onCalendarItemChange?.(item.id, "title", v)}
                  editable={editable}
                  tag="p"
                  className={`font-serif text-base font-semibold ${
                    item.completed ? "line-through opacity-65" : ""
                  }`}
                  ariaLabel={`Slot ${item.slotLabel} title`}
                />
                <EditableText
                  value={item.detail}
                  onChange={(v) => onCalendarItemChange?.(item.id, "detail", v)}
                  editable={editable}
                  multiline
                  tag="p"
                  className={`mt-1 text-xs leading-relaxed ${palette.muted}`}
                  ariaLabel={`Slot ${item.slotLabel} detail`}
                />
              </div>
            ))}
          </div>

          <div className={`mt-6 flex flex-wrap items-center justify-between gap-2 border-t pt-4 text-xs ${palette.rule}`}>
            <EditableText
              value={draft.sign_off}
              onChange={(v) => updateField("sign_off", v)}
              editable={editable}
              tag="span"
              className="font-serif text-sm font-medium"
              ariaLabel="Sign off"
            />
            {draft.postscript ? (
              <EditableText
                value={draft.postscript}
                onChange={(v) => updateField("postscript", v)}
                editable={editable}
                tag="span"
                className={`italic ${palette.muted}`}
                ariaLabel="Postscript"
              />
            ) : null}
          </div>
        </article>
      );
    }

    // 8. OFFICIAL STAMP PAPER
    if (format === "official-stamp-paper") {
      const meta: AffidavitMeta = affidavitMeta ?? {
        serialNumber: "LK-NJ-100/2026-4812",
        stampValue: "₹100",
        deponent: "Deponent",
        recipient: "Aggrieved Party",
        effectiveDate: "Immediate Effect",
        witness: "Chai",
        penaltyClause: "2 ice cream runs",
      };

      const updateMeta = <K extends keyof AffidavitMeta>(key: K, val: AffidavitMeta[K]) => {
        if (!onAffidavitChange) return;
        onAffidavitChange({ ...meta, [key]: val });
      };

      return (
        <article
          className={`relative mx-auto w-full max-w-2xl rounded-sm border p-4 shadow-paper sm:p-8 ${palette.surface}`}
        >
          <div className={`mb-5 border-2 p-2 sm:p-4 ${palette.stampBg}`}>
            <div className="flex items-center justify-between gap-2 border border-gold/45 p-2 sm:gap-3 sm:p-2.5">
              <div className="flex h-9 w-9 shrink-0 flex-col items-center justify-center rounded-full border-2 border-gold bg-gold/15 font-serif text-[10px] font-bold text-gold sm:h-12 sm:w-12 sm:text-xs">
                <span>{meta.stampValue}</span>
              </div>
              <div className="min-w-0 flex-1 text-center">
                <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-gold sm:text-[10px] sm:tracking-[0.28em]">
                  India Non-Judicial
                </p>
                <p className="font-serif text-sm font-bold uppercase tracking-wide sm:text-xl sm:tracking-wider">
                  One Hundred Rupees
                </p>
              </div>
              <div className="flex h-9 w-9 shrink-0 flex-col items-center justify-center rounded-full border-2 border-gold bg-gold/15 font-serif text-[10px] font-bold text-gold sm:h-12 sm:w-12 sm:text-xs">
                <span>{meta.stampValue}</span>
              </div>
            </div>
          </div>

          <div className="mb-4 text-center">
            <EditableText
              value={draft.title}
              onChange={(v) => updateField("title", v)}
              editable={editable}
              tag="h1"
              className="font-serif text-xl font-bold uppercase tracking-wider underline decoration-gold/70 underline-offset-4 sm:text-2xl"
              ariaLabel="Affidavit title"
            />
            <EditableText
              value={draft.date_stamp}
              onChange={(v) => updateField("date_stamp", v)}
              editable={editable}
              tag="p"
              className={`mt-1.5 font-mono text-[11px] uppercase tracking-wider ${palette.muted}`}
              ariaLabel="Effective date line"
            />
          </div>

          <EditableText
            value={draft.salutation}
            onChange={(v) => updateField("salutation", v)}
            editable={editable}
            tag="p"
            className="mb-3 font-serif text-base font-semibold"
            ariaLabel="Addressee"
          />

          <div className="space-y-3.5 font-serif text-[16px] leading-relaxed">
            {draft.paragraphs.map((para, idx) => (
              <EditableText
                key={idx}
                value={para}
                onChange={(v) => updateParagraph(idx, v)}
                editable={editable}
                multiline
                tag="p"
                ariaLabel={`Clause ${idx + 1}`}
              />
            ))}
          </div>

          <div className={`my-5 rounded-sm border border-dashed p-3.5 text-xs ${palette.stampBg}`}>
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-gold">
              Restitution Penalty Clause:
            </span>
            <EditableText
              value={meta.penaltyClause}
              onChange={(v) => updateMeta("penaltyClause", v)}
              editable={editable}
              tag="p"
              className="mt-1 font-serif text-base font-medium"
              ariaLabel="Penalty clause"
            />
          </div>

          <div className={`mt-6 grid grid-cols-1 gap-4 border-t pt-5 sm:grid-cols-3 ${palette.rule}`}>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider opacity-60">Deponent</p>
              <EditableText
                value={draft.sign_off}
                onChange={(v) => updateField("sign_off", v)}
                editable={editable}
                tag="p"
                className="mt-1 font-serif text-sm font-semibold"
                ariaLabel="Deponent signature"
              />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider opacity-60">
                Witnessed By
              </p>
              <EditableText
                value={meta.witness}
                onChange={(v) => updateMeta("witness", v)}
                editable={editable}
                tag="p"
                className="mt-1 font-serif text-sm font-semibold italic"
                ariaLabel="Witness name"
              />
            </div>
            <div className="flex items-center justify-start sm:justify-end">
              <WaxSeal monogram="₹100" tone="crimson" size="sm" />
            </div>
          </div>

          {affidavitVerdict ? (
            <div className="mt-4 flex justify-center">
              <span
                className={`-rotate-3 rounded-sm border-2 px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-[0.2em] shadow-md ${
                  affidavitVerdict === "pardoned"
                    ? "border-[#E8A849] bg-[#14532D]/95 text-[#ECFDF5]"
                    : "border-[#F5D68A] bg-[#9F1239]/95 text-[#FFF0F3]"
                }`}
              >
                {affidavitVerdict === "pardoned"
                  ? "PARDON GRANTED • BAIL APPROVED"
                  : "BAIL PENDING • EXTRA ICE CREAM OWED"}
              </span>
            </div>
          ) : null}

          {interactiveAffidavit && onAffidavitVerdict ? (
            <div className={`mt-4 flex flex-wrap items-center justify-center gap-2 border-t pt-4 ${palette.rule}`}>
              <button
                type="button"
                onClick={() => onAffidavitVerdict("pardoned")}
                className={`rounded-sm border px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                  affidavitVerdict === "pardoned"
                    ? "border-[#E8A849] bg-[#14532D] text-white"
                    : "border-gold/60 bg-black/30 text-gold hover:bg-gold/15"
                }`}
              >
                Stamp: Maaf Kiya (Pardon)
              </button>
              <button
                type="button"
                onClick={() => onAffidavitVerdict("ice-cream-owed")}
                className={`rounded-sm border px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                  affidavitVerdict === "ice-cream-owed"
                    ? "border-[#F5D68A] bg-[#9F1239] text-white"
                    : "border-gold/60 bg-black/30 text-gold hover:bg-gold/15"
                }`}
              >
                Demand Penalty Ice Cream First
              </button>
            </div>
          ) : null}

          {draft.postscript ? (
            <EditableText
              value={draft.postscript}
              onChange={(v) => updateField("postscript", v)}
              editable={editable}
              tag="p"
              className={`mt-3 font-serif text-xs italic ${palette.muted}`}
              ariaLabel="Postscript"
            />
          ) : null}
        </article>
      );
    }

    // 9. COUPON BOOK (Heirloom Letterpress Tickets)
    if (format === "coupon-tickets") {
      return (
        <article
          className={`relative mx-auto w-full max-w-2xl rounded-sm border p-5 shadow-paper sm:p-8 ${palette.surface}`}
        >
          <div className={`mb-5 border-b pb-4 text-center ${palette.rule}`}>
            <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-gold">
              Heirloom Voucher Sheet • {couponValidity}
            </span>
            <EditableText
              value={draft.title}
              onChange={(v) => updateField("title", v)}
              editable={editable}
              tag="h1"
              className="mt-1 font-serif text-2xl font-semibold sm:text-3xl"
              ariaLabel="Coupon book title"
            />
            <EditableText
              value={draft.salutation}
              onChange={(v) => updateField("salutation", v)}
              editable={editable}
              tag="p"
              className={`mt-1 font-serif text-sm italic ${palette.muted}`}
              ariaLabel="Coupon recipient line"
            />
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {(exportVariant === "story-9-16" ? coupons.slice(0, 6) : coupons).map((coupon) => {
              const redeemedDate = redeemedCouponIds[coupon.id];
              return (
                <div
                  key={coupon.id}
                  onClick={() => {
                    if (interactiveRedeem && onRedeemCoupon) {
                      onRedeemCoupon(coupon.id);
                    }
                  }}
                  className={`relative flex overflow-hidden rounded-sm border-2 p-0.5 transition-all ${palette.cardInner} ${
                    interactiveRedeem ? "cursor-pointer hover:border-gold" : ""
                  }`}
                >
                  <div className={`flex flex-1 border border-dashed ${palette.rule}`}>
                    {/* Main Ticket Body */}
                    <div className="flex-1 p-3.5">
                      <div className="mb-1 flex items-center justify-between">
                        <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-gold">
                          Admit One
                        </span>
                        <span className="font-serif text-[11px] font-semibold text-gold">
                          {initials}
                        </span>
                      </div>
                      <EditableText
                        value={coupon.title}
                        onChange={(v) => onCouponChange?.(coupon.id, "title", v)}
                        editable={editable}
                        tag="p"
                        className="font-serif text-base font-semibold leading-snug"
                        ariaLabel={`${coupon.code} title`}
                      />
                      <EditableText
                        value={coupon.finePrint}
                        onChange={(v) => onCouponChange?.(coupon.id, "finePrint", v)}
                        editable={editable}
                        multiline
                        tag="p"
                        className={`mt-1.5 text-[11px] leading-relaxed ${palette.muted}`}
                        ariaLabel={`${coupon.code} fine print`}
                      />
                    </div>

                    {/* Perforated Stub */}
                    <div
                      className={`flex w-10 shrink-0 flex-col items-center justify-center border-l border-dashed px-1 ${palette.rule}`}
                    >
                      <span className="-rotate-90 whitespace-nowrap font-mono text-[10px] font-bold tracking-widest text-gold">
                        {coupon.code}
                      </span>
                    </div>
                  </div>

                  {/* Crimson Redeemed Stamp */}
                  {redeemedDate ? (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25">
                      <span className="-rotate-12 rounded-sm border-2 border-[#F5D68A]/80 bg-[#9F1239]/95 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#FFF0F3] shadow-lg">
                        REDEEMED • {redeemedDate}
                      </span>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>

          <div className={`mt-5 flex flex-wrap items-center justify-between gap-2 border-t pt-3.5 text-xs ${palette.rule}`}>
            <EditableText
              value={draft.sign_off}
              onChange={(v) => updateField("sign_off", v)}
              editable={editable}
              tag="span"
              className="font-serif text-sm font-medium"
              ariaLabel="Coupon sign off"
            />
            {interactiveRedeem ? (
              <span className="font-mono text-[10px] uppercase tracking-wider text-gold">
                Tap any voucher to stamp redeemed
              </span>
            ) : (
              <span className={`font-mono text-[10px] ${palette.muted}`}>
                {couponValidity}
              </span>
            )}
          </div>
        </article>
      );
    }

    // 10, 11, 12. RELATIONSHIP TIMELINE POSTER (3 Layouts)
    if (
      format === "timeline-gold-thread" ||
      format === "timeline-metro" ||
      format === "timeline-index"
    ) {
      return (
        <article
          className={`relative mx-auto w-full max-w-2xl rounded-sm border p-7 shadow-paper sm:p-10 ${palette.surface}`}
        >
          <div className={`mb-7 border-b pb-5 text-center ${palette.rule}`}>
            <EditableText
              value={draft.title}
              onChange={(v) => updateField("title", v)}
              editable={editable}
              tag="h1"
              className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl"
              ariaLabel="Poster title"
            />
            <EditableText
              value={draft.date_stamp}
              onChange={(v) => updateField("date_stamp", v)}
              editable={editable}
              tag="p"
              className={`mt-1.5 font-mono text-xs uppercase tracking-widest ${palette.muted}`}
              ariaLabel="Poster years"
            />
          </div>

          {/* Layout A: Gold Thread */}
          {format === "timeline-gold-thread" ? (
            <div className="relative py-2">
              <div className="absolute bottom-2 left-3 top-2 w-px bg-gold/60 sm:left-1/2 sm:-translate-x-1/2" />
              <div className="space-y-6">
                {(exportVariant === "story-9-16" ? milestones.slice(0, 4) : milestones).map((ms, idx) => {
                  const isLeft = idx % 2 === 0;
                  return (
                    <div
                      key={ms.id}
                      className={`relative pl-8 sm:pl-0 sm:grid sm:grid-cols-2 sm:gap-8`}
                    >
                      <span className="absolute left-[7px] top-1.5 h-3 w-3 rounded-full border-2 border-[#F5D68A] bg-[#9F1239] sm:left-1/2 sm:-translate-x-1/2" />
                      <div
                        className={`${
                          isLeft ? "sm:text-right sm:pr-4" : "sm:col-start-2 sm:pl-4"
                        }`}
                      >
                        <div className="flex flex-wrap items-center gap-2 sm:inline-flex">
                          <EditableText
                            value={ms.date}
                            onChange={(v) => onMilestoneChange?.(ms.id, "date", v)}
                            editable={editable}
                            tag="span"
                            className="font-mono text-[10px] uppercase tracking-widest text-gold"
                            ariaLabel={`Milestone ${idx + 1} date`}
                          />
                          <span className="text-gold/50">•</span>
                          <EditableText
                            value={ms.place}
                            onChange={(v) => onMilestoneChange?.(ms.id, "place", v)}
                            editable={editable}
                            tag="span"
                            className={`font-mono text-[10px] uppercase tracking-wider ${palette.muted}`}
                            ariaLabel={`Milestone ${idx + 1} place`}
                          />
                        </div>
                        <EditableText
                          value={ms.title}
                          onChange={(v) => onMilestoneChange?.(ms.id, "title", v)}
                          editable={editable}
                          tag="h2"
                          className="mt-1 font-serif text-lg font-semibold"
                          ariaLabel={`Milestone ${idx + 1} title`}
                        />
                        <EditableText
                          value={ms.memory}
                          onChange={(v) => onMilestoneChange?.(ms.id, "memory", v)}
                          editable={editable}
                          multiline
                          tag="p"
                          className={`mt-1 text-xs leading-relaxed ${palette.muted}`}
                          ariaLabel={`Milestone ${idx + 1} memory`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* Layout B: Minimalist Metro Map */}
          {format === "timeline-metro" ? (
            <div className="relative space-y-5 pl-6">
              <div className="absolute bottom-3 left-[11px] top-3 w-1 rounded-full bg-gold/60" />
              {milestones.map((ms, idx) => (
                <div
                  key={ms.id}
                  className={`relative rounded-sm border p-3.5 ${palette.cardInner}`}
                >
                  <span className="absolute -left-[21px] top-4 h-4 w-4 rounded-full border-2 border-[#F5D68A] bg-[#1C0A10]" />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-sm border border-[#F5D68A]/50 bg-[#9F1239] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#FFF0F3]">
                        STOP 0{idx + 1}
                      </span>
                      <EditableText
                        value={ms.place}
                        onChange={(v) => onMilestoneChange?.(ms.id, "place", v)}
                        editable={editable}
                        tag="span"
                        className="font-mono text-xs font-semibold text-gold"
                        ariaLabel={`Stop ${idx + 1} city`}
                      />
                    </div>
                    <EditableText
                      value={ms.date}
                      onChange={(v) => onMilestoneChange?.(ms.id, "date", v)}
                      editable={editable}
                      tag="span"
                      className={`font-mono text-[11px] ${palette.muted}`}
                      ariaLabel={`Stop ${idx + 1} date`}
                    />
                  </div>
                  <EditableText
                    value={ms.title}
                    onChange={(v) => onMilestoneChange?.(ms.id, "title", v)}
                    editable={editable}
                    tag="h2"
                    className="mt-2 font-serif text-lg font-semibold"
                    ariaLabel={`Stop ${idx + 1} title`}
                  />
                  <EditableText
                    value={ms.memory}
                    onChange={(v) => onMilestoneChange?.(ms.id, "memory", v)}
                    editable={editable}
                    multiline
                    tag="p"
                    className={`mt-1 text-xs leading-relaxed ${palette.muted}`}
                    ariaLabel={`Stop ${idx + 1} memory`}
                  />
                </div>
              ))}
            </div>
          ) : null}

          {/* Layout C: Archival Index (Stacked on narrow mobile, Swiss Table on sm+) */}
          {format === "timeline-index" ? (
            <div className={`border-t ${palette.rule}`}>
              <div
                className={`hidden sm:grid sm:grid-cols-12 sm:gap-2 border-b py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-gold ${palette.rule}`}
              >
                <span className="col-span-3">Date</span>
                <span className="col-span-3">Place</span>
                <span className="col-span-6">Memory</span>
              </div>
              {milestones.map((ms, idx) => (
                <div
                  key={ms.id}
                  className={`flex flex-col gap-1.5 border-b py-3.5 text-xs sm:grid sm:grid-cols-12 sm:gap-2 ${palette.rule}`}
                >
                  <div className="flex items-center gap-2 sm:contents">
                    <div className="font-mono text-[11px] text-gold sm:col-span-3">
                      <EditableText
                        value={ms.date}
                        onChange={(v) => onMilestoneChange?.(ms.id, "date", v)}
                        editable={editable}
                        tag="span"
                        ariaLabel={`Row ${idx + 1} date`}
                      />
                    </div>
                    <span className="text-gold/40 sm:hidden">•</span>
                    <div className="font-medium sm:col-span-3">
                      <EditableText
                        value={ms.place}
                        onChange={(v) => onMilestoneChange?.(ms.id, "place", v)}
                        editable={editable}
                        tag="span"
                        ariaLabel={`Row ${idx + 1} place`}
                      />
                    </div>
                  </div>
                  <div className="space-y-0.5 sm:col-span-6">
                    <EditableText
                      value={ms.title}
                      onChange={(v) => onMilestoneChange?.(ms.id, "title", v)}
                      editable={editable}
                      tag="p"
                      className="font-serif text-sm font-semibold"
                      ariaLabel={`Row ${idx + 1} title`}
                    />
                    <EditableText
                      value={ms.memory}
                      onChange={(v) => onMilestoneChange?.(ms.id, "memory", v)}
                      editable={editable}
                      multiline
                      tag="p"
                      className={`text-[11px] leading-relaxed ${palette.muted}`}
                      ariaLabel={`Row ${idx + 1} memory`}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {/* Poster Footer Monogram */}
          <div className={`mt-8 flex items-center justify-end border-t pt-4 ${palette.rule}`}>
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-gold/60 font-serif text-xs font-semibold text-gold">
              {initials}
            </span>
          </div>
        </article>
      );
    }

    // 12B. SHARED MENTAL-LOAD CHARTER LEDGER
    if (format === "charter-ledger") {
      const visibleDuties =
        exportVariant === "story-9-16" ? mentalLoadDuties.slice(0, 5) : mentalLoadDuties;
      return (
        <article
          className={`relative mx-auto w-full max-w-2xl rounded-sm border p-6 shadow-paper sm:p-10 ${palette.surface}`}
        >
          <div className={`mb-5 border-b pb-4 text-center ${palette.rule}`}>
            <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-gold">
              Shared Mental-Load &amp; Care Charter
            </span>
            <EditableText
              value={draft.title}
              onChange={(v) => updateField("title", v)}
              editable={editable}
              tag="h1"
              className="mt-1.5 font-serif text-2xl font-semibold tracking-tight sm:text-3xl"
              ariaLabel="Charter title"
            />
            <EditableText
              value={draft.date_stamp}
              onChange={(v) => updateField("date_stamp", v)}
              editable={editable}
              tag="p"
              className={`mt-1 font-mono text-[11px] uppercase tracking-wider ${palette.muted}`}
              ariaLabel="Charter metadata"
            />
          </div>

          <div className="mb-4 space-y-2 text-sm leading-relaxed">
            {draft.paragraphs.map((para, idx) => (
              <EditableText
                key={idx}
                value={para}
                onChange={(v) => updateParagraph(idx, v)}
                editable={editable}
                multiline
                tag="p"
                className="font-serif text-[14px]"
                ariaLabel={`Charter preamble ${idx + 1}`}
              />
            ))}
          </div>

          <div className={`divide-y rounded-sm border ${palette.cardInner} ${palette.rule}`}>
            {visibleDuties.map((item, idx) => (
              <div key={item.id} className="grid grid-cols-1 gap-1.5 p-3 sm:grid-cols-12 sm:items-center sm:gap-3">
                <div className="sm:col-span-3">
                  <span className="font-mono text-[9px] uppercase tracking-widest text-gold block">
                    Lane 0{idx + 1} · Owner
                  </span>
                  <EditableText
                    value={item.owner}
                    onChange={(v) => onMentalLoadDutyChange?.(item.id, "owner", v)}
                    editable={editable}
                    tag="span"
                    className="font-serif text-sm font-semibold"
                    ariaLabel={`Duty ${idx + 1} owner`}
                  />
                </div>
                <div className="sm:col-span-6">
                  <EditableText
                    value={item.duty}
                    onChange={(v) => onMentalLoadDutyChange?.(item.id, "duty", v)}
                    editable={editable}
                    multiline
                    tag="p"
                    className="text-xs leading-snug"
                    ariaLabel={`Duty ${idx + 1} description`}
                  />
                </div>
                <div className="sm:col-span-3 sm:text-right">
                  <EditableText
                    value={item.cadence}
                    onChange={(v) => onMentalLoadDutyChange?.(item.id, "cadence", v)}
                    editable={editable}
                    tag="span"
                    className={`inline-block rounded-sm border border-gold/40 px-2 py-0.5 font-mono text-[10px] ${palette.muted}`}
                    ariaLabel={`Duty ${idx + 1} cadence`}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className={`mt-5 flex items-center justify-between border-t pt-4 ${palette.rule}`}>
            <div>
              <EditableText
                value={draft.sign_off}
                onChange={(v) => updateField("sign_off", v)}
                editable={editable}
                tag="p"
                className="font-serif text-sm font-medium italic"
                ariaLabel="Charter sign-off"
              />
              {draft.postscript ? (
                <EditableText
                  value={draft.postscript}
                  onChange={(v) => updateField("postscript", v)}
                  editable={editable}
                  tag="p"
                  className={`mt-0.5 text-[11px] ${palette.muted}`}
                  ariaLabel="Charter note"
                />
              ) : null}
            </div>
            <WaxSeal monogram={initials[0] || "LK"} tone="gold" size="sm" />
          </div>
        </article>
      );
    }

    // 12C. QUIET EFFORTS GRATITUDE RECEIPT
    if (format === "gratitude-receipt") {
      const visibleEntries =
        exportVariant === "story-9-16" ? appreciationEntries.slice(0, 4) : appreciationEntries;
      return (
        <article
          className={`relative mx-auto w-full max-w-2xl rounded-sm border p-6 shadow-paper sm:p-10 ${palette.surface}`}
        >
          <div className={`mb-5 border-b border-dashed pb-4 text-center ${palette.rule}`}>
            <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-gold">
              Noticed &amp; Appreciated · Itemized Receipt
            </span>
            <EditableText
              value={draft.title}
              onChange={(v) => updateField("title", v)}
              editable={editable}
              tag="h1"
              className="mt-1.5 font-serif text-2xl font-semibold tracking-tight sm:text-3xl"
              ariaLabel="Gratitude title"
            />
            <EditableText
              value={draft.date_stamp}
              onChange={(v) => updateField("date_stamp", v)}
              editable={editable}
              tag="p"
              className={`mt-1 font-mono text-[11px] uppercase tracking-wider ${palette.muted}`}
              ariaLabel="Gratitude date"
            />
          </div>

          <EditableText
            value={draft.salutation}
            onChange={(v) => updateField("salutation", v)}
            editable={editable}
            tag="p"
            className="mb-3 font-serif text-base font-medium italic"
            ariaLabel="Gratitude salutation"
          />

          <div className="mb-4 space-y-2 text-sm leading-relaxed">
            {draft.paragraphs.map((para, idx) => (
              <EditableText
                key={idx}
                value={para}
                onChange={(v) => updateParagraph(idx, v)}
                editable={editable}
                multiline
                tag="p"
                className="font-serif text-[14px]"
                ariaLabel={`Gratitude intro ${idx + 1}`}
              />
            ))}
          </div>

          <div className="space-y-2.5">
            {visibleEntries.map((entry, idx) => (
              <div key={entry.id} className={`rounded-sm border border-dashed p-3 ${palette.cardInner}`}>
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-gold">
                    0{idx + 1}. What You Did Quietly
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-wider text-gold">
                    Verified ✓
                  </span>
                </div>
                <EditableText
                  value={entry.notice}
                  onChange={(v) => onAppreciationEntryChange?.(entry.id, "notice", v)}
                  editable={editable}
                  multiline
                  tag="p"
                  className="mt-1 font-serif text-sm font-medium leading-snug"
                  ariaLabel={`Gratitude notice ${idx + 1}`}
                />
                <EditableText
                  value={entry.impact}
                  onChange={(v) => onAppreciationEntryChange?.(entry.id, "impact", v)}
                  editable={editable}
                  multiline
                  tag="p"
                  className={`mt-1 text-xs italic ${palette.muted}`}
                  ariaLabel={`Gratitude impact ${idx + 1}`}
                />
              </div>
            ))}
          </div>

          <div className={`mt-5 flex items-center justify-between border-t border-dashed pt-4 ${palette.rule}`}>
            <div>
              <EditableText
                value={draft.sign_off}
                onChange={(v) => updateField("sign_off", v)}
                editable={editable}
                tag="p"
                className="font-serif text-sm font-medium italic"
                ariaLabel="Gratitude sign-off"
              />
              {draft.postscript ? (
                <EditableText
                  value={draft.postscript}
                  onChange={(v) => updateField("postscript", v)}
                  editable={editable}
                  tag="p"
                  className={`mt-0.5 text-[11px] ${palette.muted}`}
                  ariaLabel="Gratitude note"
                />
              ) : null}
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold">
              Paid In Full
            </span>
          </div>
        </article>
      );
    }

    // 12D. HINGE / BUMBLE SPARK PLAYBOOK
    if (format === "prompt-playbook") {
      const visibleCards =
        exportVariant === "story-9-16" ? sparkCards.slice(0, 4) : sparkCards;
      const is80sPlaybook = draft.title.includes("PEHLI GUFTAGU");
      return (
        <article
          className={`relative mx-auto w-full max-w-2xl rounded-sm border p-6 shadow-paper sm:p-10 ${palette.surface}`}
        >
          <div className={`mb-5 border-b pb-4 text-center ${palette.rule}`}>
            <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-gold">
              {is80sPlaybook
                ? "Adabi Guftagu • Pehli Shuruwat"
                : "Match Openers & Chat Smoothers"}
            </span>
            <EditableText
              value={draft.title}
              onChange={(v) => updateField("title", v)}
              editable={editable}
              tag="h1"
              className="mt-1.5 font-serif text-2xl font-semibold tracking-tight sm:text-3xl"
              ariaLabel="Playbook title"
            />
            <EditableText
              value={draft.date_stamp}
              onChange={(v) => updateField("date_stamp", v)}
              editable={editable}
              tag="p"
              className={`mt-1 font-mono text-[11px] uppercase tracking-wider ${palette.muted}`}
              ariaLabel="Playbook metadata"
            />
          </div>

          <EditableText
            value={draft.salutation}
            onChange={(v) => updateField("salutation", v)}
            editable={editable}
            tag="p"
            className="mb-2 font-serif text-base font-medium italic"
            ariaLabel="Playbook salutation"
          />

          <div className="mb-4 space-y-2 text-sm leading-relaxed">
            {draft.paragraphs.map((para, idx) => (
              <EditableText
                key={idx}
                value={para}
                onChange={(v) => updateParagraph(idx, v)}
                editable={editable}
                multiline
                tag="p"
                className="font-serif text-[14px]"
                ariaLabel={`Playbook intro ${idx + 1}`}
              />
            ))}
          </div>

          <div className="space-y-2.5">
            {visibleCards.map((card, idx) => (
              <div key={card.id} className={`rounded-sm border p-3 ${palette.cardInner}`}>
                <div className="flex items-center justify-between gap-2">
                  <EditableText
                    value={card.cueTag}
                    onChange={(v) => onSparkCardChange?.(card.id, "cueTag", v)}
                    editable={editable}
                    tag="span"
                    className="font-mono text-[10px] font-semibold uppercase tracking-widest text-gold"
                    ariaLabel={`Playbook card ${idx + 1} tag`}
                  />
                  <span className={`font-mono text-[9px] uppercase tracking-wider ${palette.muted}`}>
                    Move 0{idx + 1}
                  </span>
                </div>
                <EditableText
                  value={card.opener}
                  onChange={(v) => onSparkCardChange?.(card.id, "opener", v)}
                  editable={editable}
                  multiline
                  tag="p"
                  className="mt-1.5 font-serif text-sm font-medium leading-snug"
                  ariaLabel={`Playbook card ${idx + 1} opener`}
                />
                <EditableText
                  value={card.whyItWorks}
                  onChange={(v) => onSparkCardChange?.(card.id, "whyItWorks", v)}
                  editable={editable}
                  multiline
                  tag="p"
                  className={`mt-1 text-xs italic ${palette.muted}`}
                  ariaLabel={`Playbook card ${idx + 1} tip`}
                />
              </div>
            ))}
          </div>

          <div className={`mt-5 flex items-center justify-between border-t pt-4 ${palette.rule}`}>
            <div>
              <EditableText
                value={draft.sign_off}
                onChange={(v) => updateField("sign_off", v)}
                editable={editable}
                tag="p"
                className="font-serif text-sm font-medium italic"
                ariaLabel="Playbook sign-off"
              />
              {draft.postscript ? (
                <EditableText
                  value={draft.postscript}
                  onChange={(v) => updateField("postscript", v)}
                  editable={editable}
                  tag="p"
                  className={`mt-0.5 text-[11px] ${palette.muted}`}
                  ariaLabel="Playbook note"
                />
              ) : null}
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold">
              {is80sPlaybook ? "Tehzeeb & Andaaz" : "Zero Dry Texts"}
            </span>
          </div>
        </article>
      );
    }

    // 12E. CO-OP DATE GAMES & CHALLENGE BOARD
    if (format === "activity-board") {
      const visibleQuests =
        exportVariant === "story-9-16" ? coopActivities.slice(0, 4) : coopActivities;
      const is80sBoard = draft.title.includes("SHAUQ");
      return (
        <article
          className={`relative mx-auto w-full max-w-2xl rounded-sm border p-6 shadow-paper sm:p-10 ${palette.surface}`}
        >
          <div className={`mb-5 border-b pb-4 text-center ${palette.rule}`}>
            <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-gold">
              {is80sBoard
                ? "Shaam-e-Sair • Pasandida Khel"
                : "Co-Op Date Pass · Pick 2 Quests"}
            </span>
            <EditableText
              value={draft.title}
              onChange={(v) => updateField("title", v)}
              editable={editable}
              tag="h1"
              className="mt-1.5 font-serif text-2xl font-semibold tracking-tight sm:text-3xl"
              ariaLabel="Co-op board title"
            />
            <EditableText
              value={draft.date_stamp}
              onChange={(v) => updateField("date_stamp", v)}
              editable={editable}
              tag="p"
              className={`mt-1 font-mono text-[11px] uppercase tracking-wider ${palette.muted}`}
              ariaLabel="Co-op board metadata"
            />
          </div>

          <EditableText
            value={draft.salutation}
            onChange={(v) => updateField("salutation", v)}
            editable={editable}
            tag="p"
            className="mb-2 font-serif text-base font-medium italic"
            ariaLabel="Co-op salutation"
          />

          <div className="mb-4 space-y-2 text-sm leading-relaxed">
            {draft.paragraphs.map((para, idx) => (
              <EditableText
                key={idx}
                value={para}
                onChange={(v) => updateParagraph(idx, v)}
                editable={editable}
                multiline
                tag="p"
                className="font-serif text-[14px]"
                ariaLabel={`Co-op intro ${idx + 1}`}
              />
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {visibleQuests.map((quest, idx) => (
              <div
                key={quest.id}
                className={`flex flex-col justify-between rounded-sm border p-3.5 ${palette.cardInner}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[9px] uppercase tracking-widest text-gold">
                      Quest 0{idx + 1}
                    </span>
                    <EditableText
                      value={quest.modeTag}
                      onChange={(v) => onCoopActivityChange?.(quest.id, "modeTag", v)}
                      editable={editable}
                      tag="span"
                      className={`rounded-sm border border-gold/35 px-1.5 py-0.5 font-mono text-[9px] ${palette.muted}`}
                      ariaLabel={`Quest ${idx + 1} mode`}
                    />
                  </div>
                  <EditableText
                    value={quest.title}
                    onChange={(v) => onCoopActivityChange?.(quest.id, "title", v)}
                    editable={editable}
                    tag="h2"
                    className="mt-1.5 font-serif text-base font-semibold leading-snug"
                    ariaLabel={`Quest ${idx + 1} title`}
                  />
                  <EditableText
                    value={quest.rule}
                    onChange={(v) => onCoopActivityChange?.(quest.id, "rule", v)}
                    editable={editable}
                    multiline
                    tag="p"
                    className="mt-1 text-xs leading-relaxed"
                    ariaLabel={`Quest ${idx + 1} rule`}
                  />
                </div>
                <div className={`mt-2.5 border-t border-dashed pt-2 text-[11px] italic ${palette.rule} ${palette.muted}`}>
                  <span className="font-mono text-[9px] font-semibold uppercase tracking-wider text-gold not-italic mr-1">
                    Stakes:
                  </span>
                  <EditableText
                    value={quest.stakes}
                    onChange={(v) => onCoopActivityChange?.(quest.id, "stakes", v)}
                    editable={editable}
                    tag="span"
                    className="inline"
                    ariaLabel={`Quest ${idx + 1} stakes`}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className={`mt-5 flex items-center justify-between border-t pt-4 ${palette.rule}`}>
            <div>
              <EditableText
                value={draft.sign_off}
                onChange={(v) => updateField("sign_off", v)}
                editable={editable}
                tag="p"
                className="font-serif text-sm font-medium italic"
                ariaLabel="Co-op sign-off"
              />
              {draft.postscript ? (
                <EditableText
                  value={draft.postscript}
                  onChange={(v) => updateField("postscript", v)}
                  editable={editable}
                  tag="p"
                  className={`mt-0.5 text-[11px] ${palette.muted}`}
                  ariaLabel="Co-op note"
                />
              ) : null}
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold">
              {is80sBoard ? "Sair Tayyaar" : "Co-Op Ready"}
            </span>
          </div>
        </article>
      );
    }

    // 12F. MIXTAPE / CASSETTE INLAY / SPOTIFY BLEND / HIGHWAY CD
    if (format === "cassette-inlay" && keepsakeCardData) {
      const visibleTracks =
        exportVariant === "story-9-16"
          ? keepsakeCardData.items.slice(0, 4)
          : keepsakeCardData.items;
      const isCassette = keepsakeCardData.variantTag === "cassette";
      const isCd = keepsakeCardData.variantTag === "highway-cd";
      return (
        <article
          className={`relative mx-auto w-full max-w-2xl rounded-sm border p-6 shadow-paper sm:p-10 ${palette.surface}`}
        >
          <div className={`mb-4 border-b pb-4 ${palette.rule}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-gold">
                {keepsakeCardData.badgeLabel}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-widest text-gold">
                {isCassette ? "◎ —— ◎" : isCd ? "◉ CD-R 700MB" : "ılıllı BLEND"}
              </span>
            </div>
            <EditableText
              value={draft.title}
              onChange={(v) => updateField("title", v)}
              editable={editable}
              tag="h1"
              className="mt-2 font-serif text-2xl font-semibold tracking-tight sm:text-3xl"
              ariaLabel="Mixtape title"
            />
            <EditableText
              value={draft.date_stamp}
              onChange={(v) => updateField("date_stamp", v)}
              editable={editable}
              tag="p"
              className={`mt-1 font-mono text-[11px] uppercase tracking-wider ${palette.muted}`}
              ariaLabel="Mixtape subtitle"
            />
          </div>

          <EditableText
            value={draft.salutation}
            onChange={(v) => updateField("salutation", v)}
            editable={editable}
            tag="p"
            className="mb-2 font-serif text-base font-medium italic"
            ariaLabel="Mixtape salutation"
          />

          <div className="mb-4 space-y-2 text-sm leading-relaxed">
            {draft.paragraphs.map((para, idx) => (
              <EditableText
                key={idx}
                value={para}
                onChange={(v) => updateParagraph(idx, v)}
                editable={editable}
                multiline
                tag="p"
                className="font-serif text-[14px]"
                ariaLabel={`Mixtape liner ${idx + 1}`}
              />
            ))}
          </div>

          <div className={`divide-y rounded-sm border ${palette.cardInner} ${palette.rule}`}>
            {visibleTracks.map((track, idx) => (
              <div
                key={track.id}
                className="flex flex-col gap-1 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
              >
                <div className="min-w-0">
                  <EditableText
                    value={track.label}
                    onChange={(v) => onKeepsakeItemChange?.(track.id, "label", v)}
                    editable={editable}
                    tag="span"
                    className="block font-mono text-[9px] uppercase tracking-widest text-gold"
                    ariaLabel={`Track ${idx + 1} side`}
                  />
                  <EditableText
                    value={track.value}
                    onChange={(v) => onKeepsakeItemChange?.(track.id, "value", v)}
                    editable={editable}
                    tag="p"
                    className="font-serif text-sm font-medium leading-snug"
                    ariaLabel={`Track ${idx + 1} title`}
                  />
                </div>
                {track.meta ? (
                  <EditableText
                    value={track.meta}
                    onChange={(v) => onKeepsakeItemChange?.(track.id, "meta", v)}
                    editable={editable}
                    tag="span"
                    className={`shrink-0 rounded-sm border border-gold/30 px-2 py-0.5 font-mono text-[10px] ${palette.muted}`}
                    ariaLabel={`Track ${idx + 1} mood`}
                  />
                ) : null}
              </div>
            ))}
          </div>

          <div className={`mt-5 flex items-center justify-between border-t pt-4 ${palette.rule}`}>
            <div>
              <EditableText
                value={draft.sign_off}
                onChange={(v) => updateField("sign_off", v)}
                editable={editable}
                tag="p"
                className="font-serif text-sm font-medium italic"
                ariaLabel="Mixtape sign-off"
              />
              {draft.postscript ? (
                <EditableText
                  value={draft.postscript}
                  onChange={(v) => updateField("postscript", v)}
                  editable={editable}
                  tag="p"
                  className={`mt-0.5 text-[11px] ${palette.muted}`}
                  ariaLabel="Mixtape note"
                />
              ) : null}
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold">
              {keepsakeCardData.footerStamp}
            </span>
          </div>
        </article>
      );
    }

    // 12G. RETRO GREETING CARD / SOFT-LAUNCH FRAME / INLAND LETTER / LIBRARY PARCHI
    if (format === "retro-fold-card" && keepsakeCardData) {
      const visibleItems =
        exportVariant === "story-9-16"
          ? keepsakeCardData.items.slice(0, 3)
          : keepsakeCardData.items;
      const isInlandBlue = keepsakeCardData.variantTag === "inland-blue";
      const isArchies = keepsakeCardData.variantTag === "archies-floral";
      const isParchi = keepsakeCardData.variantTag === "library-parchi";
      const cardTint = isInlandBlue && paperTheme === "ivory-parchment"
        ? "bg-[#EBF4FA] text-[#17283A] border-[#7AA5C8]"
        : palette.surface;

      return (
        <article
          className={`relative mx-auto w-full max-w-2xl rounded-sm border p-6 shadow-paper sm:p-10 ${cardTint}`}
        >
          {isInlandBlue ? (
            <div className="mb-3 flex items-center justify-between border-b border-dashed border-gold/45 pb-2 font-mono text-[9px] uppercase tracking-[0.22em] text-gold">
              <span>INDIAN POST • ANTARDESHIYA PATRA</span>
              <span className="rounded-full border border-gold/55 px-2 py-0.5">25 P</span>
            </div>
          ) : null}
          {isArchies ? (
            <div className="mb-3 border border-double border-gold/50 py-1.5 text-center font-mono text-[9px] uppercase tracking-[0.28em] text-gold">
              ❀ Keepsake Card ❀
            </div>
          ) : null}
          <div className={`mb-5 border-b pb-4 text-center ${palette.rule}`}>
            {!isInlandBlue && !isArchies ? (
              <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-gold">
                {keepsakeCardData.badgeLabel}
              </span>
            ) : null}
            <EditableText
              value={draft.title}
              onChange={(v) => updateField("title", v)}
              editable={editable}
              tag="h1"
              className="mt-1.5 font-serif text-2xl font-semibold tracking-tight sm:text-3xl"
              ariaLabel="Retro frame title"
            />
            <EditableText
              value={draft.date_stamp}
              onChange={(v) => updateField("date_stamp", v)}
              editable={editable}
              tag="p"
              className={`mt-1 font-mono text-[11px] uppercase tracking-wider ${palette.muted}`}
              ariaLabel="Retro frame date"
            />
          </div>

          <EditableText
            value={draft.salutation}
            onChange={(v) => updateField("salutation", v)}
            editable={editable}
            tag="p"
            className="mb-2 font-serif text-base font-medium italic"
            ariaLabel="Retro frame salutation"
          />

          <div className="mb-4 space-y-2 text-sm leading-relaxed">
            {draft.paragraphs.map((para, idx) => (
              <EditableText
                key={idx}
                value={para}
                onChange={(v) => updateParagraph(idx, v)}
                editable={editable}
                multiline
                tag="p"
                className="font-serif text-[14px]"
                ariaLabel={`Retro frame intro ${idx + 1}`}
              />
            ))}
          </div>

          <div className={`space-y-2.5 ${isParchi ? "border-l-2 border-[#B33951]/45 pl-4" : ""}`}>
            {visibleItems.map((item, idx) => (
              <div
                key={item.id}
                className={`rounded-sm border p-3.5 ${palette.cardInner} ${
                  isArchies || isParchiesDash(keepsakeCardData.variantTag) ? "border-dashed" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <EditableText
                    value={item.label}
                    onChange={(v) => onKeepsakeItemChange?.(item.id, "label", v)}
                    editable={editable}
                    tag="span"
                    className="font-mono text-[10px] font-semibold uppercase tracking-widest text-gold"
                    ariaLabel={`Frame section ${idx + 1} label`}
                  />
                  {item.meta ? (
                    <EditableText
                      value={item.meta}
                      onChange={(v) => onKeepsakeItemChange?.(item.id, "meta", v)}
                      editable={editable}
                      tag="span"
                      className={`font-mono text-[9px] uppercase tracking-wider ${palette.muted}`}
                      ariaLabel={`Frame section ${idx + 1} tag`}
                    />
                  ) : null}
                </div>
                <EditableText
                  value={item.value}
                  onChange={(v) => onKeepsakeItemChange?.(item.id, "value", v)}
                  editable={editable}
                  multiline
                  tag="p"
                  className="mt-1.5 font-serif text-sm leading-relaxed"
                  ariaLabel={`Frame section ${idx + 1} content`}
                />
              </div>
            ))}
          </div>

          <div className={`mt-5 flex items-center justify-between border-t pt-4 ${palette.rule}`}>
            <div>
              <EditableText
                value={draft.sign_off}
                onChange={(v) => updateField("sign_off", v)}
                editable={editable}
                tag="p"
                className="font-serif text-sm font-medium italic"
                ariaLabel="Retro frame sign-off"
              />
              {draft.postscript ? (
                <EditableText
                  value={draft.postscript}
                  onChange={(v) => updateField("postscript", v)}
                  editable={editable}
                  tag="p"
                  className={`mt-0.5 text-[11px] ${palette.muted}`}
                  ariaLabel="Retro frame postscript"
                />
              ) : null}
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold">
              {keepsakeCardData.footerStamp}
            </span>
          </div>
        </article>
      );
    }

    // 12H. BOUNDARIES, CLARITY & PARTNERSHIP ALIGNMENT PACT
    if (format === "alignment-pact" && keepsakeCardData) {
      const visibleClauses =
        exportVariant === "story-9-16"
          ? keepsakeCardData.items.slice(0, 4)
          : keepsakeCardData.items;
      return (
        <article
          className={`relative mx-auto w-full max-w-2xl rounded-sm border p-6 shadow-paper sm:p-10 ${palette.surface}`}
        >
          <div className={`mb-5 border-b pb-4 text-center ${palette.rule}`}>
            <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-gold">
              {keepsakeCardData.badgeLabel}
            </span>
            <EditableText
              value={draft.title}
              onChange={(v) => updateField("title", v)}
              editable={editable}
              tag="h1"
              className="mt-1.5 font-serif text-2xl font-semibold tracking-tight sm:text-3xl"
              ariaLabel="Pact title"
            />
            <EditableText
              value={draft.date_stamp}
              onChange={(v) => updateField("date_stamp", v)}
              editable={editable}
              tag="p"
              className={`mt-1 font-mono text-[11px] uppercase tracking-wider ${palette.muted}`}
              ariaLabel="Pact stamp"
            />
          </div>

          <EditableText
            value={draft.salutation}
            onChange={(v) => updateField("salutation", v)}
            editable={editable}
            tag="p"
            className="mb-2 font-serif text-base font-medium italic"
            ariaLabel="Pact salutation"
          />

          <div className="mb-4 space-y-2 text-sm leading-relaxed">
            {draft.paragraphs.map((para, idx) => (
              <EditableText
                key={idx}
                value={para}
                onChange={(v) => updateParagraph(idx, v)}
                editable={editable}
                multiline
                tag="p"
                className="font-serif text-[14px]"
                ariaLabel={`Pact intro ${idx + 1}`}
              />
            ))}
          </div>

          <div className="space-y-2">
            {visibleClauses.map((clause, idx) => (
              <div
                key={clause.id}
                className={`rounded-sm border p-3.5 ${palette.cardInner}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <EditableText
                    value={clause.label}
                    onChange={(v) => onKeepsakeItemChange?.(clause.id, "label", v)}
                    editable={editable}
                    tag="span"
                    className="font-mono text-[10px] font-semibold uppercase tracking-widest text-gold"
                    ariaLabel={`Clause ${idx + 1} label`}
                  />
                  {clause.meta ? (
                    <EditableText
                      value={clause.meta}
                      onChange={(v) => onKeepsakeItemChange?.(clause.id, "meta", v)}
                      editable={editable}
                      tag="span"
                      className={`rounded-sm border border-gold/35 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider ${palette.muted}`}
                      ariaLabel={`Clause ${idx + 1} badge`}
                    />
                  ) : null}
                </div>
                <EditableText
                  value={clause.value}
                  onChange={(v) => onKeepsakeItemChange?.(clause.id, "value", v)}
                  editable={editable}
                  multiline
                  tag="p"
                  className="mt-1.5 font-serif text-sm leading-relaxed"
                  ariaLabel={`Clause ${idx + 1} rule`}
                />
              </div>
            ))}
          </div>

          <div className={`mt-5 flex items-center justify-between border-t pt-4 ${palette.rule}`}>
            <div>
              <EditableText
                value={draft.sign_off}
                onChange={(v) => updateField("sign_off", v)}
                editable={editable}
                tag="p"
                className="font-serif text-sm font-medium italic"
                ariaLabel="Pact sign-off"
              />
              {draft.postscript ? (
                <EditableText
                  value={draft.postscript}
                  onChange={(v) => updateField("postscript", v)}
                  editable={editable}
                  tag="p"
                  className={`mt-0.5 text-[11px] ${palette.muted}`}
                  ariaLabel="Pact note"
                />
              ) : null}
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold">
              {keepsakeCardData.footerStamp}
            </span>
          </div>
        </article>
      );
    }

    // 12I. INTERACTIVE PLAYABLE SECRET GUESS CARD
    if (format === "interactive-guess-card" && keepsakeCardData) {
      const targetIdx = keepsakeCardData.secretAnswerIndex ?? 0;
      const hasGuessed = selectedGuessIndex !== null && selectedGuessIndex !== undefined;
      const isRight = hasGuessed && selectedGuessIndex === targetIdx;
      return (
        <article
          className={`relative mx-auto w-full max-w-2xl rounded-sm border p-6 shadow-paper sm:p-10 ${palette.surface}`}
        >
          <div className={`mb-5 border-b pb-4 text-center ${palette.rule}`}>
            <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-gold">
              {keepsakeCardData.badgeLabel}
            </span>
            <EditableText
              value={draft.title}
              onChange={(v) => updateField("title", v)}
              editable={editable}
              tag="h1"
              className="mt-1.5 font-serif text-2xl font-semibold tracking-tight sm:text-3xl"
              ariaLabel="Challenge title"
            />
            <EditableText
              value={draft.date_stamp}
              onChange={(v) => updateField("date_stamp", v)}
              editable={editable}
              tag="p"
              className={`mt-1 font-mono text-[11px] uppercase tracking-wider ${palette.muted}`}
              ariaLabel="Challenge stamp"
            />
          </div>

          <EditableText
            value={draft.salutation}
            onChange={(v) => updateField("salutation", v)}
            editable={editable}
            tag="p"
            className="mb-2 font-serif text-base font-medium italic"
            ariaLabel="Challenge salutation"
          />

          <div className="mb-4 space-y-2 text-sm leading-relaxed">
            {draft.paragraphs.map((para, idx) => (
              <EditableText
                key={idx}
                value={para}
                onChange={(v) => updateParagraph(idx, v)}
                editable={editable}
                multiline
                tag="p"
                className="font-serif text-[14px]"
                ariaLabel={`Challenge intro ${idx + 1}`}
              />
            ))}
          </div>

          <div className="space-y-3">
            {keepsakeCardData.items.map((opt, idx) => {
              const picked = selectedGuessIndex === idx;
              const isAnswerRow = idx === targetIdx;
              const highlightClass =
                interactiveGuess && hasGuessed
                  ? isAnswerRow
                    ? "border-[#2D6A4F] ring-2 ring-[#2D6A4F]/40"
                    : picked
                      ? "border-[#8B1E3B] ring-1 ring-[#8B1E3B]/40 opacity-85"
                      : "opacity-65"
                  : picked
                    ? "border-gold ring-1 ring-gold/40"
                    : "";

              return (
                <div
                  key={opt.id}
                  onClick={() => {
                    if (interactiveGuess && onSelectGuessIndex) onSelectGuessIndex(idx);
                  }}
                  role={interactiveGuess ? "button" : undefined}
                  tabIndex={interactiveGuess ? 0 : undefined}
                  onKeyDown={(e) => {
                    if (interactiveGuess && onSelectGuessIndex && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      onSelectGuessIndex(idx);
                    }
                  }}
                  className={`rounded-sm border p-4 transition-all ${palette.cardInner} ${highlightClass} ${
                    interactiveGuess ? "cursor-pointer hover:border-gold" : ""
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <EditableText
                      value={opt.label}
                      onChange={(v) => onKeepsakeItemChange?.(opt.id, "label", v)}
                      editable={editable}
                      tag="span"
                      className="font-mono text-[10px] font-semibold uppercase tracking-widest text-gold"
                      ariaLabel={`Option ${idx + 1} label`}
                    />
                    <span className={`font-mono text-[9px] uppercase tracking-wider ${palette.muted}`}>
                      {interactiveGuess
                        ? hasGuessed
                          ? isAnswerRow
                            ? "✦ Answer"
                            : picked
                              ? "Your Pick"
                              : opt.meta
                          : "Tap To Pick"
                        : editable && isAnswerRow
                          ? "★ Selected Key"
                          : opt.meta}
                    </span>
                  </div>
                  <EditableText
                    value={opt.value}
                    onChange={(v) => onKeepsakeItemChange?.(opt.id, "value", v)}
                    editable={editable}
                    multiline
                    tag="p"
                    className="mt-1.5 font-serif text-sm font-medium leading-relaxed"
                    ariaLabel={`Option ${idx + 1} text`}
                  />
                </div>
              );
            })}
          </div>

          {interactiveGuess && hasGuessed && keepsakeCardData.secretRevealNote ? (
            <div className={`mt-4 rounded-sm border border-gold/60 p-3.5 text-center ${palette.cardInner}`}>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
                {isRight ? "★ Sharp Instinct — Caught It!" : "✦ Caught By Surprise!"}
              </p>
              <p className="mt-1 font-serif text-sm italic">{keepsakeCardData.secretRevealNote}</p>
            </div>
          ) : null}

          {!interactiveGuess && keepsakeCardData.secretRevealNote ? (
            <div className={`mt-4 rounded-sm border border-dashed border-gold/45 p-3 ${palette.cardInner}`}>
              <span className="block font-mono text-[9px] uppercase tracking-widest text-gold">
                Secret-Link Reveal Verdict (Shown After Match Guesses)
              </span>
              <EditableText
                value={keepsakeCardData.secretRevealNote}
                onChange={(v) => onSecretRevealNoteChange?.(v)}
                editable={editable}
                multiline
                tag="p"
                className="mt-1 font-serif text-xs italic"
                ariaLabel="Reveal note"
              />
            </div>
          ) : null}

          <div className={`mt-5 flex items-center justify-between border-t pt-4 ${palette.rule}`}>
            <div>
              <EditableText
                value={draft.sign_off}
                onChange={(v) => updateField("sign_off", v)}
                editable={editable}
                tag="p"
                className="font-serif text-sm font-medium italic"
                ariaLabel="Challenge sign-off"
              />
              {draft.postscript ? (
                <EditableText
                  value={draft.postscript}
                  onChange={(v) => updateField("postscript", v)}
                  editable={editable}
                  tag="p"
                  className={`mt-0.5 text-[11px] ${palette.muted}`}
                  ariaLabel="Challenge postscript"
                />
              ) : null}
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold">
              {keepsakeCardData.footerStamp}
            </span>
          </div>
        </article>
      );
    }

    // 12J. HEIRLOOM MEMENTO (RECEIPT / FIRST FLAT PLAQUE / SHOEBOX STUB / SILVER JUBILEE)
    if (format === "heirloom-memento" && keepsakeCardData) {
      const visibleItems =
        exportVariant === "story-9-16"
          ? keepsakeCardData.items.slice(0, 4)
          : keepsakeCardData.items;
      const isReceipt = keepsakeCardData.variantTag === "receipt";
      const isShoebox = keepsakeCardData.variantTag === "shoebox";
      const isJubilee = keepsakeCardData.variantTag === "jubilee";

      return (
        <article
          className={`relative mx-auto w-full max-w-2xl rounded-sm border p-6 shadow-paper sm:p-10 ${palette.surface} ${
            isJubilee ? "border-double border-2" : ""
          }`}
        >
          <div className={`mb-5 border-b pb-4 text-center ${isReceipt ? "border-dashed" : ""} ${palette.rule}`}>
            <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-gold">
              {isJubilee
                ? "Ceremonial Silver-Jubilee Scroll"
                : isShoebox
                  ? "Shoebox Memento & Ticket Stub Frame"
                  : keepsakeCardData.badgeLabel}
            </span>
            <EditableText
              value={draft.title}
              onChange={(v) => updateField("title", v)}
              editable={editable}
              tag="h1"
              className="mt-1.5 font-serif text-2xl font-semibold tracking-tight sm:text-3xl"
              ariaLabel="Memento title"
            />
            <EditableText
              value={draft.date_stamp}
              onChange={(v) => updateField("date_stamp", v)}
              editable={editable}
              tag="p"
              className={`mt-1 font-mono text-[11px] uppercase tracking-wider ${palette.muted}`}
              ariaLabel="Memento date stamp"
            />
          </div>

          <EditableText
            value={draft.salutation}
            onChange={(v) => updateField("salutation", v)}
            editable={editable}
            tag="p"
            className="mb-2 font-serif text-base font-medium italic"
            ariaLabel="Memento salutation"
          />

          <div className="mb-4 space-y-2 text-sm leading-relaxed">
            {draft.paragraphs.map((para, idx) => (
              <EditableText
                key={idx}
                value={para}
                onChange={(v) => updateParagraph(idx, v)}
                editable={editable}
                multiline
                tag="p"
                className="font-serif text-[14px]"
                ariaLabel={`Memento intro ${idx + 1}`}
              />
            ))}
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {visibleItems.map((entry, idx) => (
              <div
                key={entry.id}
                className={`flex flex-col justify-between rounded-sm border p-3.5 ${palette.cardInner} ${
                  isReceipt || isShoebox ? "border-dashed" : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <EditableText
                      value={entry.label}
                      onChange={(v) => onKeepsakeItemChange?.(entry.id, "label", v)}
                      editable={editable}
                      tag="span"
                      className="font-mono text-[9px] font-semibold uppercase tracking-widest text-gold"
                      ariaLabel={`Memento ${idx + 1} label`}
                    />
                    {entry.meta ? (
                      <EditableText
                        value={entry.meta}
                        onChange={(v) => onKeepsakeItemChange?.(entry.id, "meta", v)}
                        editable={editable}
                        tag="span"
                        className={`font-mono text-[9px] uppercase tracking-wider ${palette.muted}`}
                        ariaLabel={`Memento ${idx + 1} badge`}
                      />
                    ) : null}
                  </div>
                  <EditableText
                    value={entry.value}
                    onChange={(v) => onKeepsakeItemChange?.(entry.id, "value", v)}
                    editable={editable}
                    multiline
                    tag="p"
                    className="mt-1.5 font-serif text-xs leading-relaxed sm:text-[13px]"
                    ariaLabel={`Memento ${idx + 1} detail`}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className={`mt-5 flex items-center justify-between border-t pt-4 ${isReceipt ? "border-dashed" : ""} ${palette.rule}`}>
            <div>
              <EditableText
                value={draft.sign_off}
                onChange={(v) => updateField("sign_off", v)}
                editable={editable}
                tag="p"
                className="font-serif text-sm font-medium italic"
                ariaLabel="Memento sign-off"
              />
              {draft.postscript ? (
                <EditableText
                  value={draft.postscript}
                  onChange={(v) => updateField("postscript", v)}
                  editable={editable}
                  tag="p"
                  className={`mt-0.5 text-[11px] ${palette.muted}`}
                  ariaLabel="Memento postscript"
                />
              ) : null}
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold">
              {keepsakeCardData.footerStamp}
            </span>
          </div>
        </article>
      );
    }

    // 13. PRINTABLE 25-QUESTION KEEPSAKE SHEET
    const displayCards =
      exportVariant === "story-9-16" ? questions.slice(0, 6) : questions.slice(0, 25);
    return (
      <article
        className={`relative mx-auto w-full max-w-2xl rounded-sm border p-5 shadow-paper sm:p-8 ${palette.surface}`}
      >
        <div className={`mb-4 border-b pb-3 text-center ${palette.rule}`}>
          <h1 className="font-serif text-2xl font-semibold">{draft.title}</h1>
          <p className={`text-xs ${palette.muted}`}>
            {deckTitle ? `${draft.date_stamp} • ${deckTitle}` : draft.date_stamp}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
          {displayCards.map((q, idx) => (
            <div
              key={q.id}
              className={`flex min-h-[128px] flex-col justify-between rounded-sm border border-dashed p-3.5 ${palette.cardInner}`}
            >
              <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-widest text-gold">
                <span>Q.{String(idx + 1).padStart(2, "0")}</span>
              </div>
              <p className="my-2 font-serif text-sm font-medium leading-snug">{q.prompt}</p>
              <div className={`border-t pt-1.5 font-mono text-[9px] leading-snug ${palette.rule} ${palette.muted}`}>
                {q.followUp ? q.followUp : q.isCustom ? "Bespoke Card" : (deckTitle || "Chai Table Prompt")}
              </div>
            </div>
          ))}
        </div>
      </article>
    );
  };

  const formatHasBuiltInSeal =
    format === "classic-letterhead" ||
    format === "midnight-gold" ||
    format === "official-stamp-paper";

  const renderWithAgedSeal = () => {
    const content = renderInnerStationery();
    if (paperMood === "aged-parchment" && !formatHasBuiltInSeal) {
      return (
        <div className="relative mx-auto w-full max-w-2xl">
          {content}
          <div className="pointer-events-none mt-3 flex items-center justify-end pr-2 opacity-90">
            <WaxSeal monogram={initials[0] || "LK"} tone="crimson" size="sm" />
          </div>
        </div>
      );
    }
    return content;
  };

  if (exportVariant === "story-9-16") {
    return (
      <div className={`flex h-[960px] w-[540px] items-center justify-center overflow-hidden p-6 ${palette.storyBg}`}>
        <div className="flex h-full w-full items-center justify-center rounded-sm border border-gold/25 p-3">
          <div className="w-full max-h-[860px] scale-[0.95] origin-center">{renderWithAgedSeal()}</div>
        </div>
      </div>
    );
  }

  return renderWithAgedSeal();
}

function isParchiesDash(variant: string): boolean {
  return variant === "library-parchi" || variant === "soft-launch" || variant === "inland-blue";
}
