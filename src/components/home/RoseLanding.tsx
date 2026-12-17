"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ROSE_CENTER_COORDS,
  ROSE_HOTSPOTS,
  ROSE_STEM_VEIN_D,
  ROSE_VIEWBOX,
  type RoseHotspot,
  type RoseHotspotId,
} from "@/data/roseHotspots";
import StemModals, { type StemModalKind } from "@/components/home/StemModals";

const TOTAL_FRAMES = 60;
const BLOOM_SCROLL_END = 0.85;

function frameUrl(index: number): string {
  const num = String(Math.min(TOTAL_FRAMES, Math.max(1, index + 1))).padStart(3, "0");
  return `/frames/rose_${num}.webp`;
}

const STEM_MENU_ITEMS: Array<{ label: string; modal: StemModalKind }> = [
  { label: "Sample Keepsakes", modal: "samples" },
  { label: "Open a Secret Link", modal: "secret-link" },
  { label: "Privacy: Nothing Saved", modal: "privacy" },
  { label: "About Love Karlo", modal: "about" },
];

export default function RoseLanding() {
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const framesRef = useRef<Array<HTMLImageElement | null>>(
    Array.from({ length: TOTAL_FRAMES }, () => null)
  );
  const currentFrameRef = useRef<number>(0);

  const [firstFrameReady, setFirstFrameReady] = useState(false);
  const [allFramesReady, setAllFramesReady] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [hasScrolledPastCue, setHasScrolledPastCue] = useState(false);

  const [hoveredId, setHoveredId] = useState<RoseHotspotId | null>(null);
  const [lockedId, setLockedId] = useState<RoseHotspotId | null>(null);
  const [stemMenuOpen, setStemMenuOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<StemModalKind>(null);
  const [discoverWaveIds, setDiscoverWaveIds] = useState<RoseHotspotId[]>([]);
  const hasPlayedWaveRef = useRef(false);
  const [isFadingOut, setIsFadingOut] = useState(false);

  // Hidden Shift+D Calibration Tool State
  const [calibOpen, setCalibOpen] = useState(false);
  const [calibTarget, setCalibTarget] = useState<RoseHotspotId>("petal-1");
  const [calibPoints, setCalibPoints] = useState<Array<{ x: number; y: number }>>([]);
  const [cursorCoords, setCursorCoords] = useState<{ x: number; y: number } | null>(null);
  const [calibCopied, setCalibCopied] = useState(false);

  const drawFrame = useCallback((idx: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let img = framesRef.current[idx];
    if (!img) {
      for (let delta = 1; delta < TOTAL_FRAMES; delta++) {
        if (idx - delta >= 0 && framesRef.current[idx - delta]) {
          img = framesRef.current[idx - delta];
          break;
        }
        if (idx + delta < TOTAL_FRAMES && framesRef.current[idx + delta]) {
          img = framesRef.current[idx + delta];
          break;
        }
      }
    }
    if (!img) return;

    ctx.clearRect(0, 0, ROSE_VIEWBOX.width, ROSE_VIEWBOX.height);
    ctx.drawImage(img, 0, 0, ROSE_VIEWBOX.width, ROSE_VIEWBOX.height);
  }, []);

  useEffect(() => {
    let cancelled = false;
    let loadedCount = 0;

    const firstImg = new Image();
    firstImg.src = frameUrl(0);
    firstImg.onload = () => {
      if (cancelled) return;
      framesRef.current[0] = firstImg;
      loadedCount += 1;
      setFirstFrameReady(true);
      drawFrame(currentFrameRef.current);

      for (let i = 1; i < TOTAL_FRAMES; i++) {
        const img = new Image();
        img.src = frameUrl(i);
        img.onload = () => {
          if (cancelled) return;
          framesRef.current[i] = img;
          loadedCount += 1;
          if (i === currentFrameRef.current) {
            drawFrame(i);
          }
          if (loadedCount >= TOTAL_FRAMES) {
            setAllFramesReady(true);
          }
        };
      }
    };

    return () => {
      cancelled = true;
    };
  }, [drawFrame]);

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

      const bloomRatio = Math.min(1, progress / BLOOM_SCROLL_END);
      const nextFrame = Math.round(bloomRatio * (TOTAL_FRAMES - 1));
      if (nextFrame !== currentFrameRef.current) {
        currentFrameRef.current = nextFrame;
        drawFrame(nextFrame);
      }

      if (progress < BLOOM_SCROLL_END) {
        setHoveredId(null);
        setLockedId(null);
        setStemMenuOpen(false);
      }
    };

    const onScroll = () => {
      if (!scheduled) {
        scheduled = true;
        rafId = window.requestAnimationFrame(updateFromScroll);
      }
    };

    updateFromScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [drawFrame]);

  useEffect(() => {
    if (scrollProgress >= BLOOM_SCROLL_END && !hasPlayedWaveRef.current) {
      hasPlayedWaveRef.current = true;
      const t1 = window.setTimeout(() => setDiscoverWaveIds(["petal-1", "petal-4"]), 100);
      const t2 = window.setTimeout(() => setDiscoverWaveIds(["petal-2", "petal-5", "stem"]), 550);
      const t3 = window.setTimeout(() => setDiscoverWaveIds([]), 1600);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
        window.clearTimeout(t3);
      };
    }
  }, [scrollProgress]);

  useEffect(() => {
    const prevBg = document.body.style.backgroundColor;
    document.body.style.backgroundColor = "#000000";
    return () => {
      document.body.style.backgroundColor = prevBg;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.shiftKey && (e.key === "D" || e.key === "d")) {
        e.preventDefault();
        setCalibOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const bloomInteractive = scrollProgress >= BLOOM_SCROLL_END || calibOpen;
  const activeHotspotId = lockedId ?? hoveredId;
  const activeHotspot: RoseHotspot | null = useMemo(
    () => ROSE_HOTSPOTS.find((h) => h.id === activeHotspotId) ?? null,
    [activeHotspotId]
  );

  const navigateWithFade = (href: string) => {
    setIsFadingOut(true);
    window.setTimeout(() => {
      router.push(href);
    }, 400);
  };

  const handleHotspotClick = (hotspot: RoseHotspot, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!bloomInteractive || calibOpen) return;

    if (hotspot.id === "stem") {
      setStemMenuOpen((prev) => !prev);
      setLockedId(null);
      return;
    }

    setStemMenuOpen(false);

    const isTouchLike =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(hover: none)").matches;

    if (isTouchLike && lockedId !== hotspot.id) {
      setLockedId(hotspot.id);
      return;
    }

    navigateWithFade(hotspot.href);
  };

  const getSvgCoords = (e: React.MouseEvent<SVGSVGElement>): { x: number; y: number } | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    const x = Math.round(((e.clientX - rect.left) / rect.width) * ROSE_VIEWBOX.width);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * ROSE_VIEWBOX.height);
    return {
      x: Math.max(0, Math.min(ROSE_VIEWBOX.width, x)),
      y: Math.max(0, Math.min(ROSE_VIEWBOX.height, y)),
    };
  };

  const calibPathD = useMemo(() => {
    if (calibPoints.length === 0) return "";
    const cmds = calibPoints.map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x} ${pt.y}`);
    return `${cmds.join(" ")} Z`;
  }, [calibPoints]);

  const handleCopyCalib = async () => {
    if (!calibPathD) return;
    try {
      await navigator.clipboard.writeText(`/* ${calibTarget} */ d="${calibPathD}"`);
      setCalibCopied(true);
      setTimeout(() => setCalibCopied(false), 1800);
    } catch {
      setCalibCopied(false);
    }
  };

  return (
    <div
      className="relative min-h-[300vh] bg-black text-[#F8F1ED] select-none"
      onClick={() => {
        if (!calibOpen) {
          setLockedId(null);
          setStemMenuOpen(false);
        }
      }}
    >
      {/* 400ms Smooth Black-to-Studio Transition Curtain */}
      <div
        className={`pointer-events-none fixed inset-0 z-50 bg-black transition-opacity duration-[400ms] ${
          isFadingOut ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Sticky 100dvh Rose Stage */}
      <div className="sticky top-0 flex h-[100dvh] w-full items-center justify-center overflow-hidden bg-black">
        {/* Mobile Top Floating Description (empty margin above rose) */}
        {bloomInteractive && activeHotspot && activeHotspot.id !== "stem" ? (
          <div
            className="pointer-events-auto absolute inset-x-6 top-5 z-30 text-center md:hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-serif text-xl font-medium tracking-tight text-[#F8F1ED]">
              {activeHotspot.title}
            </h2>
            <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-[#F8F1ED]/70">
              {activeHotspot.description}
            </p>
            <button
              type="button"
              onClick={() => navigateWithFade(activeHotspot.href)}
              className="mt-2.5 inline-block rounded-full border border-gold/60 bg-wine/80 px-4 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-gold-bright"
            >
              Open Desk →
            </button>
          </div>
        ) : null}

        {/* Desktop Floating Description in Left / Right Negative Space */}
        {bloomInteractive && activeHotspot && activeHotspot.id !== "stem" ? (
          <div
            className={`pointer-events-none absolute z-20 hidden max-w-[265px] md:block ${
              activeHotspot.marginSide === "left"
                ? "left-8 lg:left-16 top-1/2 -translate-y-1/2 text-left"
                : activeHotspot.marginSide === "right"
                  ? "right-8 lg:right-16 top-1/2 -translate-y-1/2 text-right"
                  : "top-8 left-1/2 -translate-x-1/2 text-center max-w-md"
            }`}
          >
            <p className="font-serif text-2xl font-medium leading-snug text-[#F8F1ED] lg:text-[26px]">
              {activeHotspot.title}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#F8F1ED]/65">
              {activeHotspot.description}
            </p>
            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#B89352]">
              Click petal to enter →
            </p>
          </div>
        ) : null}

        {/* Rose 9:16 Stage with Radial Edge Mask */}
        <div
          className="relative aspect-[9/16] h-[88dvh] max-h-[960px] max-w-[94vw]"
          style={{
            maskImage:
              "radial-gradient(ellipse 68% 72% at 50% 50%, black 65%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 68% 72% at 50% 50%, black 65%, transparent 100%)",
          }}
        >
          <canvas
            ref={canvasRef}
            width={ROSE_VIEWBOX.width}
            height={ROSE_VIEWBOX.height}
            className={`h-full w-full transition-opacity duration-500 ${
              firstFrameReady ? "opacity-100" : "opacity-0"
            } ${firstFrameReady && !allFramesReady ? "animate-pulse" : ""}`}
          />

          {/* Interactive SVG Overlay */}
          <svg
            ref={svgRef}
            viewBox={`0 0 ${ROSE_VIEWBOX.width} ${ROSE_VIEWBOX.height}`}
            preserveAspectRatio="xMidYMid meet"
            onMouseMove={(e) => {
              if (calibOpen) setCursorCoords(getSvgCoords(e));
            }}
            onClick={(e) => {
              if (calibOpen) {
                e.stopPropagation();
                const pt = getSvgCoords(e);
                if (pt) setCalibPoints((prev) => [...prev, pt]);
              }
            }}
            className={`absolute inset-0 h-full w-full ${
              bloomInteractive ? "pointer-events-auto" : "pointer-events-none"
            } ${calibOpen ? "cursor-crosshair" : ""}`}
          >
            <defs>
              <radialGradient id="centerWarmHalo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#E5B85B" stopOpacity="0.85" />
                <stop offset="60%" stopColor="#E5B85B" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#E5B85B" stopOpacity="0" />
              </radialGradient>
            </defs>

            {(activeHotspotId === "center" || discoverWaveIds.includes("center")) &&
            bloomInteractive ? (
              <circle
                cx={ROSE_CENTER_COORDS.x}
                cy={ROSE_CENTER_COORDS.y}
                r="88"
                fill="url(#centerWarmHalo)"
                style={{ mixBlendMode: "screen", pointerEvents: "none" }}
              />
            ) : null}

            {ROSE_HOTSPOTS.map((hotspot) => {
              const isStem = hotspot.id === "stem";
              const isHighlighted =
                activeHotspotId === hotspot.id ||
                discoverWaveIds.includes(hotspot.id) ||
                (isStem && stemMenuOpen);

              if (isStem) {
                return (
                  <g key={hotspot.id}>
                    <path
                      d={hotspot.pathD}
                      pointerEvents="all"
                      fill={isHighlighted ? "rgba(127, 168, 106, 0.28)" : "transparent"}
                      stroke={isHighlighted ? "#B89352" : "transparent"}
                      strokeWidth={isHighlighted ? 2 : 0}
                      strokeOpacity={isHighlighted ? 0.65 : 0}
                      style={{
                        mixBlendMode: "screen",
                        transition: "fill 250ms ease, stroke 250ms ease",
                        cursor: bloomInteractive ? "pointer" : "default",
                      }}
                      onMouseEnter={() => bloomInteractive && setHoveredId("stem")}
                      onMouseLeave={() => setHoveredId((cur) => (cur === "stem" ? null : cur))}
                      onClick={(e) => handleHotspotClick(hotspot, e)}
                    />
                    {isHighlighted && bloomInteractive ? (
                      <path
                        d={ROSE_STEM_VEIN_D}
                        fill="none"
                        stroke="#D8B878"
                        strokeWidth="2.5"
                        strokeOpacity="0.72"
                        style={{ pointerEvents: "none" }}
                      />
                    ) : null}
                  </g>
                );
              }

              return (
                <path
                  key={hotspot.id}
                  d={hotspot.pathD}
                  pointerEvents="all"
                  fill={isHighlighted ? hotspot.tintHex : "transparent"}
                  stroke={calibOpen ? "#B89352" : isHighlighted ? hotspot.tintHex : "transparent"}
                  strokeOpacity={calibOpen ? 0.85 : isHighlighted ? 0.35 : 0}
                  strokeWidth={calibOpen ? 1.5 : isHighlighted ? 1.5 : 0}
                  strokeDasharray={calibOpen ? "4 3" : undefined}
                  style={{
                    mixBlendMode: "color",
                    transition: "fill 250ms ease, stroke 250ms ease",
                    cursor: bloomInteractive ? "pointer" : "default",
                  }}
                  onMouseEnter={() => bloomInteractive && setHoveredId(hotspot.id)}
                  onMouseLeave={() =>
                    setHoveredId((cur) => (cur === hotspot.id ? null : cur))
                  }
                  onClick={(e) => handleHotspotClick(hotspot, e)}
                />
              );
            })}

            {calibOpen && calibPoints.length > 0 ? (
              <g style={{ pointerEvents: "none" }}>
                <path
                  d={calibPathD}
                  fill="rgba(184, 147, 82, 0.22)"
                  stroke="#E5B85B"
                  strokeWidth="2"
                />
                {calibPoints.map((pt, i) => (
                  <circle key={i} cx={pt.x} cy={pt.y} r="4.5" fill="#E5B85B" />
                ))}
              </g>
            ) : null}
          </svg>

          {/* Horizontal Text-Only Stem Menu (branches off stem around 82%-88% height) */}
          {bloomInteractive && stemMenuOpen && !calibOpen ? (
            <div
              className="absolute left-[54%] top-[81%] z-30 flex flex-col gap-2 sm:top-[82%]"
              onClick={(e) => e.stopPropagation()}
            >
              {STEM_MENU_ITEMS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    setStemMenuOpen(false);
                    setActiveModal(item.modal);
                  }}
                  className="group flex items-center gap-2.5 text-left"
                >
                  <span className="h-px w-6 bg-[#B89352]/80 transition-all group-hover:w-10 group-hover:bg-[#E5B85B]" />
                  <span className="whitespace-nowrap font-serif text-sm tracking-wide text-[#F8F1ED]/90 transition-colors group-hover:text-[#E5B85B] sm:text-base">
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Silent Scroll Cue: 1px x 44px muted-gold hairline at bottom center */}
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed bottom-6 left-1/2 -translate-x-1/2 transition-opacity duration-500 ${
            hasScrolledPastCue ? "opacity-0" : "opacity-100"
          }`}
        >
          <div className="h-[44px] w-px bg-[#B89352] animate-pulse" />
        </div>
      </div>

      {/* Shift + D Calibration Dev HUD */}
      {calibOpen ? (
        <div
          className="fixed left-4 top-4 z-50 w-72 rounded-sm border border-gold/60 bg-black/95 p-3.5 text-xs text-[#F8F1ED] shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-widest text-gold">
              Rose Path Calibrator
            </span>
            <button
              type="button"
              onClick={() => setCalibOpen(false)}
              className="text-[11px] text-[#F8F1ED]/60 hover:text-[#F8F1ED]"
            >
              Esc / Shift+D
            </button>
          </div>

          <select
            value={calibTarget}
            onChange={(e) => setCalibTarget(e.target.value as RoseHotspotId)}
            className="mb-2 w-full rounded-sm border border-gold/40 bg-black px-2 py-1 font-mono text-xs text-[#F8F1ED]"
          >
            {ROSE_HOTSPOTS.map((h) => (
              <option key={h.id} value={h.id}>
                {h.id} ({h.label})
              </option>
            ))}
          </select>

          <p className="mb-2 font-mono text-[11px] text-[#F8F1ED]/70">
            Cursor: {cursorCoords ? `${cursorCoords.x}, ${cursorCoords.y}` : "hover rose"} •{" "}
            {calibPoints.length} pts
          </p>

          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setCalibPoints((prev) => prev.slice(0, -1))}
              className="flex-1 rounded-sm border border-[#F8F1ED]/20 py-1 text-[11px] hover:border-gold"
            >
              Undo
            </button>
            <button
              type="button"
              onClick={() => setCalibPoints([])}
              className="flex-1 rounded-sm border border-[#F8F1ED]/20 py-1 text-[11px] hover:border-gold"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={handleCopyCalib}
              className="flex-1 rounded-sm bg-gold py-1 text-[11px] font-semibold text-black"
            >
              {calibCopied ? "Copied!" : "Copy d"}
            </button>
          </div>
        </div>
      ) : null}

      {/* Stem Modals */}
      <StemModals
        activeModal={activeModal}
        onClose={() => setActiveModal(null)}
        onNavigateWithFade={navigateWithFade}
      />
    </div>
  );
}
