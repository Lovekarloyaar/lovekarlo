export type RoseHotspotId =
  | "center"
  | "petal-1"
  | "petal-2"
  | "petal-3"
  | "petal-4"
  | "petal-5"
  | "petal-6"
  | "stem";

export interface RoseHotspot {
  id: RoseHotspotId;
  label: string;
  title: string;
  description: string;
  tintHex: string;
  available: boolean;
  href: string;
  marginSide: "left" | "right" | "top";
  pathD: string;
}

export const ROSE_VIEWBOX = {
  width: 720,
  height: 1280,
};

export const ROSE_CENTER_COORDS = {
  x: 368,
  y: 578,
};

export const ROSE_STEM_VEIN_D = "M 386 896 C 388 1008, 389 1142, 391 1272";

/**
 * Seamless non-gapped hotspot polygons calibrated to rose_060.webp (720x1280).
 * Every petal + golden center tiles the full rose head cleanly with zero dead zones.
 */
export const ROSE_HOTSPOTS: RoseHotspot[] = [
  {
    id: "center",
    label: "Golden Center",
    title: 'The "Our First" Storyteller',
    description:
      "Turn five real memories into a book page, vintage gazette, or keepsake postcard.",
    tintHex: "#E5B85B",
    available: true,
    href: "/studio?tool=first-memory&theme=wine-noir",
    marginSide: "top",
    pathD:
      "M 366 474 L 434 494 L 466 558 L 444 634 L 382 668 L 314 648 L 278 584 L 298 508 Z",
  },
  {
    id: "petal-1",
    label: "Top-Left Petal",
    title: 'The Letter & "Open When" Desk',
    description:
      "Honest love letters or multi-envelope Open When packs in English, Hinglish, or Urdu.",
    tintHex: "#D8B878",
    available: true,
    href: "/studio?tool=love-letter&theme=wine-noir",
    marginSide: "left",
    pathD:
      "M 366 346 L 284 342 L 194 368 L 138 432 L 138 518 L 236 544 L 298 508 L 366 474 Z",
  },
  {
    id: "petal-2",
    label: "Top-Right Petal",
    title: "₹100 Stamp-Paper Apology Affidavit",
    description:
      "Deadpan Indian non-judicial apology deeds with funny penalties, witnessed by Chai.",
    tintHex: "#E8DFD1",
    available: true,
    href: "/studio?tool=date-affidavit&subMode=apology-affidavit&theme=wine-noir",
    marginSide: "right",
    pathD:
      "M 366 346 L 446 322 L 534 358 L 598 438 L 614 522 L 520 550 L 434 494 L 366 474 Z",
  },
  {
    id: "petal-3",
    label: "Mid-Left Petal",
    title: "Custom Date Calendar Builder",
    description:
      "Printable date checklists with 60+ swappable Indian date ideas by budget and vibe.",
    tintHex: "#D98A3C",
    available: true,
    href: "/studio?tool=date-affidavit&subMode=date-calendar&theme=wine-noir",
    marginSide: "left",
    pathD:
      "M 138 486 L 46 492 L 18 570 L 34 662 L 134 714 L 252 708 L 314 648 L 278 584 L 236 544 Z",
  },
  {
    id: "petal-4",
    label: "Mid-Right Petal",
    title: "Custom Couple Coupon Book",
    description:
      "Heirloom redeemable vouchers for 2 AM Maggi, phone-off Sundays, and movie vetoes.",
    tintHex: "#E6A4B4",
    available: true,
    href: "/studio?tool=coupon-book&theme=wine-noir",
    marginSide: "right",
    pathD:
      "M 614 504 L 686 524 L 708 614 L 690 704 L 604 742 L 486 716 L 444 634 L 466 558 L 520 550 Z",
  },
  {
    id: "petal-5",
    label: "Bottom-Left Petal",
    title: "Relationship Timeline Poster",
    description:
      "Every city, late-night coffee, and inside joke mapped onto an archival print.",
    tintHex: "#B87344",
    available: true,
    href: "/studio?tool=timeline-poster&theme=wine-noir",
    marginSide: "left",
    pathD:
      "M 34 662 L 12 770 L 36 868 L 146 926 L 274 934 L 360 886 L 382 668 L 314 648 L 252 708 L 134 714 Z",
  },
  {
    id: "petal-6",
    label: "Bottom-Right Petal",
    title: "25 Questions Over Coffee",
    description:
      "75+ sharp Indian conversation cards and a printable 3×3 coffee-date pocket deck.",
    tintHex: "#E03C52",
    available: true,
    href: "/studio?tool=coffee-questions&theme=wine-noir",
    marginSide: "right",
    pathD:
      "M 690 704 L 712 790 L 694 888 L 608 948 L 486 950 L 398 892 L 382 668 L 444 634 L 486 716 L 604 742 Z",
  },
  {
    id: "stem",
    label: "Rose Stem",
    title: "Love Karlo Archive & Utilities",
    description: "Browse sample keepsakes, open a secret link, or read our privacy promise.",
    tintHex: "#7FA86A",
    available: true,
    href: "/",
    marginSide: "right",
    pathD:
      "M 358 892 L 364 1044 L 302 1094 L 366 1126 L 372 1276 L 414 1276 L 408 1128 L 466 1096 L 408 1044 L 412 892 Z",
  },
];
