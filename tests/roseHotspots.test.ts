import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  LANTERN_HOTSPOTS,
  LANTERN_TOTAL_FRAMES,
  LANTERN_VIEWBOX,
} from "@/data/lanternHotspots";

describe("Lantern landing hotspots and 90-frame sequence", () => {
  it("maps all 7 lanterns within 1280x720 viewBox to live product desks", () => {
    expect(LANTERN_VIEWBOX).toEqual({ width: 1280, height: 720 });
    expect(LANTERN_HOTSPOTS).toHaveLength(7);

    for (const lantern of LANTERN_HOTSPOTS) {
      expect(lantern.cx).toBeGreaterThan(0);
      expect(lantern.cx).toBeLessThan(LANTERN_VIEWBOX.width);
      expect(lantern.cy).toBeGreaterThan(0);
      expect(lantern.cy).toBeLessThan(LANTERN_VIEWBOX.height);
      expect(lantern.href.startsWith("/studio?tool=")).toBe(true);
    }

    expect(LANTERN_HOTSPOTS.map((l) => l.href)).toEqual([
      "/studio?tool=first-memory&theme=wine-noir",
      "/studio?tool=love-letter&theme=wine-noir",
      "/studio?tool=date-affidavit&subMode=apology-affidavit&theme=wine-noir",
      "/studio?tool=date-affidavit&subMode=date-calendar&theme=wine-noir",
      "/studio?tool=coupon-book&theme=wine-noir",
      "/studio?tool=timeline-poster&theme=wine-noir",
      "/studio?tool=coffee-questions&theme=wine-noir",
    ]);
  });

  it("includes all 90 lantern WebP frames on disk", () => {
    const framesDir = path.resolve(process.cwd(), "public/frames");
    expect(fs.existsSync(path.join(framesDir, "lantern_001.webp"))).toBe(true);
    expect(fs.existsSync(path.join(framesDir, "lantern_090.webp"))).toBe(true);
    const files = fs.readdirSync(framesDir).filter((f) => f.startsWith("lantern_") && f.endsWith(".webp"));
    expect(files).toHaveLength(LANTERN_TOTAL_FRAMES);
  });
});
