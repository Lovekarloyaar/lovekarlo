"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, X } from "lucide-react";
import {
  ROMANCE_STAGES,
  type RomanceStageConfig,
} from "@/data/romanceStages";
import { getStageConfigForEra } from "@/data/eraCatalog";
import { normalizeEra, persistEra, readStoredEra } from "@/lib/eraStore";
import { GENERATION_META, type GenerationVibe, type RomanceStageSlug } from "@/types/lovekarlo";
import StemModals, { type StemModalKind } from "@/components/home/StemModals";
import { mountCourtyardScene, type MountedCourtyardScene } from "./courtyard/scene.js";

const ERA_VISUAL_ACCENT: Record<
  GenerationVibe,
  {
    colorHex: string;
    fogTint: string;
    glowRgba: string;
    underlineGradient: string;
  }
> = {
  "gen-z": {
    colorHex: "#D11659",
    fogTint:
      "radial-gradient(ellipse at center, rgba(255,238,246,0.82) 0%, rgba(250,224,236,0.76) 52%, rgba(235,221,240,0.74) 100%)",
    glowRgba: "rgba(209,22,89,0.34)",
    underlineGradient: "linear-gradient(90deg, #D11659 0%, #F06292 100%)",
  },
  millennial: {
    colorHex: "#8B1E3B",
    fogTint:
      "radial-gradient(ellipse at center, rgba(255,244,247,0.82) 0%, rgba(249,231,237,0.76) 52%, rgba(236,223,233,0.74) 100%)",
    glowRgba: "rgba(139,30,59,0.34)",
    underlineGradient: "linear-gradient(90deg, #8B1E3B 0%, #C89342 100%)",
  },
  "80s-ashiq": {
    colorHex: "#A84312",
    fogTint:
      "radial-gradient(ellipse at center, rgba(255,246,236,0.82) 0%, rgba(250,234,218,0.76) 52%, rgba(238,225,218,0.74) 100%)",
    glowRgba: "rgba(168,67,18,0.34)",
    underlineGradient: "linear-gradient(90deg, #A84312 0%, #D9A754 100%)",
  },
};

export default function CourtyardLanding() {
  const router = useRouter();
  const hostRef = useRef<HTMLDivElement | null>(null);
  const mountedRef = useRef<MountedCourtyardScene | null>(null);
  const navTimerRef = useRef<number | null>(null);
  const gateCloseTimerRef = useRef<number | null>(null);

  const [hoveredSlug, setHoveredSlug] = useState<RomanceStageSlug | null>(null);
  const [selectedSlug, setSelectedSlug] = useState<RomanceStageSlug | null>(null);
  const [hoveredEra, setHoveredEra] = useState<GenerationVibe | null>(null);
  const [selectedEra, setSelectedEra] = useState<GenerationVibe | null>(null);
  const [showEraGate, setShowEraGate] = useState<boolean>(true);
  const [activeModal, setActiveModal] = useState<StemModalKind>(null);
  const [isNavigating, setIsNavigating] = useState(false);

  const effectiveEra: GenerationVibe = selectedEra ?? "millennial";
  const activeGateAccent =
    hoveredEra || selectedEra
      ? ERA_VISUAL_ACCENT[(hoveredEra ?? selectedEra) as GenerationVibe]
      : null;
  const activeEraAccent = ERA_VISUAL_ACCENT[effectiveEra];

  const eraStages = useMemo(
    () => ROMANCE_STAGES.map((stage) => getStageConfigForEra(stage, effectiveEra)),
    [effectiveEra]
  );

  const activeStageSlug = hoveredSlug ?? selectedSlug;
  const activeStage = useMemo(
    () => eraStages.find((s) => s.slug === activeStageSlug) ?? null,
    [eraStages, activeStageSlug]
  );

  const selectedRef = useRef<RomanceStageSlug | null>(null);
  selectedRef.current = selectedSlug;
  const activeModalRef = useRef<StemModalKind>(null);
  activeModalRef.current = activeModal;
  const isNavigatingRef = useRef(false);
  isNavigatingRef.current = isNavigating;
  const effectiveEraRef = useRef<GenerationVibe>(effectiveEra);
  effectiveEraRef.current = effectiveEra;

  const navigateWithFade = useCallback(
    (href: string) => {
      if (isNavigatingRef.current) return;
      isNavigatingRef.current = true;
      setIsNavigating(true);
      navTimerRef.current = window.setTimeout(() => {
        router.push(href);
      }, 320);
    },
    [router]
  );

  const enterStage = useCallback(
    (stage: RomanceStageConfig) => {
      const query = new URLSearchParams({
        era: effectiveEraRef.current,
        chapter: stage.slug,
      });
      navigateWithFade(`/keepsakes?${query.toString()}`);
    },
    [navigateWithFade]
  );
  const enterStageRef = useRef(enterStage);
  enterStageRef.current = enterStage;

  const applySceneAction = useCallback((slug: RomanceStageSlug | null) => {
    mountedRef.current?.coupleController?.setAction(slug ?? "idle");
  }, []);

  const chooseEra = useCallback((era: GenerationVibe, closeGate = true) => {
    setSelectedEra(era);
    persistEra(era);
    mountedRef.current?.coupleController?.setEra(era);
    if (gateCloseTimerRef.current !== null) {
      window.clearTimeout(gateCloseTimerRef.current);
      gateCloseTimerRef.current = null;
    }
    if (closeGate) {
      gateCloseTimerRef.current = window.setTimeout(() => {
        gateCloseTimerRef.current = null;
        setShowEraGate(false);
      }, 380);
    }
    if (typeof window !== "undefined") {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set("era", era);
      window.history.replaceState(null, "", `${nextUrl.pathname}${nextUrl.search}`);
    }
  }, []);

  useEffect(() => {
    const htmlEl = document.documentElement;
    const bodyEl = document.body;
    const prevHtml = {
      overflow: htmlEl.style.overflow,
      height: htmlEl.style.height,
      overscrollBehavior: htmlEl.style.overscrollBehavior,
    };
    const prevBody = {
      overflow: bodyEl.style.overflow,
      height: bodyEl.style.height,
      minHeight: bodyEl.style.minHeight,
      overscrollBehavior: bodyEl.style.overscrollBehavior,
    };

    htmlEl.style.overflow = "hidden";
    htmlEl.style.height = "100%";
    htmlEl.style.overscrollBehavior = "none";
    bodyEl.style.overflow = "hidden";
    bodyEl.style.height = "100%";
    bodyEl.style.minHeight = "0";
    bodyEl.style.overscrollBehavior = "none";

    return () => {
      htmlEl.style.overflow = prevHtml.overflow;
      htmlEl.style.height = prevHtml.height;
      htmlEl.style.overscrollBehavior = prevHtml.overscrollBehavior;
      bodyEl.style.overflow = prevBody.overflow;
      bodyEl.style.height = prevBody.height;
      bodyEl.style.minHeight = prevBody.minHeight;
      bodyEl.style.overscrollBehavior = prevBody.overscrollBehavior;
      if (navTimerRef.current !== null) {
        window.clearTimeout(navTimerRef.current);
      }
      if (gateCloseTimerRef.current !== null) {
        window.clearTimeout(gateCloseTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return undefined;

    const urlEra =
      typeof window !== "undefined"
        ? normalizeEra(new URLSearchParams(window.location.search).get("era"))
        : null;
    const initialEra = urlEra ?? readStoredEra();

    let mounted: MountedCourtyardScene | null = null;
    try {
      mounted = mountCourtyardScene(el);
      mountedRef.current = mounted;
    } catch {
      mountedRef.current = null;
    }

    if (initialEra) {
      setSelectedEra(initialEra);
      setShowEraGate(false);
      mounted?.coupleController?.setEra(initialEra);
    } else {
      mounted?.coupleController?.setEra("millennial");
    }

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
        if (e.key === "Escape") setActiveModal(null);
        return;
      }

      if (e.key === "Escape") {
        if (activeModalRef.current) {
          setActiveModal(null);
          return;
        }
        setHoveredSlug(null);
        setSelectedSlug(null);
        applySceneAction(null);
      } else if (e.key >= "1" && e.key <= String(ROMANCE_STAGES.length)) {
        const chosen = ROMANCE_STAGES[Number(e.key) - 1];
        if (chosen) {
          setHoveredSlug(null);
          setSelectedSlug(chosen.slug);
          applySceneAction(chosen.slug);
        }
      } else if (e.key === "Enter" && selectedRef.current && !activeModalRef.current) {
        const st = eraStages.find((s) => s.slug === selectedRef.current);
        if (st) enterStageRef.current(st);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      mountedRef.current = null;
      mounted?.dispose();
    };
  }, [applySceneAction]);

  return (
    <div className="fixed inset-0 h-full w-full overflow-hidden overscroll-none bg-[#090607] text-[#F6EFE6]">
      {/* Smooth dusk veil during chapter / studio navigation */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-50 bg-[#090607] transition-opacity duration-300 ease-out ${
          isNavigating ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* ====== HERO: FULL-VIEWPORT LOCKED 3D SAKURA COURTYARD ====== */}
      <section
        aria-label="Love Karlo 3D Sakura Courtyard"
        className="relative h-full w-full select-none overflow-hidden"
        style={{
          background:
            "linear-gradient(180deg, #bfd4ea 0%, #dfd6e2 36%, #f5ded2 72%, #fce4c4 100%)",
        }}
      >
        <div
          ref={hostRef}
          className="absolute inset-0 h-full w-full touch-manipulation"
        />

        {/* Era Selection Gate Overlay on First Load: sleek borderless floating headers over frosted fog */}
        {showEraGate ? (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Choose your romance era"
            style={{
              background: activeGateAccent
                ? activeGateAccent.fogTint
                : "radial-gradient(ellipse at center, rgba(255,246,250,0.82) 0%, rgba(247,232,240,0.76) 54%, rgba(232,224,238,0.72) 100%)",
            }}
            className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center p-6 backdrop-blur-xl transition-opacity duration-300"
          >
            <div className="flex flex-col items-center justify-center gap-7 sm:flex-row sm:gap-12 md:gap-16">
              {(["gen-z", "millennial", "80s-ashiq"] as GenerationVibe[]).map((eraId) => {
                const meta = GENERATION_META[eraId];
                const accent = ERA_VISUAL_ACCENT[eraId];
                const isCurrent = selectedEra === eraId;
                const isEmphasized = hoveredEra === eraId || isCurrent;
                return (
                  <button
                    key={eraId}
                    type="button"
                    data-testid={`era-gate-${eraId}`}
                    aria-pressed={isCurrent}
                    onMouseEnter={() => {
                      setHoveredEra(eraId);
                      mountedRef.current?.coupleController?.setEra(eraId, false);
                    }}
                    onMouseLeave={() => setHoveredEra(null)}
                    onFocus={() => {
                      setHoveredEra(eraId);
                      mountedRef.current?.coupleController?.setEra(eraId, false);
                    }}
                    onBlur={() => setHoveredEra(null)}
                    onClick={() => {
                      setHoveredEra(eraId);
                      chooseEra(eraId, true);
                    }}
                    style={{
                      color: isEmphasized ? accent.colorHex : "#2B111B",
                      textShadow: isEmphasized
                        ? `0 4px 22px ${accent.glowRgba}, 0 1px 14px rgba(255,252,253,0.95)`
                        : "0 1px 14px rgba(255,252,253,0.9)",
                    }}
                    className={`boxless-nav group relative cursor-pointer border-0 bg-transparent px-3 py-2 text-center transition-transform duration-150 ease-out focus:outline-none focus-visible:outline-none [-webkit-tap-highlight-color:transparent] ${
                      isEmphasized ? "scale-[1.06]" : "opacity-85 hover:opacity-100"
                    }`}
                  >
                    <span className="block font-serif text-3xl font-medium tracking-[-0.025em] sm:text-4xl lg:text-[42px]">
                      {meta.label}
                    </span>
                    <span
                      aria-hidden="true"
                      style={{ background: accent.underlineGradient }}
                      className={`mt-2 block h-[2px] w-full origin-center rounded-full transition-transform duration-150 ${
                        isEmphasized ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* Soft atmospheric mist horizon fade behind borderless navigation */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-40 bg-gradient-to-b from-[#FAF3F6]/90 via-[#F5EBF1]/56 to-transparent"
        />

        {/* Overlay Chrome (pointer-events-none wrapper, controls pointer-events-auto) */}
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-between px-4 pb-4 pt-4 sm:px-8 sm:pb-5 sm:pt-5">
          {/* Top Borderless Era Switcher + Sleek Chapter Nav & Enter Cue */}
          <div className="flex w-full max-w-6xl flex-col items-center gap-2.5 sm:gap-3">
            {/* Sleek Typographic Active Era Bar (no boxes) */}
            <div
              role="group"
              aria-label="Active Romance Era"
              className="pointer-events-auto flex flex-wrap items-center justify-center gap-x-5 gap-y-1 sm:gap-x-8"
            >
              {(["gen-z", "millennial", "80s-ashiq"] as GenerationVibe[]).map((eraId) => {
                const isCurrent = selectedEra === eraId;
                const accent = ERA_VISUAL_ACCENT[eraId];
                const isEmphasized = isCurrent || hoveredEra === eraId;
                return (
                  <button
                    key={eraId}
                    type="button"
                    data-testid={`era-pill-${eraId}`}
                    aria-pressed={isCurrent}
                    onMouseEnter={() => setHoveredEra(eraId)}
                    onMouseLeave={() => setHoveredEra(null)}
                    onClick={() => chooseEra(eraId, false)}
                    style={{
                      color: isEmphasized ? accent.colorHex : "#2B111B",
                      textShadow:
                        "0 1px 12px rgba(255,252,253,0.96), 0 0 2px rgba(255,250,252,0.85)",
                    }}
                    className={`boxless-nav relative cursor-pointer border-0 bg-transparent px-1 py-1 font-serif text-[15px] tracking-[0.03em] transition-transform duration-150 focus:outline-none focus-visible:outline-none [-webkit-tap-highlight-color:transparent] sm:text-[17px] ${
                      isEmphasized ? "font-semibold" : "font-normal opacity-80 hover:opacity-100"
                    }`}
                  >
                    <span>{GENERATION_META[eraId].label}</span>
                    <span
                      aria-hidden="true"
                      style={{ background: accent.underlineGradient }}
                      className={`mt-0.5 block h-[2px] w-full origin-center rounded-full transition-transform duration-150 ${
                        isEmphasized ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <nav
              aria-label="Chapters I to VI"
              onMouseLeave={() => {
                setHoveredSlug(null);
                applySceneAction(selectedRef.current);
              }}
              className="pointer-events-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-1 sm:gap-x-7"
            >
              {eraStages.map((stage) => {
                const isSelected = selectedSlug === stage.slug;
                const isActive = activeStageSlug === stage.slug;
                return (
                  <button
                    key={stage.slug}
                    type="button"
                    aria-pressed={isSelected}
                    onMouseEnter={() => {
                      setHoveredSlug(stage.slug);
                      applySceneAction(stage.slug);
                    }}
                    onFocus={() => {
                      setHoveredSlug(stage.slug);
                      applySceneAction(stage.slug);
                    }}
                    onBlur={() => {
                      setHoveredSlug(null);
                      applySceneAction(selectedRef.current);
                    }}
                    onClick={() => {
                      if (isSelected) {
                        enterStage(stage);
                      } else {
                        setHoveredSlug(null);
                        setSelectedSlug(stage.slug);
                        applySceneAction(stage.slug);
                      }
                    }}
                    style={{
                      color: isActive ? activeEraAccent.colorHex : "#220A12",
                      textShadow:
                        "0 1px 14px rgba(255,252,253,0.98), 0 0 3px rgba(255,250,252,0.9)",
                    }}
                    className={`boxless-nav group relative inline-flex cursor-pointer flex-col items-center whitespace-nowrap border-0 bg-transparent px-1 py-1 font-serif text-[14px] tracking-[0.015em] transition-transform duration-150 hover:-translate-y-[1px] focus:outline-none focus-visible:outline-none [-webkit-tap-highlight-color:transparent] sm:text-[16px] lg:text-[17px] ${
                      isActive ? "font-semibold" : "font-medium opacity-85 hover:opacity-100"
                    }`}
                  >
                    <span>
                      <span className="italic opacity-75">{stage.numeral}. </span>
                      <span>{stage.title}</span>
                    </span>
                    <span
                      aria-hidden="true"
                      style={{ background: activeEraAccent.underlineGradient }}
                      className={`mt-0.5 block h-[2px] w-full origin-center rounded-full transition-transform duration-150 ${
                        isActive ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0"
                      }`}
                    />
                  </button>
                );
              })}
            </nav>

            {/* Full-Row Clickable Chapter Ribbon (tapping anywhere on row enters next step; × resets pose) */}
            {activeStage ? (
              <div className="pointer-events-auto flex max-w-3xl items-center overflow-hidden rounded-full border border-[rgba(139,30,59,0.2)] bg-[rgba(252,246,243,0.94)] text-[#2D1E24] shadow-[0_8px_22px_-12px_rgba(45,30,36,0.3)]">
                <button
                  type="button"
                  data-testid="stage-enter-row"
                  onClick={() => enterStage(activeStage)}
                  className={`group flex min-w-0 flex-1 cursor-pointer flex-wrap items-center justify-center gap-2.5 py-1.5 pl-4 text-center transition-colors hover:bg-[rgba(139,30,59,0.06)] active:bg-[rgba(139,30,59,0.12)] [-webkit-tap-highlight-color:transparent] ${
                    selectedSlug ? "pr-2.5" : "pr-4"
                  }`}
                >
                  <span className="font-serif text-xs italic text-[#5C494F] transition-colors group-hover:text-[#2D1E24] sm:text-sm">
                    {activeStage.subtitle}
                  </span>
                  <span className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full bg-[#8B1E3B] px-3.5 py-1 font-sans text-xs font-bold tracking-wide text-[#FCF7F5] transition-colors group-hover:bg-[#6E152D] sm:text-sm">
                    <span>Enter {activeStage.numeral}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </button>
                {selectedSlug ? (
                  <button
                    type="button"
                    aria-label="Reset couple pose to rest"
                    onClick={() => {
                      setHoveredSlug(null);
                      setSelectedSlug(null);
                      applySceneAction(null);
                    }}
                    className="mr-2.5 inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#5C494F] transition-colors hover:bg-[rgba(139,30,59,0.12)] hover:text-[#8B1E3B]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>

          {/* Bottom Frosted Utility Pill linking Keepsakes, Secret Link, Privacy & About */}
          <footer className="pointer-events-auto flex max-w-[94vw] flex-wrap items-center justify-center gap-x-2.5 gap-y-1 rounded-2xl border border-[rgba(139,30,59,0.15)] bg-[rgba(252,246,243,0.88)] px-3.5 py-1.5 shadow-[0_8px_22px_-12px_rgba(45,30,36,0.35)] backdrop-blur-md sm:rounded-full">
            <Link
              href={`/keepsakes?era=${encodeURIComponent(effectiveEra)}`}
              data-testid="hero-keepsakes-link"
              className="inline-flex items-center gap-1 py-0.5 font-serif text-xs font-semibold tracking-[0.02em] text-[#8B1E3B] transition-colors hover:text-[#68132A] [-webkit-tap-highlight-color:transparent] sm:text-sm"
            >
              <span>Keepsakes</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
            <span aria-hidden="true" className="hidden text-xs text-[#5C494F]/60 sm:inline">
              ·
            </span>
            <button
              type="button"
              onClick={() => setActiveModal("secret-link")}
              className="cursor-pointer py-0.5 font-serif text-xs font-semibold tracking-[0.02em] text-[#2D1E24] transition-colors hover:text-[#8B1E3B] [-webkit-tap-highlight-color:transparent] sm:text-sm"
            >
              Open Secret Link
            </button>
            <span aria-hidden="true" className="hidden text-xs text-[#5C494F]/60 sm:inline">
              ·
            </span>
            <button
              type="button"
              onClick={() => setActiveModal("privacy")}
              className="cursor-pointer py-0.5 font-serif text-xs font-semibold tracking-[0.02em] text-[#2D1E24] transition-colors hover:text-[#8B1E3B] [-webkit-tap-highlight-color:transparent] sm:text-sm"
            >
              Privacy
            </button>
            <span aria-hidden="true" className="hidden text-xs text-[#5C494F]/60 sm:inline">
              ·
            </span>
            <button
              type="button"
              onClick={() => setActiveModal("about")}
              className="cursor-pointer py-0.5 font-serif text-xs font-semibold tracking-[0.02em] text-[#2D1E24] transition-colors hover:text-[#8B1E3B] [-webkit-tap-highlight-color:transparent] sm:text-sm"
            >
              About
            </button>
          </footer>
        </div>
      </section>

      <StemModals
        activeModal={activeModal}
        era={effectiveEra}
        onClose={() => setActiveModal(null)}
        onNavigateWithFade={navigateWithFade}
      />
    </div>
  );
}
