"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import KeepsakePosterArt from "@/components/keepsakes/KeepsakePosterArt";
import { getPosterTheme } from "@/components/keepsakes/posterThemes";
import { getStageConfigForEra } from "@/data/eraCatalog";
import {
  filterKeepsakes,
  getAvailableFilterGroups,
  getKeepsakeStudioHref,
  resolveKeepsakeFilterState,
  type KeepsakeFilterState,
  type KeepsakeIntentTag,
  type KeepsakeOutputTag,
} from "@/data/keepsakeTags";
import { ROMANCE_STAGES_BY_SLUG } from "@/data/romanceStages";
import { normalizeEra, persistEra, readStoredEra } from "@/lib/eraStore";
import type { GenerationVibe, RomanceStageSlug } from "@/types/lovekarlo";

export default function KeepsakesDirectoryView({
  initialEra,
  initialChapter,
  initialIntent,
  initialOutput,
}: {
  initialEra?: GenerationVibe | null;
  initialChapter?: RomanceStageSlug | null;
  initialIntent?: KeepsakeIntentTag | null;
  initialOutput?: KeepsakeOutputTag | null;
}) {
  const [filterState, setFilterState] = useState<KeepsakeFilterState>(() =>
    resolveKeepsakeFilterState(
      { era: "all", chapter: "all", intent: "all", output: "all" },
      {
        era: initialEra ?? "all",
        chapter: initialChapter ?? "all",
        intent: initialIntent ?? "all",
        output: initialOutput ?? "all",
      }
    )
  );
  const {
    era: selectedEra,
    chapter: selectedChapter,
    intent: selectedIntent,
    output: selectedOutput,
  } = filterState;
  const [filtersOpen, setFiltersOpen] = useState(false);

  const syncUrlParams = (next: KeepsakeFilterState) => {
    if (typeof window === "undefined") return;
    const query = new URLSearchParams();
    if (next.era !== "all") query.set("era", next.era);
    if (next.chapter !== "all") query.set("chapter", next.chapter);
    if (next.intent !== "all") query.set("intent", next.intent);
    if (next.output !== "all") query.set("output", next.output);
    const qs = query.toString();
    window.history.replaceState(null, "", qs ? `/keepsakes?${qs}` : "/keepsakes");
  };

  useEffect(() => {
    const prevBg = document.body.style.backgroundColor;
    document.body.style.backgroundColor = "#54112C";

    if (!initialEra && typeof window !== "undefined") {
      const fromUrl = normalizeEra(
        new URLSearchParams(window.location.search).get("era")
      );
      const stored = fromUrl ?? readStoredEra();
      if (stored) {
        setFilterState((prev) => resolveKeepsakeFilterState(prev, { era: stored }));
      }
    } else if (initialEra) {
      persistEra(initialEra);
    }

    return () => {
      document.body.style.backgroundColor = prevBg;
    };
  }, [initialEra]);

  const applyFilterPatch = (patch: Partial<KeepsakeFilterState>) => {
    const next = resolveKeepsakeFilterState(filterState, patch);
    if (patch.era && patch.era !== "all") {
      persistEra(patch.era);
    }
    setFilterState(next);
    syncUrlParams(next);
  };

  const resetFilters = () => {
    const empty: KeepsakeFilterState = {
      era: "all",
      chapter: "all",
      intent: "all",
      output: "all",
    };
    setFilterState(empty);
    syncUrlParams(empty);
  };

  const activeFilterCount =
    (selectedEra !== "all" ? 1 : 0) +
    (selectedChapter !== "all" ? 1 : 0) +
    (selectedIntent !== "all" ? 1 : 0) +
    (selectedOutput !== "all" ? 1 : 0);

  const availableFilterGroups = useMemo(
    () => getAvailableFilterGroups(filterState),
    [filterState]
  );

  const filteredKeepsakes = useMemo(
    () => filterKeepsakes(filterState),
    [filterState]
  );

  const activeChapterContext = useMemo(() => {
    if (selectedChapter === "all") return null;
    const base = ROMANCE_STAGES_BY_SLUG[selectedChapter];
    if (!base) return null;
    return getStageConfigForEra(base, selectedEra === "all" ? "millennial" : selectedEra);
  }, [selectedChapter, selectedEra]);

  const returnHref =
    selectedEra !== "all" ? `/?era=${encodeURIComponent(selectedEra)}` : "/";

  return (
    <div
      className="relative min-h-screen overflow-x-hidden px-4 py-6 text-[#FFF7F4] sm:px-8 sm:py-10"
      style={{
        background:
          "linear-gradient(142deg, #4B0E27 0%, #7C193F 36%, #9E2450 66%, #5D1130 100%)",
      }}
    >
      {/* Romantic Ambient Rose, Coral & Candlelight Glows */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(58% 44% at 12% 8%, rgba(255,162,198,0.36) 0%, transparent 72%), radial-gradient(52% 48% at 88% 18%, rgba(255,134,158,0.34) 0%, transparent 72%), radial-gradient(66% 48% at 50% 82%, rgba(247,178,108,0.25) 0%, transparent 76%)",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Clean Back Header */}
        <header className="flex items-center justify-between border-b border-[rgba(255,220,230,0.24)] pb-4">
          <Link
            href={returnHref}
            className="inline-flex min-h-[40px] items-center gap-1.5 font-serif text-sm tracking-[0.03em] text-[#FCE5ED] transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Couple Homepage</span>
          </Link>
        </header>

        {/* Unified Chapter Context (when filtered) + Slide-Down Filter Panel */}
        <section
          aria-label="Keepsake Filters"
          className="border-b border-[rgba(255,220,230,0.2)] pt-6 pb-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h1 className="font-serif text-3xl font-medium tracking-[-0.02em] text-[#FFF8F5] sm:text-4xl">
                {activeChapterContext ? (
                  <>
                    <span className="mr-2.5 text-[#F5C469]">
                      {activeChapterContext.numeral}.
                    </span>
                    {activeChapterContext.title}
                  </>
                ) : (
                  "Keepsakes"
                )}
              </h1>
              {activeChapterContext ? (
                <div className="mt-2 space-y-2">
                  <p className="font-serif text-base italic text-[#FFD4E0] sm:text-lg">
                    {activeChapterContext.subtitle}
                  </p>
                  <blockquote className="max-w-2xl border-l-2 border-[#F5C469]/80 pl-3.5 font-serif text-sm italic text-[#FFF4EE]/90">
                    {activeChapterContext.shayari}
                  </blockquote>
                </div>
              ) : null}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {activeFilterCount > 0 ? (
                <button
                  type="button"
                  data-testid="filters-reset-btn"
                  onClick={resetFilters}
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[rgba(255,214,226,0.34)] bg-[#390B1E]/65 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-[#FCE5ED] backdrop-blur-md transition-colors hover:border-[#F5C469] hover:text-white"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              ) : null}

              <button
                type="button"
                data-testid="filters-toggle-btn"
                aria-expanded={filtersOpen}
                aria-controls="keepsake-filter-panel"
                onClick={() => setFiltersOpen((prev) => !prev)}
                className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border px-4 py-1.5 font-sans text-xs font-semibold tracking-wide transition-colors ${
                  filtersOpen || activeFilterCount > 0
                    ? "border-[#F5C469] bg-[#B8204B] text-white shadow-[0_8px_22px_-6px_rgba(255,112,155,0.45)]"
                    : "border-[rgba(255,214,226,0.34)] bg-[#390B1E]/70 text-[#FFF7F4] backdrop-blur-md hover:border-[#F5C469]"
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Filters</span>
                {activeFilterCount > 0 ? (
                  <span className="rounded-full bg-[#FCF7F5]/20 px-1.5 py-0.5 font-mono text-[10px] leading-none">
                    {activeFilterCount}
                  </span>
                ) : null}
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    filtersOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          {/* Smooth Sliding Dropdown Panel */}
          <div
            id="keepsake-filter-panel"
            aria-hidden={!filtersOpen}
            className={`grid transition-[grid-template-rows,opacity,margin] duration-200 ease-out ${
              filtersOpen
                ? "mt-5 grid-rows-[1fr] opacity-100"
                : "mt-0 grid-rows-[0fr] opacity-0 pointer-events-none"
            }`}
          >
            <div className="overflow-hidden">
              <div className="grid grid-cols-1 gap-3 rounded-md border border-[rgba(255,214,226,0.24)] bg-[#350A1C]/88 p-4 backdrop-blur-xl shadow-[0_24px_48px_-16px_rgba(25,4,14,0.5)] sm:grid-cols-2 lg:grid-cols-4">
                {availableFilterGroups.map((group) => {
                  const activeVal =
                    group.category === "era"
                      ? selectedEra
                      : group.category === "chapter"
                        ? selectedChapter
                        : group.category === "intent"
                          ? selectedIntent
                          : selectedOutput;

                  const onChangeVal = (val: string) => {
                    if (group.category === "era") {
                      applyFilterPatch({ era: val as GenerationVibe | "all" });
                    } else if (group.category === "chapter") {
                      applyFilterPatch({ chapter: val as RomanceStageSlug | "all" });
                    } else if (group.category === "intent") {
                      applyFilterPatch({ intent: val as KeepsakeIntentTag | "all" });
                    } else {
                      applyFilterPatch({ output: val as KeepsakeOutputTag | "all" });
                    }
                  };

                  const displayOptions =
                    group.category === "chapter" && selectedEra !== "all"
                      ? group.options.map((opt) => {
                          const base = ROMANCE_STAGES_BY_SLUG[opt.id as RomanceStageSlug];
                          if (!base) return opt;
                          const localized = getStageConfigForEra(base, selectedEra);
                          return {
                            ...opt,
                            label: `${localized.numeral} · ${localized.title}`,
                          };
                        })
                      : group.options;

                  return (
                    <label key={group.category} className="block space-y-1.5">
                      <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#F5C469]">
                        {group.title}
                      </span>
                      <div className="relative">
                        <select
                          aria-label={`Filter by ${group.title}`}
                          data-testid={`select-filter-${group.category}`}
                          value={activeVal}
                          disabled={!filtersOpen}
                          onChange={(e) => onChangeVal(e.target.value)}
                          className="w-full cursor-pointer appearance-none rounded-[4px] border border-[rgba(255,214,226,0.28)] bg-[#240612] py-2.5 pl-3 pr-9 text-sm text-[#FFF7F4] transition-colors focus:border-[#F5C469] focus:outline-none"
                        >
                          <option value="all" className="bg-[#240612] text-[#FFF7F4]">
                            All {group.title}s
                          </option>
                          {displayOptions.map((opt) => (
                            <option
                              key={opt.id}
                              value={opt.id}
                              className="bg-[#240612] text-[#FFF7F4]"
                            >
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#F5C469]"
                          aria-hidden="true"
                        />
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          <span data-testid="keepsakes-count" className="sr-only">
            {filteredKeepsakes.length}{" "}
            {filteredKeepsakes.length === 1 ? "keepsake" : "keepsakes"}
          </span>
        </section>

        {/* Illustrated Linen Rectangular Poster Cards */}
        <main className="pt-7 pb-12">
          {filteredKeepsakes.length === 0 ? (
            <div className="rounded-lg border border-[rgba(255,214,226,0.24)] bg-[#350A1C]/80 px-6 py-12 text-center backdrop-blur-md">
              <p className="font-serif text-xl text-[#F6EFE6]">
                No keepsakes match this exact filter mix.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full bg-[#8B1E3B] px-5 py-2 font-serif text-sm text-[#FCF7F5] transition-colors hover:bg-[#6E152D]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Show all keepsakes</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 sm:gap-5">
              {filteredKeepsakes.map((entry) => {
                const href = getKeepsakeStudioHref(
                  entry,
                  false,
                  selectedChapter !== "all" && entry.chapters.includes(selectedChapter)
                    ? selectedChapter
                    : null
                );
                const posterTheme = getPosterTheme(
                  entry.recommendation.tool,
                  entry.recommendation.subMode,
                  entry.recommendation.presetKey
                );
                return (
                  <Link
                    key={entry.id}
                    href={href}
                    data-testid={`keepsake-card-${entry.id}`}
                    style={{ backgroundColor: posterTheme.bgHex }}
                    className={`group relative flex min-h-[178px] flex-col justify-between overflow-hidden rounded-[12px] border linen-weave p-5 text-[#2B0C14] shadow-[0_14px_30px_-14px_rgba(0,0,0,0.68)] transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#C89342] sm:min-h-[196px] sm:p-6 ${posterTheme.cardBgClass}`}
                  >
                    {/* Unique Photo Poster Backdrop */}
                    <KeepsakePosterArt
                      keepsakeId={entry.id}
                      tool={entry.recommendation.tool}
                      subMode={entry.recommendation.subMode}
                      presetKey={entry.recommendation.presetKey}
                    />

                    {/* Editorial Copy Left Column */}
                    <div className="relative z-10 flex h-full max-w-[66%] flex-col justify-between sm:max-w-[60%]">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8B1E3B]">
                          {entry.eraLabel}
                        </p>

                        <h2 className="mt-1.5 font-serif text-xl font-medium leading-snug text-[#2B0C14] transition-colors group-hover:text-[#8B1E3B] sm:text-2xl">
                          {entry.recommendation.title}
                        </h2>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#4F3940] sm:text-[13px]">
                          {entry.recommendation.description}
                        </p>
                      </div>

                      <div className="mt-4 border-t border-[#C89342]/30 pt-3">
                        <span className="inline-flex items-center gap-1.5 font-serif text-sm font-medium text-[#8B1E3B] transition-transform group-hover:translate-x-0.5">
                          <span>Write this keepsake</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
