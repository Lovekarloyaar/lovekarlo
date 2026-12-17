export type LanternHotspotId =
  | "lantern-1"
  | "lantern-2"
  | "lantern-3"
  | "lantern-4"
  | "lantern-5"
  | "lantern-6"
  | "lantern-7";

export interface LanternHotspot {
  id: LanternHotspotId;
  label: string;
  tag: string;
  title: string;
  description: string;
  href: string;
  sampleHref?: string;
  cx: number;
  cy: number;
  hitRadius: number;
  glowColor: string;
}

export const LANTERN_VIEWBOX = {
  width: 1280,
  height: 720,
};

export const LANTERN_TOTAL_FRAMES = 90;

/**
 * Pixel-calibrated sky lantern coordinates from lantern_090.webp (1280x720).
 */
export const LANTERN_HOTSPOTS: LanternHotspot[] = [
  {
    id: "lantern-1",
    label: "Large Left Lantern",
    tag: "Memory Keepsake",
    title: 'The "Our First" Storyteller',
    description:
      "Turn five real memories—a yellow kurta, spilled cold coffee, or a missed train—into a book page, vintage gazette, or postcard.",
    href: "/studio?tool=first-memory&theme=wine-noir",
    sampleHref: "/studio?tool=first-memory&sample=monsoon-first-meeting&theme=wine-noir",
    cx: 313,
    cy: 240,
    hitRadius: 52,
    glowColor: "#E5B85B",
  },
  {
    id: "lantern-2",
    label: "Moon-Right Lantern",
    tag: "Letters & Open When",
    title: 'The Letter & "Open When" Desk',
    description:
      "Honest love letters or multi-envelope Open When packs in Clean English, Natural Hinglish, Poetic Urdu, or Witty Banter.",
    href: "/studio?tool=love-letter&theme=wine-noir",
    sampleHref: "/studio?tool=love-letter&sample=arranged-coffee&theme=wine-noir",
    cx: 639,
    cy: 126,
    hitRadius: 44,
    glowColor: "#F5D08A",
  },
  {
    id: "lantern-3",
    label: "Right Pillar Lantern",
    tag: "Playful Legal Deed",
    title: "₹100 Stamp-Paper Apology Affidavit",
    description:
      "Mock vintage Indian non-judicial apology deeds with funny restitution penalties—witnessed by Chai.",
    href: "/studio?tool=date-affidavit&subMode=apology-affidavit&theme=wine-noir",
    sampleHref: "/studio?tool=date-affidavit&sample=stamp-paper-apology&theme=wine-noir",
    cx: 715,
    cy: 236,
    hitRadius: 44,
    glowColor: "#F0D9B5",
  },
  {
    id: "lantern-4",
    label: "Upper-Right Mid Lantern",
    tag: "Date Planner",
    title: "Custom Date Calendar Builder",
    description:
      "Printable 4-week or 12-month date checklists backed by 60+ swappable Indian date ideas across ₹0, ₹500, and ₹2000+.",
    href: "/studio?tool=date-affidavit&subMode=date-calendar&theme=wine-noir",
    cx: 759,
    cy: 101,
    hitRadius: 42,
    glowColor: "#E69B56",
  },
  {
    id: "lantern-5",
    label: "Center Courtyard Lantern",
    tag: "Gift Vouchers",
    title: "Custom Couple Coupon Book",
    description:
      "6 or 8 heirloom letterpress tickets—2 AM Maggi, phone-off Sundays, movie vetoes—with tap-to-redeem stamps.",
    href: "/studio?tool=coupon-book&theme=wine-noir",
    cx: 549,
    cy: 281,
    hitRadius: 40,
    glowColor: "#E6A4B4",
  },
  {
    id: "lantern-6",
    label: "Upper Far-Right Lantern",
    tag: "Archival Print",
    title: "Relationship Timeline Poster",
    description:
      "Map your cities, dates, and inside jokes onto Gold Thread, Minimalist Metro Map, or Swiss Archival Index.",
    href: "/studio?tool=timeline-poster&theme=wine-noir",
    cx: 955,
    cy: 60,
    hitRadius: 44,
    glowColor: "#D98A3C",
  },
  {
    id: "lantern-7",
    label: "Mid-Far-Right Lantern",
    tag: "Conversation Deck",
    title: "25 Questions Over Coffee",
    description:
      "75+ sharp Indian conversation cards in Live 3D Table Mode plus a printable 3×3 coffee-date pocket deck.",
    href: "/studio?tool=coffee-questions&theme=wine-noir",
    cx: 886,
    cy: 217,
    hitRadius: 42,
    glowColor: "#E03C52",
  },
];
