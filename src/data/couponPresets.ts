import type { CouponItem } from "@/types/lovekarlo";

export const QUICK_PICK_COUPONS: Array<{ title: string; finePrint: string }> = [
  {
    title: "2 AM Maggi & Kishore Kumar Songs",
    finePrint: "Garama-garam butter Maggi made with pure pyaar—zero complaints about late-night dishes.",
  },
  {
    title: "Shah Rukh Arms-Open Sunday Hugs",
    finePrint: "Four phone-off hours dedicated solely to us, warm chai, and zero outside drama.",
  },
  {
    title: "Veto Any Movie Pick (DDLJ Allowed)",
    finePrint: "Instant override on Friday cinema—you pick the rom-com, I bring the samosas and tears.",
  },
  {
    title: "Midnight Kulfi / Cutting Chai Run",
    finePrint: "Valid in chappals even in winter—pyaar ka matlab hai bed chhod kar kulfi laana.",
  },
  {
    title: "Monsoon Long Drive — Your Arijit Playlist",
    finePrint: "Windows cracked for rain breeze, full AUX raj, and singing every romantic chorus together.",
  },
  {
    title: "Champi & Back Rub After Long Days",
    finePrint: "Twenty quiet minutes of pure sukoon while the rest of the world fades out.",
  },
  {
    title: "Bhaag Jao With Me (Skip One Plan)",
    finePrint: "Skip any dull family/work obligation together—instant excuse provided, momo date instead.",
  },
  {
    title: "Subah Ki Chai & Breakfast in Bed",
    finePrint: "Adrak chai & crispy toast served with a morning forehead kiss—dil se, hamesha.",
  },
];

export function buildDefaultCoupons(count: 6 | 8 = 6): CouponItem[] {
  return QUICK_PICK_COUPONS.slice(0, count).map((item, idx) => ({
    id: `coupon-${idx + 1}`,
    code: `NO. ${String(idx + 1).padStart(2, "0")}`,
    title: item.title,
    finePrint: item.finePrint,
  }));
}
