"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { getAllKeepsakesForEra, getStageConfigForEra } from "@/data/eraCatalog";
import { buildStageStudioHref, type RomanceStageConfig } from "@/data/romanceStages";
import { persistEra, readStoredEra } from "@/lib/eraStore";
import { GENERATION_META, type GenerationVibe } from "@/types/lovekarlo";

function getSheetSurfaceClass(stage: RomanceStageConfig): {
  card: string;
  eyebrow: string;
  body: string;
  rule: string;
  action: string;
} {
  switch (stage.defaultPaperMood) {
    case "ivory-linen":
      return {
        card: "bg-[#F9EFF1] text-[#2B0C14] border-[#C89342]/70 linen-weave shadow-[0_14px_34px_-14px_rgba(0,0,0,0.68)]",
        eyebrow: "text-[#8B1E3B]",
        body: "text-[#2B0C14]/88",
        rule: "border-[#C89342]/38",
        action: "text-[#8B1E3B] group-hover:text-[#68132A]",
      };
    case "warm-parchment":
      return {
        card: "bg-[#F7EDD8] text-[#28160B] border-[#B8862D]/70 shadow-[0_14px_34px_-14px_rgba(0,0,0,0.68)]",
        eyebrow: "text-[#8B1E3B]",
        body: "text-[#28160B]/88",
        rule: "border-[#B8862D]/35",
        action: "text-[#783D19] group-hover:text-[#8B1E3B]",
      };
    case "ink-black":
      return {
        card: "bg-[#140C0F] text-[#F6EFE6] border-[#C89342]/65 shadow-[0_14px_34px_-14px_rgba(0,0,0,0.75)]",
        eyebrow: "text-[#D9A754]",
        body: "text-[#D8CCC4]/90",
        rule: "border-[#C89342]/30",
        action: "text-[#D9A754] group-hover:text-[#F6EFE6]",
      };
    case "aged-parchment":
    default:
      return {
        card: "bg-[#380A17] text-[#F6EFE6] border-[#C89342]/70 paper-grain-aged shadow-[0_14px_34px_-14px_rgba(0,0,0,0.75)]",
        eyebrow: "text-[#D9A754]",
        body: "text-[#F6EFE6]/88",
        rule: "border-[#C89342]/35",
        action: "text-[#D9A754] group-hover:text-[#F6EFE6]",
      };
  }
}

export default function StageEntryView({
  stage: baseStage,
  initialEra,
}: {
  stage: RomanceStageConfig;
  initialEra?: GenerationVibe | null;
}) {
  const [activeEra, setActiveEra] = useState<GenerationVibe>(initialEra ?? "millennial");
  const [showAllSeven, setShowAllSeven] = useState(false);

  useEffect(() => {
    const prevBg = document.body.style.backgroundColor;
    document.body.style.backgroundColor = "#090607";
    if (!initialEra) {
      const stored = readStoredEra();
      if (stored) setActiveEra(stored);
    } else {
      persistEra(initialEra);
    }
    return () => {
      document.body.style.backgroundColor = prevBg;
    };
  }, [initialEra]);

  const stage = getStageConfigForEra(baseStage, activeEra);
  const allKeepsakes = getAllKeepsakesForEra(activeEra);
  const sheetTheme = getSheetSurfaceClass(stage);

  return (
    <div className="min-h-screen bg-[#090607] px-5 py-8 text-[#F6EFE6] sm:px-10 sm:py-12">
      <div className="mx-auto max-w-4xl">
        {/* Quiet-luxury nocturnal editorial top chrome */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(200,147,66,0.2)] pb-4">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`/?era=${encodeURIComponent(activeEra)}`}
              className="inline-flex min-h-[40px] items-center font-serif text-sm tracking-[0.04em] text-[#B8A9A1] transition-colors hover:text-[#F6EFE6]"
            >
              ← Couple Homepage
            </Link>
            <span className="rounded-full border border-[rgba(200,147,66,0.3)] bg-[#140C0F] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#D9A754]">
              {GENERATION_META[activeEra].label}
            </span>
          </div>

          <Link
            href={`/keepsakes?era=${encodeURIComponent(activeEra)}`}
            className="inline-flex min-h-[40px] items-center font-serif text-sm tracking-[0.04em] text-[#D9A754] transition-colors hover:text-[#F6EFE6]"
          >
            Keepsakes →
          </Link>
        </header>

        {/* Main Focus Area: Stage Chapter Romantic Hero in Warm Ivory & Brass */}
        <section className="py-10 sm:py-14">
          <h1
            style={{ textWrap: "balance" }}
            className="font-serif text-4xl font-medium tracking-[-0.02em] text-[#F6EFE6] sm:text-6xl"
          >
            <span className="mr-3 font-serif text-[#C89342]">{stage.numeral}.</span>
            {stage.title}
          </h1>
          <p className="mt-3 max-w-2xl font-serif text-xl italic text-[#D8A89A] sm:text-2xl">
            {stage.subtitle}
          </p>

          <div className="my-7 h-px w-full bg-[rgba(200,147,66,0.2)]" />

          <blockquote className="max-w-2xl border-l-2 border-[#C89342]/75 pl-4 sm:pl-5">
            <p className="font-serif text-lg italic leading-relaxed text-[#F6EFE6]/92 sm:text-xl">
              {stage.shayari}
            </p>
          </blockquote>
        </section>

        {/* Tactile Archival Keepsake Cards */}
        <section aria-label="Romantic Keepsakes for This Chapter">
          <p className="mb-5 font-sans text-[11px] uppercase tracking-[0.2em] text-[#C89342]">
            Dil Se · Pick your keepsake
          </p>

          <div
            className={`grid grid-cols-1 gap-6 ${
              stage.highlightedTools.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"
            }`}
          >
            {stage.highlightedTools.map((rec) => {
              const href = buildStageStudioHref({
                stage,
                rec,
                longDistance: false,
                era: activeEra,
              });
              return (
                <Link
                  key={rec.id}
                  href={href}
                  className={`group relative flex flex-col justify-between rounded-[3px] border p-7 transition-[border-color,transform] duration-300 hover:-translate-y-0.5 ${sheetTheme.card}`}
                >
                  <div>
                    {rec.noteTag || stage.defaultPaperMood === "aged-parchment" ? (
                      <div className="flex items-center justify-between gap-2">
                        {rec.noteTag ? (
                          <p
                            className={`font-mono text-[10px] uppercase tracking-[0.18em] ${sheetTheme.eyebrow}`}
                          >
                            {rec.noteTag}
                          </p>
                        ) : (
                          <span />
                        )}
                        {stage.defaultPaperMood === "aged-parchment" ? (
                          <span
                            aria-hidden="true"
                            className="h-3 w-3 rounded-full bg-[#7F1D1D] ring-2 ring-[#C89342]/50"
                          />
                        ) : null}
                      </div>
                    ) : null}

                    <h2 className="mt-2 font-serif text-2xl font-medium leading-snug">
                      {rec.title}
                    </h2>
                    <p className={`mt-2.5 text-sm leading-relaxed ${sheetTheme.body}`}>
                      {rec.description}
                    </p>
                  </div>

                  <div className={`mt-7 border-t pt-4 ${sheetTheme.rule}`}>
                    <span
                      className={`font-serif text-sm tracking-[0.06em] transition-colors ${sheetTheme.action}`}
                    >
                      Write this keepsake →
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Quiet Explore All 7 Keepsakes Disclosure */}
        <section className="mt-14 border-t border-[rgba(200,147,66,0.2)] pt-8 text-center">
          <button
            type="button"
            onClick={() => setShowAllSeven((prev) => !prev)}
            className="inline-flex min-h-[44px] items-center px-3 font-serif text-sm tracking-[0.05em] text-[#B8A9A1] transition-colors hover:text-[#F6EFE6]"
          >
            {showAllSeven
              ? "Hide full keepsake index ↑"
              : `Or explore all ${allKeepsakes.length} ${GENERATION_META[activeEra].label} keepsakes →`}
          </button>

          {showAllSeven ? (
            <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-5 border-t border-[rgba(200,147,66,0.2)] pt-8 text-left sm:grid-cols-2">
              {allKeepsakes.map((item) => (
                <Link
                  key={item.id}
                  href={buildStageStudioHref({
                    stage,
                    rec: item,
                    longDistance: false,
                    era: activeEra,
                  })}
                  className="group flex items-baseline justify-between gap-4 border-b border-[rgba(200,147,66,0.16)] pb-4 transition-colors hover:border-[#C89342]"
                >
                  <div>
                    <p className="font-serif text-lg text-[#F6EFE6] group-hover:text-[#D9A754]">
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#B8A9A1]">
                      {item.description}
                    </p>
                  </div>
                  <span className="shrink-0 font-serif text-xs tracking-widest text-[#8E7D75] group-hover:text-[#D9A754]">
                    →
                  </span>
                </Link>
              ))}
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
