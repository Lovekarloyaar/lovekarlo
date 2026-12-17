import { describe, expect, it } from "vitest";
import {
  FORMAT_LABELS,
  PAPER_THEME_META,
  STAGE_LABELS,
  TOOL_META,
  VOICE_LABELS,
  type StationeryFormat,
  type ToolId,
} from "@/types/lovekarlo";

describe("Love Karlo core type metadata", () => {
  it("defines all fifteen tools, twenty-two stationery formats, and four paper themes", () => {
    const tools: ToolId[] = [
      "first-memory",
      "love-letter",
      "date-affidavit",
      "coupon-book",
      "timeline-poster",
      "coffee-questions",
      "mental-load",
      "appreciation-audit",
      "spark-playbook",
      "coop-dates",
      "mixtape-card",
      "retro-frame",
      "alignment-pact",
      "guess-card",
      "heirloom-memento",
    ];
    expect(Object.keys(TOOL_META)).toEqual(tools);

    const mappedFormats = Object.values(TOOL_META).flatMap((meta) =>
      meta.formats.map((f) => f.id)
    );
    const allFormats = Object.keys(FORMAT_LABELS) as StationeryFormat[];

    expect(mappedFormats.sort()).toEqual(allFormats.sort());
    expect(Object.keys(PAPER_THEME_META)).toEqual([
      "wine-noir",
      "obsidian-gold",
      "crimson-velvet",
      "ivory-parchment",
    ]);
    expect(Object.keys(STAGE_LABELS)).toHaveLength(5);
    expect(Object.keys(VOICE_LABELS)).toHaveLength(4);
  });
});
