"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LANTERN_TOTAL_FRAMES, LANTERN_VIEWBOX } from "@/data/lanternHotspots";
import {
  ROMANCE_STAGES,
  type NormalizedHotspotCoord,
  type RomanceStageConfig,
} from "@/data/romanceStages";
import type { RomanceStageSlug } from "@/types/lovekarlo";
import StemModals, { type StemModalKind } from "@/components/home/StemModals";

const SCRUB_SCROLL_END = 0.9;

function frameUrl(index: number): string {
  const num = String(
    Math.min(LANTERN_TOTAL_FRAMES, Math.max(1, index + 1))
  ).padStart(3, "0");
  return `/frames/lantern_${num}.webp?v=4k-six`;
}

// Preload key frames evenly first (stride 4), then fill remaining frames cleanly
const PRELOAD_ORDER: number[] = (() => {
  const seen = new Set<number>([0, LANTERN_TOTAL_FRAMES - 1]);
  const order: number[] = [];
  for (let stride = 4; stride < LANTERN_TOTAL_FRAMES - 1; stride += 4) {
    seen.add(stride);
    order.push(stride);
  }
  for (let i = 1; i < LANTERN_TOTAL_FRAMES - 1; i++) {
    if (!seen.has(i)) {
      seen.add(i);
      order.push(i);
    }
  }
  return order;
})();

export default function LanternLanding() {
  const router = useRouter();
  const stageBoxRef = useRef<HTMLDivElement | null>(null);
  const panScrollerRef = useRef<HTMLDivElement | null>(null);
  const framesRef = useRef<Array<HTMLImageElement | null>>(
    Array.from({ length: LANTERN_TOTAL_FRAMES }, () => null)
  );
  const decodedMaskRef = useRef<Uint8Array>(new Uint8Array(LANTERN_TOTAL_FRAMES));
  const desiredFrameRef = useRef<number>(0);
  const hasPlayedWaveRef = useRef(false);

  const [viewport, setViewport] = useState<{ w: number; h: number }>({
    w: 1920,
    h: 1080,
  });
  const [displayFrame, setDisplayFrame] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [hasScrolledPastCue, setHasScrolledPastCue] = useState(false);

  const [hoveredSlug, setHoveredSlug] = useState<RomanceStageSlug | null>(null);
  const [selectedSlug, setSelectedSlug] = useState<RomanceStageSlug | null>(null);
  const [arrivalWaveActive, setArrivalWaveActive] = useState(false);

  const [activeModal, setActiveModal] = useState<StemModalKind>(null);
  const [zoomTarget, setZoomTarget] = useState<{
    slug: RomanceStageSlug;
    x: number;
    y: number;
  } | null>(null);

  // Built-in Calibration Mode (Shift + L when >= 90% scroll)
  const [calibrationOpen, setCalibrationOpen] = useState(false);
  const [calibrationStageSlug, setCalibrationStageSlug] =
    useState<RomanceStageSlug>("the-spark");
  const [calibrationProfile, setCalibrationProfile] = useState<"desktop" | "mobile">(
    "desktop"
  );
  const [calibratedCoords, setCalibratedCoords] = useState<
    Record<
      RomanceStageSlug,
      { desktop: NormalizedHotspotCoord; mobile: NormalizedHotspotCoord }
    >
  >(() =>
    ROMANCE_STAGES.reduce(
      (acc, stage) => {
        acc[stage.slug] = {
          desktop: { ...stage.coordinates.desktop },
          mobile: { ...stage.coordinates.mobile },
        };
        return acc;
      },
      {} as Record<
        RomanceStageSlug,
        { desktop: NormalizedHotspotCoord; mobile: NormalizedHotspotCoord }
      >
    )
  );
  const [copiedConfig, setCopiedConfig] = useState(false);

  const isPortrait = viewport.h > viewport.w;
  const isSkyInteractive = scrollProgress >= SCRUB_SCROLL_END;

  useEffect(() => {
    const syncViewport = () => {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      setViewport({ w: nextW, h: nextH });
      setCalibrationProfile(nextH > nextW ? "mobile" : "desktop");
    };
    syncViewport();
    window.addEventListener("resize", syncViewport, { passive: true });
    window.addEventListener("orientationchange", syncViewport, { passive: true });
    return () => {
      window.removeEventListener("resize", syncViewport);
      window.removeEventListener("orientationchange", syncViewport);
    };
  }, []);

  const coverScale = Math.max(
    viewport.w / LANTERN_VIEWBOX.width,
    viewport.h / LANTERN_VIEWBOX.height
  );
  const stageW = Math.ceil(LANTERN_VIEWBOX.width * coverScale);
  const stageH = Math.ceil(LANTERN_VIEWBOX.height * coverScale);

  // Center horizontal pan scroller on mobile portrait so Majnu & Laila sit center-screen
  useEffect(() => {
    const el = panScrollerRef.current;
    if (!el) return;
    if (stageW > viewport.w) {
      el.scrollLeft = Math.round((stageW - viewport.w) / 2);
    } else {
      el.scrollLeft = 0;
    }
  }, [stageW, viewport.w]);

  const showBestFrame = useCallback((targetIdx: number) => {
    const clamped = Math.min(LANTERN_TOTAL_FRAMES - 1, Math.max(0, targetIdx));
    desiredFrameRef.current = clamped;

    const decoded = decodedMaskRef.current;
    if (decoded[clamped] === 1) {
      setDisplayFrame(clamped);
      return;
    }

    for (let delta = 1; delta < LANTERN_TOTAL_FRAMES; delta++) {
      if (clamped - delta >= 0 && decoded[clamped - delta] === 1) {
        setDisplayFrame(clamped - delta);
        return;
      }
      if (clamped + delta < LANTERN_TOTAL_FRAMES && decoded[clamped + delta] === 1) {
        setDisplayFrame(clamped + delta);
        return;
      }
    }
  }, []);

  // Priority preloader: frame 001 -> frame 090 -> stride-4 -> remaining frames
  useEffect(() => {
    let cancelled = false;

    const loadAndDecode = (idx: number): Promise<void> =>
      new Promise((resolve) => {
        if (cancelled) {
          resolve();
          return;
        }
        const img = new Image();
        img.decoding = "async";
        img.src = frameUrl(idx);

        const markReady = () => {
          if (cancelled) {
            resolve();
            return;
          }
          framesRef.current[idx] = img;
          decodedMaskRef.current[idx] = 1;
          if (
            idx === desiredFrameRef.current ||
            Math.abs(idx - desiredFrameRef.current) <= 2
          ) {
            showBestFrame(desiredFrameRef.current);
          }
          resolve();
        };

        img.onload = () => {
          if (typeof img.decode === "function") {
            img.decode().then(markReady).catch(markReady);
          } else {
            markReady();
          }
        };
        img.onerror = () => resolve();
      });

    (async () => {
      await loadAndDecode(0);
      if (cancelled) return;
      await loadAndDecode(LANTERN_TOTAL_FRAMES - 1);
      if (cancelled) return;
      if (window.location.hash === "#lanterns") {
        desiredFrameRef.current = LANTERN_TOTAL_FRAMES - 1;
        setDisplayFrame(LANTERN_TOTAL_FRAMES - 1);
      }

      let cursor = 0;
      const runWorker = async () => {
        while (!cancelled && cursor < PRELOAD_ORDER.length) {
          const nextIdx = PRELOAD_ORDER[cursor++];
          await loadAndDecode(nextIdx);
        }
      };

      const workers = Array.from({ length: 4 }, () => runWorker());
      await Promise.all(workers);
    })();

    return () => {
      cancelled = true;
    };
  }, [showBestFrame]);

  // Smooth rAF scroll scrubber (0% -> 90% scrubs full animation; >= 90% locks final 10-lantern sky)
  useEffect(() => {
    let rafId = 0;
    let scheduled = false;

    const updateFromScroll = () => {
      scheduled = false;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      setScrollProgress(progress);

      if (window.scrollY > 20) {
        setHasScrolledPastCue(true);
      }

      if (progress < SCRUB_SCROLL_END) {
        setHoveredSlug(null);
        setSelectedSlug(null);
        setCalibrationOpen(false);
      }

      const scrubRatio = Math.min(1, progress / SCRUB_SCROLL_END);
      const nextFrame = Math.round(scrubRatio * (LANTERN_TOTAL_FRAMES - 1));
      if (nextFrame !== desiredFrameRef.current) {
        showBestFrame(nextFrame);
      }
    };

    const onScroll = () => {
      if (!scheduled) {
        scheduled = true;
        rafId = window.requestAnimationFrame(updateFromScroll);
      }
    };

    const snapToLanterns = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      window.scrollTo(0, maxScroll);
      setHasScrolledPastCue(true);
      setScrollProgress(1);
      showBestFrame(LANTERN_TOTAL_FRAMES - 1);
    };

    if (window.location.hash === "#lanterns") {
      snapToLanterns();
    } else {
      updateFromScroll();
    }

    const onHashChange = () => {
      if (window.location.hash === "#lanterns") {
        snapToLanterns();
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    window.addEventListener("hashchange", onHashChange);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("hashchange", onHashChange);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [showBestFrame]);

  // First-arrival 1.8s sequential luminance wave across lanterns I..VI
  useEffect(() => {
    if (isSkyInteractive && !hasPlayedWaveRef.current) {
      hasPlayedWaveRef.current = true;
      setArrivalWaveActive(true);
      const timer = window.setTimeout(() => {
        setArrivalWaveActive(false);
      }, 3100);
      return () => window.clearTimeout(timer);
    }
  }, [isSkyInteractive]);

  // Shift + L calibration mode shortcut at >= 90% scroll
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.shiftKey && e.key.toLowerCase() === "l" && isSkyInteractive) {
        e.preventDefault();
        setCalibrationOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isSkyInteractive]);

  useEffect(() => {
    const prevBg = document.body.style.backgroundColor;
    document.body.style.backgroundColor = "#000000";
    return () => {
      document.body.style.backgroundColor = prevBg;
    };
  }, []);

  const enterStage = useCallback(
    (stage: RomanceStageConfig, coord: NormalizedHotspotCoord) => {
      if (zoomTarget) return;
      setZoomTarget({ slug: stage.slug, x: coord.x, y: coord.y });
      window.setTimeout(() => {
        router.push(`/stage/${stage.slug}`);
      }, 400);
    },
    [router, zoomTarget]
  );

  const handleSkipAnimation = (e: React.MouseEvent) => {
    e.stopPropagation();
    setHasScrolledPastCue(true);
    setScrollProgress(1);
    showBestFrame(LANTERN_TOTAL_FRAMES - 1);
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    window.scrollTo({ top: maxScroll, behavior: "smooth" });
  };

  const navigateWithFade = (href: string) => {
    setZoomTarget({ slug: "the-spark", x: 50, y: 50 });
    window.setTimeout(() => {
      router.push(href);
    }, 360);
  };

  const activeModeKey: "desktop" | "mobile" = calibrationOpen
    ? calibrationProfile
    : isPortrait
      ? "mobile"
      : "desktop";

  const activeStageSlug = !isPortrait
    ? hoveredSlug ?? selectedSlug
    : selectedSlug ?? hoveredSlug;

  const activeStage = useMemo(
    () => ROMANCE_STAGES.find((s) => s.slug === activeStageSlug) ?? null,
    [activeStageSlug]
  );

  const activeCoord = activeStage
    ? calibratedCoords[activeStage.slug][activeModeKey]
    : null;

  const handleStageSurfaceClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (calibrationOpen && stageBoxRef.current) {
      const rect = stageBoxRef.current.getBoundingClientRect();
      const x = Number((((e.clientX - rect.left) / rect.width) * 100).toFixed(2));
      const y = Number((((e.clientY - rect.top) / rect.height) * 100).toFixed(2));
      const clampedX = Math.max(0, Math.min(100, x));
      const clampedY = Math.max(0, Math.min(100, y));

      setCalibratedCoords((prev) => ({
        ...prev,
        [calibrationStageSlug]: {
          ...prev[calibrationStageSlug],
          [calibrationProfile]: {
            ...prev[calibrationStageSlug][calibrationProfile],
            x: clampedX,
            y: clampedY,
          },
        },
      }));
      return;
    }

    setSelectedSlug(null);
  };

  const handleCopyCalibration = async () => {
    const payload = ROMANCE_STAGES.reduce(
      (acc, stage) => {
        acc[stage.slug] = calibratedCoords[stage.slug];
        return acc;
      },
      {} as Record<
        RomanceStageSlug,
        { desktop: NormalizedHotspotCoord; mobile: NormalizedHotspotCoord }
      >
    );
    try {
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      setCopiedConfig(true);
      window.setTimeout(() => setCopiedConfig(false), 1800);
    } catch {
      // Clipboard blocked in non-HTTPS test context
    }
  };

  const currentCalibCoord = calibratedCoords[calibrationStageSlug][calibrationProfile];

  return (
    <div
      className="relative min-h-[280vh] sm:min-h-[320vh] bg-black text-white select-none overflow-x-clip"
      onClick={() => {
        if (!calibrationOpen) setSelectedSlug(null);
      }}
    >
      {/* 400ms Rose-Gold-to-Black Zoom Transition Curtain */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-50 transition-opacity duration-[400ms] ease-out ${
          zoomTarget ? "opacity-100" : "opacity-0"
        }`}
        style={{
          background: zoomTarget
            ? `radial-gradient(circle at ${zoomTarget.x}% ${zoomTarget.y}%, rgba(232, 168, 73, 0.36) 0%, rgba(244, 114, 148, 0.20) 28%, #000000 72%)`
            : "#000000",
          backgroundColor: zoomTarget ? "#000000" : "transparent",
        }}
      />

      {/* Sticky 100dvh Viewport */}
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-black">
        {/* Stage Wrapper: scales cleanly toward clicked lantern during 400ms zoom */}
        <div
          ref={panScrollerRef}
          className={`flex h-full w-full items-center transition-transform duration-[400ms] ease-out ${
            stageW > viewport.w
              ? "overflow-x-auto overflow-y-hidden"
              : "justify-center overflow-hidden"
          }`}
          style={{
            scrollbarWidth: "none",
            transformOrigin: zoomTarget ? `${zoomTarget.x}% ${zoomTarget.y}%` : "50% 50%",
            transform: zoomTarget ? "scale(1.08)" : "scale(1)",
          }}
        >
          <div
            ref={stageBoxRef}
            onClick={handleStageSurfaceClick}
            className="relative shrink-0"
            style={{ width: `${stageW}px`, height: `${stageH}px` }}
          >
            {/* 4K Neural-Reconstructed Background Frame */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={frameUrl(displayFrame)}
              alt="Moonlit night sky with six floating glowing lanterns"
              decoding="sync"
              loading="eager"
              draggable={false}
              className="pointer-events-none block h-full w-full select-none"
            />

            {/* Interactive 6-Stage Lantern Overlay (fades in smoothly >= 90% scroll) */}
            <div
              className={`absolute inset-0 transition-opacity duration-700 ${
                isSkyInteractive ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              {/* Soft 20% Radial Vignette Spotlight on Active Stage */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                style={{
                  opacity: activeCoord && !calibrationOpen ? 1 : 0,
                  background: activeCoord
                    ? `radial-gradient(circle at ${activeCoord.x}% ${activeCoord.y}%, transparent 0%, rgba(0, 0, 0, 0.04) 14%, rgba(0, 0, 0, 0.18) 36%, rgba(0, 0, 0, 0.24) 70%, rgba(0, 0, 0, 0.24) 100%)`
                    : "none",
                }}
              />

              {/* 6 Chronological Foreground Lantern Hotspots */}
              {ROMANCE_STAGES.map((stage, idx) => {
                const coord = calibratedCoords[stage.slug][activeModeKey];
                const isActive = activeStageSlug === stage.slug;
                const haloDiameterPct = coord.radius * 2;
                const placeLeft = coord.x > 55;
                const clampedLabelTop = Math.max(10, Math.min(70, coord.y - 3));

                return (
                  <React.Fragment key={stage.slug}>
                    <button
                      type="button"
                      aria-label={`${stage.numeral}. ${stage.title} — ${stage.subtitle}`}
                      onMouseEnter={() => {
                        if (!isPortrait && !calibrationOpen) setHoveredSlug(stage.slug);
                      }}
                      onMouseLeave={() => {
                        if (!isPortrait && !calibrationOpen) {
                          setHoveredSlug((cur) => (cur === stage.slug ? null : cur));
                        }
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (calibrationOpen) {
                          setCalibrationStageSlug(stage.slug);
                          return;
                        }
                        if (isPortrait) {
                          if (selectedSlug === stage.slug) {
                            enterStage(stage, coord);
                          } else {
                            setSelectedSlug(stage.slug);
                          }
                          return;
                        }
                        enterStage(stage, coord);
                      }}
                      className="group absolute focus:outline-none"
                      style={{
                        left: `${coord.x}%`,
                        top: `${coord.y}%`,
                        width: `${haloDiameterPct}%`,
                        minWidth: "48px",
                        aspectRatio: "1 / 1",
                        transform: "translate(-50%, -50%)",
                        animation: `lantern-float ${stage.floatDurationSec}s ease-in-out infinite`,
                        zIndex: isActive ? 25 : 15,
                      }}
                    >
                      {/* Resting & Hover Warm Rose-Gold Radial Halo */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none block h-full w-full rounded-full transition-all duration-300 ease-out"
                        style={{
                          mixBlendMode: "screen",
                          filter: "blur(6px)",
                          transform: isActive ? "scale(1.42)" : "scale(1)",
                          opacity: isActive ? 0.94 : 0.4,
                          background:
                            "radial-gradient(circle, rgba(255, 240, 200, 0.78) 0%, rgba(232, 168, 73, 0.44) 28%, rgba(244, 114, 148, 0.20) 56%, rgba(244, 114, 148, 0) 80%)",
                        }}
                      />

                      {/* First-Arrival 1.8s Sequential Golden Luminance Wave */}
                      {arrivalWaveActive && !calibrationOpen ? (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 rounded-full"
                          style={{
                            mixBlendMode: "screen",
                            filter: "blur(6px)",
                            background:
                              "radial-gradient(circle, rgba(255, 240, 198, 0.78) 0%, rgba(244, 114, 148, 0.28) 48%, transparent 78%)",
                            animation: `lantern-wave 1.8s ease-in-out ${idx * 220}ms both`,
                          }}
                        />
                      ) : null}

                      {/* Calibration Crosshair Ring */}
                      {calibrationOpen ? (
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none absolute inset-0 flex items-center justify-center rounded-full border ${
                            calibrationStageSlug === stage.slug
                              ? "border-[#E8A849] bg-[#E8A849]/15"
                              : "border-[#B89352]/45"
                          }`}
                        >
                          <span className="font-serif text-xs font-semibold text-[#F7F3EB] drop-shadow">
                            {stage.numeral}
                          </span>
                        </span>
                      ) : null}
                    </button>

                    {/* Desktop Boxless Editorial Hover Typography Beside Lantern */}
                    {!isPortrait && isActive && !calibrationOpen ? (
                      <div
                        className="pointer-events-none absolute z-30 w-56 transition-opacity duration-300"
                        style={{
                          top: `${clampedLabelTop}%`,
                          ...(placeLeft
                            ? { right: `calc(100% - ${coord.x}% + 5.2%)`, textAlign: "right" }
                            : { left: `calc(${coord.x}% + 5.2%)`, textAlign: "left" }),
                        }}
                      >
                        <p className="font-sans text-[10px] font-medium uppercase tracking-[0.26em] text-[#F4A2B0] drop-shadow-[0_1px_4px_rgba(0,0,0,0.98)]">
                          {stage.numeral} · {stage.title}
                        </p>
                        <p className="mt-1 font-serif text-xl italic leading-snug text-[#FFF5F7] drop-shadow-[0_2px_8px_rgba(0,0,0,0.98)]">
                          {stage.subtitle}
                        </p>
                        <div
                          className={`my-2 h-px w-20 bg-[#E8A849]/75 ${
                            placeLeft ? "ml-auto" : "mr-auto"
                          }`}
                        />
                        <span className="font-serif text-xs tracking-[0.18em] text-[#E8A849] drop-shadow-[0_1px_4px_rgba(0,0,0,0.98)]">
                          Enter →
                        </span>
                      </div>
                    ) : null}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </div>

        {/* Minimal Skip Animation Editorial Trigger (< 90% scroll) */}
        {!isSkyInteractive ? (
          <button
            type="button"
            onClick={handleSkipAnimation}
            className="pointer-events-auto fixed right-4 top-4 z-30 inline-flex min-h-[40px] items-center border-b border-white/50 bg-black/80 px-3.5 py-2 font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-white backdrop-blur-sm transition-colors hover:border-[#F5D68A] hover:text-[#F5D68A] sm:right-6 sm:top-6"
          >
            Skip Animation →
          </button>
        ) : null}

        {/* Clear Editorial Cue to Click/Tap Lanterns (>= 90% scroll) */}
        {isSkyInteractive && !calibrationOpen && (!isPortrait || !activeStage) ? (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-x-4 top-4 z-30 mx-auto max-w-lg text-center sm:top-6"
          >
            <p className="inline-block rounded-full bg-black/45 px-3.5 py-1 font-sans text-[10px] font-medium uppercase tracking-[0.22em] text-white/95 backdrop-blur-[2px] sm:bg-transparent sm:px-0 sm:py-0 sm:text-xs sm:tracking-[0.26em] sm:drop-shadow-[0_2px_10px_rgba(0,0,0,1)]">
              {isPortrait
                ? "Tap a lantern or jump I–VI below"
                : "Hover or click any lantern to begin your story"}
            </p>
            <div className="mx-auto mt-1.5 h-px w-20 bg-[#E8A849]/75" />
          </div>
        ) : null}

        {/* Mobile Touch Upper Sky Margin Chapter Cue (strictly above moon/couple) */}
        {isSkyInteractive && isPortrait && activeStage && !calibrationOpen ? (
          <div
            className="pointer-events-auto fixed inset-x-5 top-4 z-30 mx-auto max-w-xs rounded-sm bg-black/55 px-4 py-2.5 text-center backdrop-blur-sm transition-opacity duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="font-sans text-[10px] uppercase tracking-[0.26em] text-[#F4A2B0]">
              {activeStage.numeral} · {activeStage.title}
            </p>
            <p className="mt-0.5 font-serif text-lg italic text-[#FFF5F7]">
              {activeStage.subtitle}
            </p>
            <div className="mx-auto my-2 h-px w-20 bg-[#E8A849]/70" />
            <button
              type="button"
              onClick={() => enterStage(activeStage, activeCoord ?? activeStage.coordinates.mobile)}
              className="inline-flex min-h-[38px] items-center px-3 font-serif text-xs tracking-[0.18em] text-[#E8A849] underline decoration-[#E8A849]/50 underline-offset-4 hover:text-white"
            >
              Enter Chapter →
            </button>
          </div>
        ) : null}

        {/* Mobile Portrait Quick Chapter Bar (I..VI) to reach off-screen left/right sky lanterns */}
        {isSkyInteractive && isPortrait && !calibrationOpen ? (
          <nav
            aria-label="Sky Chapters I to VI"
            onClick={(e) => e.stopPropagation()}
            className="pointer-events-auto fixed inset-x-4 bottom-12 z-30 mx-auto flex max-w-sm items-center justify-between gap-1 rounded-full border border-white/15 bg-black/75 px-2 py-1 backdrop-blur-sm"
          >
            {ROMANCE_STAGES.map((stage) => {
              const active = activeStageSlug === stage.slug;
              return (
                <button
                  key={stage.slug}
                  type="button"
                  onClick={() => {
                    const coord = calibratedCoords[stage.slug].mobile;
                    setSelectedSlug(stage.slug);
                    const scroller = panScrollerRef.current;
                    if (scroller && stageW > viewport.w) {
                      const targetLeft = Math.max(
                        0,
                        Math.min(
                          stageW - viewport.w,
                          (coord.x / 100) * stageW - viewport.w / 2
                        )
                      );
                      scroller.scrollTo({ left: targetLeft, behavior: "smooth" });
                    }
                  }}
                  aria-label={`Focus Chapter ${stage.numeral}: ${stage.title}`}
                  className={`flex min-h-[34px] flex-1 items-center justify-center rounded-full font-serif text-xs tracking-wider transition-colors ${
                    active
                      ? "bg-[#9F1239] font-semibold text-[#FFF0F3] ring-1 ring-[#E8A849]/70"
                      : "text-white/80 hover:text-[#E8A849]"
                  }`}
                >
                  {stage.numeral}
                </button>
              );
            })}
          </nav>
        ) : null}

        {/* Initial Minimal Scroll Cue (< 90% scroll, before user scrolls) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-black/75 via-black/30 to-transparent pb-5 pt-12 transition-opacity duration-500 ${
            hasScrolledPastCue || isSkyInteractive ? "opacity-0" : "opacity-100"
          }`}
        >
          <div className="flex flex-col items-center gap-2">
            <span className="font-sans text-[10px] font-medium uppercase tracking-[0.3em] text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
              Scroll
            </span>
            <div className="h-[34px] w-px bg-[#E8A849]" />
          </div>
        </div>

        {/* High-Contrast Whisper-Quiet Utility Footer (>= 90% scroll) */}
        {isSkyInteractive && !calibrationOpen ? (
          <footer
            className="pointer-events-auto fixed inset-x-0 bottom-0 z-30 flex items-center justify-center gap-3.5 bg-gradient-to-t from-black/95 via-black/75 to-transparent px-4 pb-3.5 pt-8 text-center sm:pb-5"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveModal("secret-link")}
              className="font-serif text-xs font-medium tracking-[0.06em] text-white/95 drop-shadow-[0_1px_6px_rgba(0,0,0,1)] transition-colors hover:text-[#F4A2B0] sm:text-sm"
            >
              Open a Secret Link
            </button>
            <span aria-hidden="true" className="text-xs text-white/55">
              ·
            </span>
            <button
              type="button"
              onClick={() => setActiveModal("privacy")}
              className="font-serif text-xs font-medium tracking-[0.06em] text-white/95 drop-shadow-[0_1px_6px_rgba(0,0,0,1)] transition-colors hover:text-[#F4A2B0] sm:text-sm"
            >
              Privacy: Nothing Saved
            </button>
          </footer>
        ) : null}

        {/* Shift + L Built-In Lantern Calibration Toolbar */}
        {isSkyInteractive && calibrationOpen ? (
          <div
            className="pointer-events-auto fixed bottom-4 left-4 z-40 w-[min(390px,calc(100vw-2rem))] border border-white/25 bg-black/95 p-4 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#B89352]/25 pb-2">
              <span className="font-sans text-[10px] uppercase tracking-[0.22em] text-[#E8A849]">
                Lantern Calibration (Shift+L)
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setCalibrationProfile((p) => (p === "desktop" ? "mobile" : "desktop"))
                  }
                  className="font-mono text-[10px] uppercase tracking-wider text-[#B89352] underline underline-offset-4 hover:text-[#F7F3EB]"
                >
                  {calibrationProfile}
                </button>
                <button
                  type="button"
                  onClick={() => setCalibrationOpen(false)}
                  className="font-mono text-[10px] uppercase text-[#F7F3EB]/70 hover:text-[#F7F3EB]"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="mt-2.5 flex items-center justify-between gap-1">
              {ROMANCE_STAGES.map((stage) => (
                <button
                  key={stage.slug}
                  type="button"
                  onClick={() => setCalibrationStageSlug(stage.slug)}
                  className={`flex-1 border py-1 font-serif text-xs transition-colors ${
                    calibrationStageSlug === stage.slug
                      ? "border-[#E8A849] bg-[#E8A849]/20 text-[#F7F3EB]"
                      : "border-[#B89352]/30 text-[#B89352] hover:border-[#B89352]"
                  }`}
                >
                  {stage.numeral}
                </button>
              ))}
            </div>

            <p className="mt-2.5 font-mono text-[11px] text-[#F7F3EB]/80">
              Click sky to place {calibrationStageSlug}: x={currentCalibCoord.x}%, y=
              {currentCalibCoord.y}%
            </p>

            <div className="mt-2 flex items-center gap-3">
              <label
                htmlFor="calib-radius"
                className="font-mono text-[10px] uppercase tracking-wider text-[#B89352]"
              >
                Radius {currentCalibCoord.radius}%
              </label>
              <input
                id="calib-radius"
                type="range"
                min={2}
                max={12}
                step={0.1}
                value={currentCalibCoord.radius}
                onChange={(e) => {
                  const r = Number(e.target.value);
                  setCalibratedCoords((prev) => ({
                    ...prev,
                    [calibrationStageSlug]: {
                      ...prev[calibrationStageSlug],
                      [calibrationProfile]: {
                        ...prev[calibrationStageSlug][calibrationProfile],
                        radius: r,
                      },
                    },
                  }));
                }}
                className="flex-1 accent-[#E8A849]"
              />
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-[#B89352]/25 pt-2.5">
              <span className="font-mono text-[10px] text-[#B89352]/80">
                src/data/romanceStages.ts JSON
              </span>
              <button
                type="button"
                onClick={handleCopyCalibration}
                className="border border-[#B89352] bg-[#1C1917] px-3 py-1 font-mono text-[11px] text-[#E8A849] hover:bg-[#7F1D1D] hover:text-[#F7F3EB]"
              >
                {copiedConfig ? "Copied!" : "Copy Config"}
              </button>
            </div>
          </div>
        ) : null}
      </div>

      <StemModals
        activeModal={activeModal}
        onClose={() => setActiveModal(null)}
        onNavigateWithFade={navigateWithFade}
      />
    </div>
  );
}
