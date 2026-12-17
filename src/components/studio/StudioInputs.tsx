"use client";

import React, { useState } from "react";
import { ChevronDown, Loader2, Music2, Plus, Trash2 } from "lucide-react";
import { QUICK_PICK_COUPONS } from "@/data/couponPresets";
import {
  ISHQ_MOOD_LIST,
  ISHQ_MOOD_PRESETS,
  MEMORY_SPARK_PRESETS,
  TIMELINE_PRESETS,
  getMoodForStage,
  type TimelineStoryPreset,
} from "@/data/ishqMoods";
import { ERA_FORM_CONFIG, getStageConfigForEra } from "@/data/eraCatalog";
import {
  getBlueprintsForTool,
  isBlueprintTool,
  resolveBlueprint,
} from "@/data/keepsakeBlueprints";
import { getRomanceStage } from "@/data/romanceStages";
import { persistEra } from "@/lib/eraStore";
import {
  GENERATION_META,
  STAGE_LABELS,
  VOICE_LABELS,
  type AffidavitSubMode,
  type BudgetTier,
  type CalendarSpan,
  type CouponItem,
  type GenerationVibe,
  type LetterLength,
  type LetterPackItem,
  type QuestionDeckId,
  type RelationshipStage,
  type StudioInputsState,
  type TimelineMilestone,
  type VoiceStyle,
} from "@/types/lovekarlo";

interface StudioInputsProps {
  inputs: StudioInputsState;
  onChange: (next: StudioInputsState) => void;
  onGenerate: () => void;
  isGenerating?: boolean;
  hasPreselectedEra?: boolean;
  letterPack: LetterPackItem[];
  activePackIndex: number;
  onSelectPackIndex: (idx: number) => void;
  onUpdatePackTrigger: (idx: number, trigger: string) => void;
  onAddPackItem: () => void;
  onRemovePackItem: (idx: number) => void;
  coupons?: CouponItem[];
  onApplyQuickCoupon: (title: string, finePrint: string) => void;
  milestones: TimelineMilestone[];
  onMilestonesChange: (next: TimelineMilestone[]) => void;
  onApplyTimelinePreset?: (preset: TimelineStoryPreset) => void;
  onPolishMilestones: () => void;
}

const ALL_DECK_OPTIONS: Array<{
  id: QuestionDeckId;
  label: string;
  stage: RelationshipStage;
}> = [
  { id: "hinge-bumble-openers", label: "Hinge & Bumble Openers", stage: "crush" },
  { id: "chat-smoothers", label: "Chat Smoothers", stage: "crush" },
  { id: "first-date-sparks", label: "First-Date Sparks", stage: "dating" },
  { id: "first-coffee", label: "First Coffee", stage: "crush" },
  { id: "arranged-courtship", label: "Arranged / Courtship", stage: "arranged" },
  { id: "playful-controversial", label: "Playful Dating", stage: "dating" },
  { id: "long-distance-midnight", label: "Long-Distance Midnight", stage: "long-distance" },
  { id: "married-reset", label: "Married Reset", stage: "married" },
];

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="mb-1.5 block text-xs font-medium tracking-[0.01em] text-[#D8CCC4]">
      {children}
    </label>
  );
}

const inputBaseClass =
  "w-full rounded-[4px] border border-[rgba(200,147,66,0.24)] bg-[#090607] px-3 py-2 text-base text-[#F6EFE6] placeholder:text-[#786861] transition-colors focus:border-[#C89342] focus:outline-none focus:ring-1 focus:ring-[#C89342]/40 sm:text-sm";

const selectBaseClass =
  "w-full cursor-pointer appearance-none rounded-[4px] border border-[rgba(200,147,66,0.26)] bg-[#090607] py-2 pl-3 pr-9 text-sm text-[#F6EFE6] transition-colors focus:border-[#C89342] focus:outline-none";

const pillClass = (active: boolean) =>
  `cursor-pointer rounded-[4px] border px-2.5 py-1.5 text-xs font-medium transition-colors ${
    active
      ? "border-[#C89342]/80 bg-[#261319] text-[#F6EFE6]"
      : "border-[rgba(200,147,66,0.2)] bg-[#0E080A] text-[#B8A9A1] hover:border-[#C89342]/45 hover:text-[#F6EFE6]"
  }`;

const milestoneInputClass =
  "w-full rounded-[4px] border border-[rgba(200,147,66,0.22)] bg-[#090607] px-2 py-1 text-xs text-[#F6EFE6] placeholder:text-[#786861] focus:border-[#C89342] focus:outline-none";

const primaryActionClass =
  "flex w-full cursor-pointer items-center justify-center gap-2 rounded-[4px] border border-[#C89342]/50 bg-[#8B1E3B] px-4 py-3 text-xs font-semibold tracking-[0.04em] text-[#F6EFE6] transition-colors hover:bg-[#9E2445] disabled:opacity-60";

function SelectWrap({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative">
      {children}
      <ChevronDown
        className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C89342]"
        aria-hidden="true"
      />
    </div>
  );
}

export default function StudioInputs({
  inputs,
  onChange,
  onGenerate,
  isGenerating = false,
  letterPack,
  activePackIndex,
  onSelectPackIndex,
  onUpdatePackTrigger,
  onAddPackItem,
  onRemovePackItem,
  onApplyQuickCoupon,
  coupons = [],
  milestones,
  onMilestonesChange,
  onApplyTimelinePreset,
  onPolishMilestones,
}: StudioInputsProps) {
  const [activeSection, setActiveSection] = useState<"mandatory" | "assumptions">("mandatory");

  const update = <K extends keyof StudioInputsState>(key: K, value: StudioInputsState[K]) => {
    onChange({ ...inputs, [key]: value });
  };

  const activeEra: GenerationVibe = inputs.generation ?? "millennial";
  const eraForm = ERA_FORM_CONFIG[activeEra];
  const rawSkyStage = getRomanceStage(inputs.stageSlug);
  const activeSkyStage = rawSkyStage ? getStageConfigForEra(rawSkyStage, activeEra) : null;
  const activeMoodId = inputs.moodPreset ?? getMoodForStage(inputs.stageSlug, inputs.stage);
  const activeMoodPreset = ISHQ_MOOD_PRESETS[activeMoodId];

  const senderRole = inputs.senderRole ?? "boy";
  const girlName = inputs.girlName ?? (senderRole === "girl" ? inputs.sender : inputs.recipient);
  const boyName = inputs.boyName ?? (senderRole === "girl" ? inputs.recipient : inputs.sender);

  const updateNames = (nextGirl: string, nextBoy: string, nextRole: "boy" | "girl" = senderRole) => {
    onChange({
      ...inputs,
      girlName: nextGirl,
      boyName: nextBoy,
      senderRole: nextRole,
      sender: nextRole === "girl" ? nextGirl : nextBoy,
      recipient: nextRole === "girl" ? nextBoy : nextGirl,
    });
  };

  const showProseTone =
    inputs.tool === "first-memory" ||
    inputs.tool === "love-letter" ||
    inputs.tool === "coupon-book" ||
    inputs.tool === "mental-load" ||
    inputs.tool === "appreciation-audit" ||
    (inputs.tool === "date-affidavit" && inputs.subMode === "apology-affidavit");

  const blueprints = isBlueprintTool(inputs.tool) ? getBlueprintsForTool(inputs.tool, activeEra) : [];
  const activeBp = isBlueprintTool(inputs.tool)
    ? resolveBlueprint(inputs.tool, activeEra, inputs.blueprintPreset)
    : null;

  return (
    <div className="space-y-4 text-[#F6EFE6]">
      {/* Compact Chapter Eyebrow */}
      {activeSkyStage ? (
        <div className="border-b border-[rgba(200,147,66,0.18)] pb-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C89342]">
            {GENERATION_META[activeEra].label} · Chapter {activeSkyStage.numeral} · {activeSkyStage.title}
          </p>
          <p className="mt-0.5 text-xs italic text-[#D8A89A]">
            {activeSkyStage.subtitle}
          </p>
        </div>
      ) : null}

      {/* Clean Two-Option Switcher: Mandatory Details vs Auto-Fill Assumptions */}
      <div
        role="tablist"
        aria-label="Keepsake Input Mode"
        className="grid grid-cols-2 gap-1.5 rounded-[4px] border border-[rgba(200,147,66,0.22)] bg-[#090607] p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeSection === "mandatory"}
          data-testid="tab-mandatory-details"
          onClick={() => setActiveSection("mandatory")}
          className={`min-h-[38px] cursor-pointer rounded-[3px] px-3 py-1.5 text-xs font-semibold transition-colors ${
            activeSection === "mandatory"
              ? "bg-[#8B1E3B] text-[#F6EFE6]"
              : "text-[#B8A9A1] hover:text-[#F6EFE6]"
          }`}
        >
          Mandatory Details
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeSection === "assumptions"}
          data-testid="tab-autofill-assumptions"
          onClick={() => setActiveSection("assumptions")}
          className={`min-h-[38px] cursor-pointer rounded-[3px] px-3 py-1.5 text-xs font-semibold transition-colors ${
            activeSection === "assumptions"
              ? "bg-[#8B1E3B] text-[#F6EFE6]"
              : "text-[#B8A9A1] hover:text-[#F6EFE6]"
          }`}
        >
          Auto-Fill Assumptions
        </button>
      </div>

      {/* OPTION 1: MANDATORY DETAILS (Strictly Girl Name, Boy Name & 1 Core Field) */}
      {activeSection === "mandatory" ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <FieldLabel>Girl&apos;s Name</FieldLabel>
              <input
                type="text"
                data-testid="input-girl-name"
                value={girlName}
                onChange={(e) => updateNames(e.target.value, boyName)}
                placeholder="Girl's name"
                className={inputBaseClass}
              />
            </div>
            <div>
              <FieldLabel>Boy&apos;s Name</FieldLabel>
              <input
                type="text"
                data-testid="input-boy-name"
                value={boyName}
                onChange={(e) => updateNames(girlName, e.target.value)}
                placeholder="Boy's name"
                className={inputBaseClass}
              />
            </div>
          </div>

          {inputs.tool === "first-memory" ? (
            <div>
              <FieldLabel>Occasion / Highlight Moment</FieldLabel>
              <input
                type="text"
                value={inputs.milestone}
                onChange={(e) => update("milestone", e.target.value)}
                placeholder="First Iced Coffee / Monsoon Drive"
                className={inputBaseClass}
              />
            </div>
          ) : null}

          {inputs.tool === "love-letter" ? (
            inputs.letterPackMode === "single" ? (
              <div>
                <FieldLabel>What Is This Letter About?</FieldLabel>
                <input
                  type="text"
                  value={inputs.occasionOrTrigger}
                  onChange={(e) => update("occasionOrTrigger", e.target.value)}
                  placeholder="After our coffee / when you need reassurance"
                  className={inputBaseClass}
                />
              </div>
            ) : (
              <div>
                <FieldLabel>Active Envelope Prompt ({activePackIndex + 1} of {letterPack.length})</FieldLabel>
                <input
                  type="text"
                  value={letterPack[activePackIndex]?.trigger ?? ""}
                  onChange={(e) => onUpdatePackTrigger(activePackIndex, e.target.value)}
                  placeholder="Open when…"
                  className={inputBaseClass}
                />
              </div>
            )
          ) : null}

          {inputs.tool === "date-affidavit" ? (
            inputs.subMode === "apology-affidavit" ? (
              <div>
                <FieldLabel>What Happened?</FieldLabel>
                <textarea
                  rows={2}
                  value={inputs.whatMessedUp}
                  onChange={(e) => update("whatMessedUp", e.target.value)}
                  placeholder="fell asleep before our 11 PM call without texting"
                  className={inputBaseClass}
                />
              </div>
            ) : (
              <div>
                <FieldLabel>City / Vibe</FieldLabel>
                <input
                  type="text"
                  value={inputs.cityVibe}
                  onChange={(e) => update("cityVibe", e.target.value)}
                  placeholder={eraForm.cityPlaceholder}
                  className={inputBaseClass}
                />
              </div>
            )
          ) : null}

          {inputs.tool === "coupon-book" ? (
            <div>
              <FieldLabel>Custom Favour Note (optional)</FieldLabel>
              <input
                type="text"
                value={inputs.couponInsideJokes}
                onChange={(e) => update("couponInsideJokes", e.target.value)}
                placeholder="e.g. extra crispy dosa, full Aux control"
                className={inputBaseClass}
              />
            </div>
          ) : null}

          {inputs.tool === "timeline-poster" ? (
            <div>
              <FieldLabel>Poster Title</FieldLabel>
              <input
                type="text"
                value={inputs.posterTitle}
                onChange={(e) => update("posterTitle", e.target.value)}
                placeholder={`${girlName || "Zoya"} & ${boyName || "Kian"}`}
                className={inputBaseClass}
              />
            </div>
          ) : null}

          {inputs.tool === "coffee-questions" ? (
            <div>
              <FieldLabel>Question Deck (25 Cards)</FieldLabel>
              <SelectWrap>
                <select
                  aria-label="Select question deck"
                  value={inputs.questionDeck}
                  onChange={(e) => {
                    const nextId = e.target.value as QuestionDeckId;
                    const opt = ALL_DECK_OPTIONS.find((d) => d.id === nextId);
                    onChange({
                      ...inputs,
                      questionDeck: nextId,
                      stage: opt?.stage ?? inputs.stage,
                      longDistanceContext: opt?.stage === "long-distance",
                    });
                  }}
                  className={selectBaseClass}
                >
                  {ALL_DECK_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id} className="bg-[#090607]">
                      {opt.label}
                    </option>
                  ))}
                </select>
              </SelectWrap>
            </div>
          ) : null}

          {inputs.tool === "mental-load" ? (
            <div>
              <FieldLabel>Priority Mental-Load Area</FieldLabel>
              <input
                type="text"
                value={inputs.mentalLoadFocus ?? ""}
                onChange={(e) => update("mentalLoadFocus", e.target.value)}
                placeholder={eraForm.mentalLoadFocusPlaceholder}
                className={inputBaseClass}
              />
            </div>
          ) : null}

          {inputs.tool === "appreciation-audit" ? (
            <div>
              <FieldLabel>Unseen Effort To Thank</FieldLabel>
              <input
                type="text"
                value={inputs.appreciationFocus ?? ""}
                onChange={(e) => update("appreciationFocus", e.target.value)}
                placeholder={eraForm.appreciationFocusPlaceholder}
                className={inputBaseClass}
              />
            </div>
          ) : null}

          {inputs.tool === "spark-playbook" ? (
            <div>
              <FieldLabel>Conversation Focus / Rescue</FieldLabel>
              <input
                type="text"
                value={inputs.sparkFocus ?? ""}
                onChange={(e) => update("sparkFocus", e.target.value)}
                placeholder={eraForm.sparkPlaybookFocusPlaceholder}
                className={inputBaseClass}
              />
            </div>
          ) : null}

          {inputs.tool === "coop-dates" ? (
            <div>
              <FieldLabel>Date Quest Focus</FieldLabel>
              <input
                type="text"
                value={inputs.coopActivityFocus ?? ""}
                onChange={(e) => update("coopActivityFocus", e.target.value)}
                placeholder={eraForm.coopActivityFocusPlaceholder}
                className={inputBaseClass}
              />
            </div>
          ) : null}

          {isBlueprintTool(inputs.tool) && activeBp ? (
            <>
              {inputs.tool === "guess-card" ? (
                <div>
                  <FieldLabel>Secret Answer / Bluff Card</FieldLabel>
                  <SelectWrap>
                    <select
                      aria-label="Secret Answer Card"
                      value={String(inputs.secretBluffIndex ?? activeBp.defaultBluffIndex ?? 0)}
                      onChange={(e) => update("secretBluffIndex", Number(e.target.value))}
                      className={selectBaseClass}
                    >
                      {activeBp.defaultItems.map((item, idx) => (
                        <option key={item.id} value={idx} className="bg-[#090607]">
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </SelectWrap>
                </div>
              ) : null}
              <div>
                <FieldLabel>Highlight / Custom Line</FieldLabel>
                <input
                  type="text"
                  value={inputs.blueprintFocus ?? ""}
                  onChange={(e) => update("blueprintFocus", e.target.value)}
                  placeholder={activeBp.focusPlaceholder}
                  className={inputBaseClass}
                />
              </div>
            </>
          ) : null}

          {inputs.tool !== "timeline-poster" ? (
            <button
              type="button"
              disabled={isGenerating}
              onClick={onGenerate}
              className={primaryActionClass}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#D9A754]" />
                  <span>Drafting…</span>
                </>
              ) : (
                <span>
                  {inputs.tool === "coffee-questions"
                    ? "Open 25 cards"
                    : inputs.tool === "coupon-book"
                      ? "Generate coupons"
                      : "Generate draft"}
                </span>
              )}
            </button>
          ) : null}
        </div>
      ) : (
        /* OPTION 2: AUTO-FILL ASSUMPTIONS (All smart defaults & fine-tuning options) */
        <div className="space-y-4">
          <p className="rounded-[4px] border border-[rgba(200,147,66,0.2)] bg-[#0C0709] px-3 py-2 text-[11px] leading-relaxed text-[#B8A9A1]">
            Pre-filled automatically for {GENERATION_META[activeEra].label}. Adjust any assumption below or leave as-is.
          </p>

          {/* Era, Sender Direction & Tone Dropdowns */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <FieldLabel>Era Vibe</FieldLabel>
              <SelectWrap>
                <select
                  aria-label="Era Vibe"
                  value={activeEra}
                  onChange={(e) => {
                    const genId = e.target.value as GenerationVibe;
                    persistEra(genId);
                    const allowedVoices = ERA_FORM_CONFIG[genId].availableVoices;
                    const nextVoice = allowedVoices.includes(inputs.voice)
                      ? inputs.voice
                      : ERA_FORM_CONFIG[genId].defaultVoice;
                    onChange({
                      ...inputs,
                      generation: genId,
                      voice: nextVoice,
                    });
                  }}
                  className={selectBaseClass}
                >
                  {(["gen-z", "millennial", "80s-ashiq"] as const).map((genId) => (
                    <option key={genId} value={genId} className="bg-[#090607]">
                      {GENERATION_META[genId].label}
                    </option>
                  ))}
                </select>
              </SelectWrap>
            </div>

            <div>
              <FieldLabel>Written By</FieldLabel>
              <SelectWrap>
                <select
                  aria-label="Written By"
                  value={senderRole}
                  onChange={(e) => updateNames(girlName, boyName, e.target.value as "boy" | "girl")}
                  className={selectBaseClass}
                >
                  <option value="boy" className="bg-[#090607]">
                    {boyName || "Boy"} → {girlName || "Girl"}
                  </option>
                  <option value="girl" className="bg-[#090607]">
                    {girlName || "Girl"} → {boyName || "Boy"}
                  </option>
                </select>
              </SelectWrap>
            </div>
          </div>

          {showProseTone ? (
            <div>
              <FieldLabel>Tone</FieldLabel>
              <SelectWrap>
                <select
                  aria-label="Tone"
                  value={inputs.voice}
                  onChange={(e) => update("voice", e.target.value as VoiceStyle)}
                  className={selectBaseClass}
                >
                  {eraForm.availableVoices.map((voice) => (
                    <option key={voice} value={voice} className="bg-[#090607]">
                      {VOICE_LABELS[voice]}
                    </option>
                  ))}
                </select>
              </SelectWrap>
            </div>
          ) : null}

          {!activeSkyStage && inputs.tool !== "coffee-questions" ? (
            <div>
              <FieldLabel>Relationship Stage</FieldLabel>
              <SelectWrap>
                <select
                  aria-label="Relationship Stage"
                  value={inputs.stage}
                  onChange={(e) => update("stage", e.target.value as RelationshipStage)}
                  className={selectBaseClass}
                >
                  {(Object.keys(STAGE_LABELS) as RelationshipStage[]).map((stage) => (
                    <option key={stage} value={stage} className="bg-[#090607]">
                      {STAGE_LABELS[stage]}
                    </option>
                  ))}
                </select>
              </SelectWrap>
            </div>
          ) : null}

          {/* Tool-specific Auto-Fill Assumptions */}
          {inputs.tool === "first-memory" ? (
            <>
              <div>
                <FieldLabel>Quick Story Spark Preset</FieldLabel>
                <SelectWrap>
                  <select
                    aria-label="Story Spark Preset"
                    value=""
                    onChange={(e) => {
                      const spark = MEMORY_SPARK_PRESETS.find((s) => s.id === e.target.value);
                      if (spark) {
                        onChange({
                          ...inputs,
                          milestone: spark.milestone,
                          placeAndTime: spark.placeAndTime,
                          visualDetail: spark.visualDetail,
                          tinyMoment: spark.tinyMoment,
                        });
                      }
                    }}
                    className={selectBaseClass}
                  >
                    <option value="" className="bg-[#090607]">
                      Choose a preset to auto-fill…
                    </option>
                    {MEMORY_SPARK_PRESETS.map((s) => (
                      <option key={s.id} value={s.id} className="bg-[#090607]">
                        {s.label}
                      </option>
                    ))}
                  </select>
                </SelectWrap>
              </div>
              <div>
                <FieldLabel>Place &amp; Time</FieldLabel>
                <input
                  type="text"
                  value={inputs.placeAndTime}
                  onChange={(e) => update("placeAndTime", e.target.value)}
                  placeholder={eraForm.placePlaceholder}
                  className={inputBaseClass}
                />
              </div>
              <div>
                <FieldLabel>Inside Detail</FieldLabel>
                <textarea
                  rows={2}
                  value={inputs.tinyMoment}
                  onChange={(e) => update("tinyMoment", e.target.value)}
                  placeholder="yellow kurta, cold coffee spilled on the menu"
                  className={inputBaseClass}
                />
              </div>
            </>
          ) : null}

          {inputs.tool === "love-letter" ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <FieldLabel>Mode</FieldLabel>
                  <SelectWrap>
                    <select
                      aria-label="Letter Mode"
                      value={inputs.letterPackMode}
                      onChange={(e) =>
                        update("letterPackMode", e.target.value as "single" | "pack")
                      }
                      className={selectBaseClass}
                    >
                      <option value="pack" className="bg-[#090607]">
                        Open When Pack ({letterPack.length})
                      </option>
                      <option value="single" className="bg-[#090607]">
                        Single Note
                      </option>
                    </select>
                  </SelectWrap>
                </div>
                {inputs.letterPackMode === "single" ? (
                  <div>
                    <FieldLabel>Length</FieldLabel>
                    <SelectWrap>
                      <select
                        aria-label="Letter Length"
                        value={inputs.letterLength}
                        onChange={(e) => update("letterLength", e.target.value as LetterLength)}
                        className={selectBaseClass}
                      >
                        <option value="short" className="bg-[#090607]">
                          Short
                        </option>
                        <option value="full" className="bg-[#090607]">
                          Full
                        </option>
                      </select>
                    </SelectWrap>
                  </div>
                ) : null}
              </div>

              <div>
                <FieldLabel>Dil-Ka Mood</FieldLabel>
                <SelectWrap>
                  <select
                    aria-label="Dil-Ka Mood"
                    value={activeMoodId}
                    onChange={(e) => {
                      const mood = ISHQ_MOOD_LIST.find((m) => m.id === e.target.value);
                      if (mood) {
                        onChange({
                          ...inputs,
                          moodPreset: mood.id,
                          voice: mood.voiceStyle,
                        });
                      }
                    }}
                    className={selectBaseClass}
                  >
                    {ISHQ_MOOD_LIST.map((mood) => (
                      <option key={mood.id} value={mood.id} className="bg-[#090607]">
                        {mood.label}
                      </option>
                    ))}
                  </select>
                </SelectWrap>
                <div className="mt-2 flex items-start gap-2 rounded-[4px] border border-[rgba(200,147,66,0.18)] bg-[#090607] px-3 py-2 text-xs">
                  <Music2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C89342]" />
                  <p className="font-serif italic text-[#D9A754]">{activeMoodPreset.songWhisper}</p>
                </div>
              </div>

              {inputs.letterPackMode === "pack" ? (
                <div className="space-y-2 rounded-[4px] border border-[rgba(200,147,66,0.18)] bg-[#090607] p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[#D8CCC4]">
                      Envelopes ({letterPack.length}/5)
                    </span>
                    {letterPack.length < 5 ? (
                      <button
                        type="button"
                        onClick={onAddPackItem}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#D9A754] hover:text-[#F6EFE6]"
                      >
                        <Plus className="h-3 w-3" /> Add
                      </button>
                    ) : null}
                  </div>
                  <div className="flex gap-2">
                    <SelectWrap>
                      <select
                        aria-label="Select envelope"
                        value={String(activePackIndex)}
                        onChange={(e) => onSelectPackIndex(Number(e.target.value))}
                        className={selectBaseClass}
                      >
                        {letterPack.map((item, idx) => (
                          <option key={item.id} value={idx} className="bg-[#090607]">
                            #{idx + 1} · {item.trigger}
                          </option>
                        ))}
                      </select>
                    </SelectWrap>
                    {letterPack.length > 3 ? (
                      <button
                        type="button"
                        onClick={() => onRemovePackItem(activePackIndex)}
                        aria-label="Remove envelope"
                        className="rounded-[4px] border border-[rgba(200,147,66,0.22)] px-2.5 text-[#B8A9A1] hover:border-[#C25D6A] hover:text-[#F6EFE6]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                  </div>
                </div>
              ) : null}

              <div>
                <FieldLabel>Whisper or Memory Hint</FieldLabel>
                <input
                  type="text"
                  value={inputs.recentMemory}
                  onChange={(e) => update("recentMemory", e.target.value)}
                  placeholder="Optional: yellow kurta, Metro Gate 3"
                  className={inputBaseClass}
                />
              </div>
            </>
          ) : null}

          {inputs.tool === "date-affidavit" ? (
            <>
              <div>
                <FieldLabel>Mode</FieldLabel>
                <SelectWrap>
                  <select
                    aria-label="Affidavit Mode"
                    value={inputs.subMode}
                    onChange={(e) => update("subMode", e.target.value as AffidavitSubMode)}
                    className={selectBaseClass}
                  >
                    <option value="date-calendar" className="bg-[#090607]">
                      Date Calendar
                    </option>
                    <option value="apology-affidavit" className="bg-[#090607]">
                      ₹100 Apology Bond
                    </option>
                  </select>
                </SelectWrap>
              </div>
              {inputs.subMode === "date-calendar" ? (
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <FieldLabel>Budget</FieldLabel>
                    <SelectWrap>
                      <select
                        aria-label="Budget"
                        value={inputs.budgetTier}
                        onChange={(e) => update("budgetTier", e.target.value as BudgetTier)}
                        className={selectBaseClass}
                      >
                        {(["₹0", "₹500", "₹2000+"] as BudgetTier[]).map((tier) => (
                          <option key={tier} value={tier} className="bg-[#090607]">
                            {tier}
                          </option>
                        ))}
                      </select>
                    </SelectWrap>
                  </div>
                  <div>
                    <FieldLabel>Span</FieldLabel>
                    <SelectWrap>
                      <select
                        aria-label="Calendar Span"
                        value={inputs.calendarSpan}
                        onChange={(e) => update("calendarSpan", e.target.value as CalendarSpan)}
                        className={selectBaseClass}
                      >
                        <option value="4-week" className="bg-[#090607]">
                          4 Weeks
                        </option>
                        <option value="12-month" className="bg-[#090607]">
                          12 Months
                        </option>
                      </select>
                    </SelectWrap>
                  </div>
                  <div>
                    <FieldLabel>Meetup</FieldLabel>
                    <SelectWrap>
                      <select
                        aria-label="Meetup Mode"
                        value={inputs.dateMode}
                        onChange={(e) => {
                          const mode = e.target.value as "in-person" | "long-distance";
                          onChange({
                            ...inputs,
                            dateMode: mode,
                            longDistanceContext: mode === "long-distance",
                          });
                        }}
                        className={selectBaseClass}
                      >
                        <option value="in-person" className="bg-[#090607]">
                          In-person
                        </option>
                        <option value="long-distance" className="bg-[#090607]">
                          Long-dist
                        </option>
                      </select>
                    </SelectWrap>
                  </div>
                </div>
              ) : (
                <div>
                  <FieldLabel>Sweet Restitution Penalty</FieldLabel>
                  <input
                    type="text"
                    value={inputs.funnyPenalty}
                    onChange={(e) => update("funnyPenalty", e.target.value)}
                    placeholder={eraForm.penaltyChips[0] ?? "2 iced matcha runs"}
                    className={inputBaseClass}
                  />
                </div>
              )}
            </>
          ) : null}

          {inputs.tool === "coupon-book" ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <FieldLabel>Tickets</FieldLabel>
                  <SelectWrap>
                    <select
                      aria-label="Ticket count"
                      value={String(inputs.couponCount)}
                      onChange={(e) => update("couponCount", Number(e.target.value) as 6 | 8)}
                      className={selectBaseClass}
                    >
                      <option value="6" className="bg-[#090607]">
                        6 Tickets
                      </option>
                      <option value="8" className="bg-[#090607]">
                        8 Tickets
                      </option>
                    </select>
                  </SelectWrap>
                </div>
                <div>
                  <FieldLabel>Validity</FieldLabel>
                  <input
                    type="text"
                    value={inputs.couponValidity}
                    onChange={(e) => update("couponValidity", e.target.value)}
                    placeholder="Valid Forever"
                    className={inputBaseClass}
                  />
                </div>
              </div>
              <div>
                <FieldLabel>Quick-Add Favours</FieldLabel>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_PICK_COUPONS.map((chip) => {
                    const isAdded = coupons.some((c) => c.title.trim() === chip.title.trim());
                    return (
                      <button
                        key={chip.title}
                        type="button"
                        onClick={() => onApplyQuickCoupon(chip.title, chip.finePrint)}
                        className={pillClass(isAdded)}
                      >
                        {isAdded ? `✓ ${chip.title}` : `+ ${chip.title}`}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          ) : null}

          {inputs.tool === "timeline-poster" ? (
            <>
              {onApplyTimelinePreset ? (
                <div>
                  <FieldLabel>Story Arc Preset</FieldLabel>
                  <SelectWrap>
                    <select
                      aria-label="Story Arc Preset"
                      value=""
                      onChange={(e) => {
                        const preset = TIMELINE_PRESETS.find((p) => p.id === e.target.value);
                        if (preset) onApplyTimelinePreset(preset);
                      }}
                      className={selectBaseClass}
                    >
                      <option value="" className="bg-[#090607]">
                        Choose a story arc preset…
                      </option>
                      {TIMELINE_PRESETS.map((p) => (
                        <option key={p.id} value={p.id} className="bg-[#090607]">
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </SelectWrap>
                </div>
              ) : null}
              <div>
                <FieldLabel>Years / Subtitle</FieldLabel>
                <input
                  type="text"
                  value={inputs.posterYears}
                  onChange={(e) => update("posterYears", e.target.value)}
                  placeholder="2024 — 2026"
                  className={inputBaseClass}
                />
              </div>
              <div className="space-y-2 rounded-[4px] border border-[rgba(200,147,66,0.2)] bg-[#090607] p-3">
                <span className="block text-xs font-medium text-[#D8CCC4]">
                  Milestones ({milestones.length})
                </span>
                {milestones.map((ms, idx) => (
                  <div key={ms.id} className="grid grid-cols-2 gap-1.5 border-t border-white/5 pt-2 first:border-t-0 first:pt-0">
                    <input
                      type="text"
                      value={ms.date}
                      onChange={(e) =>
                        onMilestonesChange(
                          milestones.map((m) => (m.id === ms.id ? { ...m, date: e.target.value } : m))
                        )
                      }
                      placeholder={`Date #${idx + 1}`}
                      className={milestoneInputClass}
                    />
                    <input
                      type="text"
                      value={ms.title}
                      onChange={(e) =>
                        onMilestonesChange(
                          milestones.map((m) => (m.id === ms.id ? { ...m, title: e.target.value } : m))
                        )
                      }
                      placeholder="Milestone"
                      className={milestoneInputClass}
                    />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={onPolishMilestones}
                  className="mt-2 w-full rounded-[4px] border border-[rgba(200,147,66,0.3)] bg-[#140B0E] py-1.5 text-xs font-medium text-[#D9A754] hover:border-[#C89342]"
                >
                  Polish Timeline Captions
                </button>
              </div>
            </>
          ) : null}

          {inputs.tool === "spark-playbook" ||
          inputs.tool === "coop-dates" ||
          isBlueprintTool(inputs.tool) ? (
            <>
              {isBlueprintTool(inputs.tool) && blueprints.length > 1 ? (
                <div>
                  <FieldLabel>Keepsake Style ({GENERATION_META[activeEra].label})</FieldLabel>
                  <SelectWrap>
                    <select
                      aria-label="Keepsake Style"
                      value={activeBp?.id ?? ""}
                      onChange={(e) => {
                        const bp = blueprints.find((b) => b.id === e.target.value);
                        if (bp) {
                          onChange({
                            ...inputs,
                            blueprintPreset: bp.id,
                            blueprintFocus: "",
                            secretBluffIndex: bp.defaultBluffIndex ?? 0,
                          });
                        }
                      }}
                      className={selectBaseClass}
                    >
                      {blueprints.map((bp) => (
                        <option key={bp.id} value={bp.id} className="bg-[#090607]">
                          {bp.shortLabel}
                        </option>
                      ))}
                    </select>
                  </SelectWrap>
                </div>
              ) : null}

              <div>
                <FieldLabel>City / Setting</FieldLabel>
                <input
                  type="text"
                  value={inputs.cityVibe}
                  onChange={(e) => update("cityVibe", e.target.value)}
                  placeholder={eraForm.cityPlaceholder}
                  className={inputBaseClass}
                />
              </div>
            </>
          ) : null}

          <button
            type="button"
            disabled={isGenerating}
            onClick={onGenerate}
            className={primaryActionClass}
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-[#D9A754]" />
                <span>Drafting…</span>
              </>
            ) : (
              <span>Apply Assumptions &amp; Update Draft</span>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
