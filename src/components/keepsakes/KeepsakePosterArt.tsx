"use client";

import React from "react";
import type {
  AffidavitSubMode,
  BlueprintPresetId,
  ToolId,
} from "@/types/lovekarlo";
import { getPosterTheme } from "./posterThemes";

function buildLeftScrim(bgHex: string): string {
  // Parse #RRGGBB so the left editorial column stays crisp over any photo width
  const hex = bgHex.replace("#", "");
  const r = Number.parseInt(hex.slice(0, 2), 16);
  const g = Number.parseInt(hex.slice(2, 4), 16);
  const b = Number.parseInt(hex.slice(4, 6), 16);
  return `linear-gradient(90deg, rgba(${r},${g},${b},0.98) 0%, rgba(${r},${g},${b},0.95) 38%, rgba(${r},${g},${b},0.82) 52%, rgba(${r},${g},${b},0.34) 66%, rgba(${r},${g},${b},0) 82%)`;
}

export default function KeepsakePosterArt({
  keepsakeId,
  tool,
  subMode,
  presetKey,
}: {
  keepsakeId: string;
  tool: ToolId;
  subMode?: AffidavitSubMode;
  presetKey?: BlueprintPresetId;
}) {
  const theme = getPosterTheme(tool, subMode, presetKey);
  const scrimCss = buildLeftScrim(theme.bgHex);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 select-none overflow-hidden"
    >
      <img
        src={`/posters/${keepsakeId}.webp`}
        alt=""
        decoding="async"
        className="h-full w-full object-cover object-right transition-transform duration-300 ease-out group-hover:scale-[1.03]"
      />
      <div className="absolute inset-0" style={{ background: scrimCss }} />
    </div>
  );
}
