"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, RotateCw, Shuffle, Star } from "lucide-react";
import { QUESTION_DECK_META } from "@/data/coffeeQuestions";
import StationeryRenderer from "@/components/stationery/StationeryRenderer";
import {
  STAGE_LABELS,
  type CoffeeQuestion,
  type DraftContent,
  type PaperMood,
  type PaperTheme,
  type QuestionDeckId,
  type RelationshipStage,
} from "@/types/lovekarlo";

interface CoffeeQuestionDeckProps {
  questions: CoffeeQuestion[];
  favoriteIds: string[];
  onToggleFavorite: (id: string) => void;
  paperTheme: PaperTheme;
  paperMood?: PaperMood;
  deckId: QuestionDeckId;
  draft: DraftContent;
  activeStage?: RelationshipStage;
  onSelectStage?: (stage: RelationshipStage) => void;
}

export default function CoffeeQuestionDeck({
  questions,
  favoriteIds,
  onToggleFavorite,
  paperTheme,
  paperMood,
  deckId,
  draft,
  activeStage,
  onSelectStage,
}: CoffeeQuestionDeckProps) {
  const [viewMode, setViewMode] = useState<"table" | "pocket">("table");
  const [prevDeckId, setPrevDeckId] = useState<QuestionDeckId>(deckId);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  if (prevDeckId !== deckId) {
    setPrevDeckId(deckId);
    setCardIndex(0);
    setFlipped(false);
  }

  const safeIndex = questions.length > 0 ? cardIndex % questions.length : 0;
  const activeQuestion = questions[safeIndex];
  const isFavorited = activeQuestion ? favoriteIds.includes(activeQuestion.id) : false;

  const pocketCards = (() => {
    const favs = questions.filter((q) => favoriteIds.includes(q.id));
    const rest = questions.filter((q) => !favoriteIds.includes(q.id));
    return [...favs, ...rest].slice(0, 25);
  })();

  const cardSurface = (() => {
    if (paperMood === "ivory-linen") {
      return {
        shell:
          "bg-gradient-to-br from-[#FFF0F3] via-[#FCE2E8] to-[#F7CAD5] text-[#350B16] border-[#C89342]/80 shadow-[0_14px_45px_-10px_rgba(244,114,148,0.35),0_0_24px_rgba(232,168,73,0.18)]",
        eyebrow: "text-[#9F1239]",
        rule: "border-[#C89342]/45",
        footMuted: "text-[#7F1D3A]/80",
        accent: "text-[#9E6B1E]",
        starRing: "border-[#C89342]/55 bg-[#FFF7F9]/75 hover:bg-[#FCE2E8]",
        starIcon: "text-[#9E6B1E]",
      };
    }
    if (paperMood === "warm-parchment") {
      return {
        shell:
          "bg-gradient-to-br from-[#FEF6DF] via-[#FCEAB9] to-[#F6D585] text-[#301809] border-[#B8862D]/85 shadow-[0_14px_45px_-10px_rgba(232,168,73,0.4)]",
        eyebrow: "text-[#8A4A0B]",
        rule: "border-[#B8862D]/45",
        footMuted: "text-[#5C2D0C]/80",
        accent: "text-[#9F1239]",
        starRing: "border-[#B8862D]/55 bg-[#FFFDF6]/70 hover:bg-[#FCEAB9]",
        starIcon: "text-[#B8862D]",
      };
    }
    if (paperMood === "ink-black") {
      return {
        shell:
          "bg-gradient-to-br from-[#1C0A10] via-[#12060A] to-[#080305] text-[#FFE8EE] border-[#E8A849]/75 shadow-[0_14px_45px_-10px_rgba(232,168,73,0.32)]",
        eyebrow: "text-[#E8A849]",
        rule: "border-[#E8A849]/40",
        footMuted: "text-[#F4A2B0]/85",
        accent: "text-[#F5D68A]",
        starRing: "border-[#E8A849]/50 bg-black/50 hover:bg-[#220D14]",
        starIcon: "text-[#E8A849]",
      };
    }
    if (paperMood === "aged-parchment") {
      return {
        shell:
          "bg-gradient-to-br from-[#4D0D1E] via-[#370714] to-[#24040D] text-[#FFF0F3] border-[#E8A849]/75 shadow-[0_14px_45px_-10px_rgba(190,18,60,0.45),0_0_24px_rgba(232,168,73,0.2)]",
        eyebrow: "text-[#F5D68A]",
        rule: "border-[#E8A849]/40",
        footMuted: "text-[#F5D68A]/85",
        accent: "text-[#F5D68A]",
        starRing: "border-[#E8A849]/55 bg-[#2A0510]/65 hover:bg-[#5E1226]",
        starIcon: "text-[#F5D68A]",
      };
    }
    switch (paperTheme) {
      case "ivory-parchment":
        return {
          shell:
            "bg-gradient-to-br from-[#FFF0F3] via-[#FCE2E8] to-[#F7CAD5] text-[#350B16] border-[#C89342]/80 shadow-[0_14px_45px_-10px_rgba(244,114,148,0.35)]",
          eyebrow: "text-[#9F1239]",
          rule: "border-[#C89342]/45",
          footMuted: "text-[#7F1D3A]/80",
          accent: "text-[#9E6B1E]",
          starRing: "border-[#C89342]/55 bg-[#FFF7F9]/75 hover:bg-[#FCE2E8]",
          starIcon: "text-[#9E6B1E]",
        };
      case "crimson-velvet":
        return {
          shell:
            "bg-gradient-to-br from-[#4D0E1F] via-[#3B0A17] to-[#28060F] text-[#FFF0F3] border-[#F5D68A]/70 shadow-[0_14px_45px_-10px_rgba(190,18,60,0.45)]",
          eyebrow: "text-[#F5D68A]",
          rule: "border-[#F5D68A]/40",
          footMuted: "text-[#F5D68A]/85",
          accent: "text-[#F5D68A]",
          starRing: "border-[#F5D68A]/50 bg-[#2A0510]/65 hover:bg-[#5E1226]",
          starIcon: "text-[#F5D68A]",
        };
      case "obsidian-gold":
        return {
          shell:
            "bg-gradient-to-br from-[#17120E] via-[#110E0B] to-[#090705] text-[#F5EFE4] border-[#F2C96E]/65 shadow-[0_14px_45px_-10px_rgba(242,201,110,0.28)]",
          eyebrow: "text-[#F2C96E]",
          rule: "border-[#F2C96E]/35",
          footMuted: "text-[#F2C96E]/80",
          accent: "text-[#F2C96E]",
          starRing: "border-[#F2C96E]/45 bg-black/50 hover:bg-[#1D1813]",
          starIcon: "text-[#F2C96E]",
        };
      case "wine-noir":
      default:
        return {
          shell:
            "bg-gradient-to-br from-[#230912] via-[#17060C] to-[#0D0306] text-[#FFE8EE] border-[#E8A849]/65 shadow-[0_14px_45px_-10px_rgba(190,18,60,0.38)]",
          eyebrow: "text-[#E8A849]",
          rule: "border-[#E8A849]/35",
          footMuted: "text-[#F4A2B0]/85",
          accent: "text-[#E8A849]",
          starRing: "border-[#E8A849]/45 bg-black/50 hover:bg-[#2E0B17]",
          starIcon: "text-[#E8A849]",
        };
    }
  })();

  return (
    <div className="space-y-4">
      <div className="rounded-sm border border-[#E8A849]/35 bg-[#12060A]/90 px-3.5 py-3 text-left">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#E8A849]">
              Active Deck • {questions.length} Cards
              {draft.date_stamp ? ` • ${draft.date_stamp}` : ""}
            </p>
            <h3 className="mt-0.5 font-serif text-base font-semibold text-[#FFF0F3]">
              {draft.title || QUESTION_DECK_META[deckId].title}
            </h3>
            {draft.title && draft.title !== QUESTION_DECK_META[deckId].title ? (
              <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-[#F4A2B0]/75">
                {QUESTION_DECK_META[deckId].title}
              </p>
            ) : null}
          </div>
          <span className="font-mono text-[11px] text-[#E8A849]">
            {favoriteIds.length}/25 starred
          </span>
        </div>
        <p className="mt-1 text-xs text-[#F4A2B0]/90">
          {draft.paragraphs?.[0] || QUESTION_DECK_META[deckId].subtitle}
        </p>

        {onSelectStage ? (
          <div className="no-scrollbar mt-2.5 flex flex-nowrap items-center gap-1.5 overflow-x-auto sm:flex-wrap">
            {(Object.keys(STAGE_LABELS) as RelationshipStage[]).map((stage) => (
              <button
                key={stage}
                type="button"
                onClick={() => onSelectStage(stage)}
                className={`shrink-0 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  activeStage === stage
                    ? "border-[#E8A849] bg-white font-semibold text-black"
                    : "border-white/20 bg-black text-neutral-300 hover:border-white/55 hover:text-white"
                }`}
              >
                {STAGE_LABELS[stage]}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-white/15 bg-black px-2.5 py-2.5 sm:px-4">
        <div className="flex flex-1 items-center gap-1 rounded-sm border border-white/15 bg-neutral-950 p-1 sm:flex-none">
          <button
            type="button"
            onClick={() => setViewMode("table")}
            className={`min-h-[36px] flex-1 rounded-sm px-3 py-1.5 text-xs font-semibold transition-colors sm:flex-none ${
              viewMode === "table" ? "bg-white text-black" : "text-neutral-400 hover:text-white"
            }`}
          >
            Live Table Mode
          </button>
          <button
            type="button"
            onClick={() => setViewMode("pocket")}
            className={`min-h-[36px] flex-1 rounded-sm px-3 py-1.5 text-xs font-semibold transition-colors sm:flex-none ${
              viewMode === "pocket" ? "bg-white text-black" : "text-neutral-400 hover:text-white"
            }`}
          >
            All 25 Cards Sheet
          </button>
        </div>
      </div>

      {viewMode === "table" && activeQuestion ? (
        <div className="mx-auto max-w-md py-1 sm:py-2">
          {/* Auto-height 3D Flip Card using CSS Grid stacking (never clips long text on small phones) */}
          <div
            className="perspective-1000 cursor-pointer"
            onClick={() => setFlipped((f) => !f)}
          >
            <div
              className={`preserve-3d grid w-full transition-transform duration-500 ${
                flipped ? "rotate-y-180" : ""
              }`}
            >
              {/* Front Face */}
              <div
                style={{ gridArea: "1 / 1" }}
                className={`backface-hidden flex min-h-[240px] flex-col justify-between rounded-sm border-2 p-5 sm:min-h-[320px] sm:p-7 ${cardSurface.shell}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`font-mono text-[10px] font-semibold uppercase tracking-[0.22em] ${cardSurface.eyebrow}`}>
                    {activeQuestion.isCustom
                      ? "Bespoke AI Card"
                      : QUESTION_DECK_META[deckId].title.split(":")[0]}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(activeQuestion.id);
                    }}
                    aria-label="Star card for pocket deck"
                    className={`rounded-full border p-1.5 transition-colors ${cardSurface.starRing}`}
                  >
                    <Star
                      className={`h-4 w-4 ${
                        isFavorited ? `fill-current ${cardSurface.starIcon}` : `${cardSurface.starIcon} opacity-75`
                      }`}
                    />
                  </button>
                </div>

                <p className="my-auto py-4 font-serif text-xl font-medium leading-snug sm:text-[26px]">
                  {activeQuestion.prompt}
                </p>

                <div className={`flex items-center justify-between border-t pt-3 font-mono text-[10px] uppercase tracking-wider ${cardSurface.rule} ${cardSurface.footMuted}`}>
                  <span>
                    Card {safeIndex + 1} / {questions.length}
                  </span>
                  <span className={`inline-flex items-center gap-1 font-semibold ${cardSurface.accent}`}>
                    <RotateCw className="h-3 w-3" /> Tap to flip
                  </span>
                </div>
              </div>

              {/* Back Face */}
              <div
                style={{ gridArea: "1 / 1" }}
                className={`backface-hidden rotate-y-180 flex min-h-[240px] flex-col justify-between rounded-sm border-2 p-5 sm:min-h-[320px] sm:p-7 ${cardSurface.shell}`}
              >
                <span className={`font-mono text-[10px] font-semibold uppercase tracking-[0.25em] ${cardSurface.eyebrow}`}>
                  Across The Table
                </span>
                <div className="my-auto space-y-3 text-center">
                  <p className="font-serif text-lg italic leading-relaxed sm:text-xl">
                    {activeQuestion.followUp ||
                      "Both answer before checking phones. No diplomatic answers allowed."}
                  </p>
                </div>
                <div className={`border-t pt-3 text-center font-mono text-[10px] uppercase tracking-widest ${cardSurface.rule} ${cardSurface.accent}`}>
                  Tap to flip back
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setCardIndex((prev) => (prev - 1 + questions.length) % questions.length);
              }}
              className="inline-flex min-h-[42px] items-center gap-1 rounded-sm border border-white/20 bg-black px-3.5 py-2 text-xs font-medium text-white hover:border-white/55"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Prev</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setCardIndex(Math.floor(Math.random() * questions.length));
              }}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-sm border border-white/20 bg-black px-3.5 py-2 text-xs font-medium text-neutral-300 hover:border-[#E8A849] hover:text-[#E8A849]"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>Random</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setCardIndex((prev) => (prev + 1) % questions.length);
              }}
              className="inline-flex min-h-[42px] items-center gap-1 rounded-sm border border-[#E8A849]/60 bg-gradient-to-r from-[#881337] to-[#9F1239] px-4 py-2 text-xs font-semibold text-white hover:brightness-110"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        <StationeryRenderer
          format="question-deck"
          paperTheme={paperTheme}
          paperMood={paperMood}
          draft={draft}
          deckTitle={QUESTION_DECK_META[deckId].title}
          questions={pocketCards}
          editable={false}
        />
      )}
    </div>
  );
}
