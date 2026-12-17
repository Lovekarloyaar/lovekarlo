import { GENERATION_COUPONS, GENERATION_PROFILES } from "@/data/generationPresets";
import { buildDefaultCoupons } from "@/data/couponPresets";
import type {
  CouponItem,
  GenerationVibe,
  RelationshipStage,
  StudioInputsState,
  ToolId,
  VoiceStyle,
} from "@/types/lovekarlo";

export const TOOL_REACTIVE_FIELDS: Record<
  ToolId,
  Array<keyof StudioInputsState>
> = {
  "first-memory": [
    "milestone",
    "placeAndTime",
    "visualDetail",
    "tinyMoment",
    "insideJoke",
  ],
  "love-letter": [
    "moodPreset",
    "letterPackMode",
    "letterLength",
    "recentMemory",
    "occasionOrTrigger",
    "appreciateOne",
    "appreciateTwo",
  ],
  "date-affidavit": [
    "subMode",
    "budgetTier",
    "calendarSpan",
    "dateMode",
    "cityVibe",
    "sharedInterests",
    "whatMessedUp",
    "funnyPenalty",
    "effectiveDate",
    "witnessName",
  ],
  "coupon-book": ["couponCount", "couponInsideJokes"],
  // Title/years update poster header in place without wiping edited milestone cards
  "timeline-poster": [],
  "coffee-questions": ["questionDeck", "questionCueOne", "questionCueTwo"],
  "mental-load": ["mentalLoadFocus"],
  "appreciation-audit": ["appreciationFocus"],
  "spark-playbook": ["sparkFocus", "cityVibe"],
  "coop-dates": ["coopActivityFocus", "cityVibe"],
  "mixtape-card": ["blueprintPreset", "blueprintFocus", "cityVibe"],
  "retro-frame": ["blueprintPreset", "blueprintFocus", "cityVibe"],
  "alignment-pact": ["blueprintPreset", "blueprintFocus", "cityVibe"],
  "guess-card": ["blueprintPreset", "blueprintFocus", "secretBluffIndex"],
  "heirloom-memento": ["blueprintPreset", "blueprintFocus", "cityVibe"],
};

export function hasReactiveOptionChanged(
  prev: StudioInputsState,
  next: StudioInputsState,
  keys: Array<keyof StudioInputsState>
): boolean {
  return keys.some((key) => prev[key] !== next[key]);
}

const STAGE_COUPON_BANK: Record<
  RelationshipStage,
  Array<{ title: string; finePrint: string }>
> = {
  crush: [
    {
      title: "Two-Hour Unhurried Chai Pass",
      finePrint: "Zero checking watches or pretending to rush to another plan.",
    },
    {
      title: "Shared Earphone Walk Request",
      finePrint: "One playlist track picked by you while walking an extra metro stop.",
    },
    {
      title: "Zero-Awkwardness Meme Bailout",
      finePrint: "Redeem whenever a group hangout gets stiff and we need an exit excuse.",
    },
    {
      title: "First-Slice Dessert Courtesy",
      finePrint: "Automatic right to the crispest brownie edge or extra scoop.",
    },
  ],
  arranged: [
    {
      title: "Zero-Biodata Honest Coffee",
      finePrint: "Families wait outside; inside this hour only real unfiltered stories count.",
    },
    {
      title: "Awkward Family Question Rescue",
      finePrint: "Flash one eyebrows-up signal and I smoothly redirect the living room chat.",
    },
    {
      title: "Unscripted Night Ice Cream Walk",
      finePrint: "Slip out past bedtime politely just for ten minutes of fresh air and kulfi.",
    },
    {
      title: "Polite Call Overrun Exemption",
      finePrint: "Valid for turning a quick 10-minute catch-up into a 90-minute laugh.",
    },
  ],
  dating: [
    {
      title: "Veto Any Weekend Movie Plan",
      finePrint: "Instant override with butter popcorn and zero groaning about spoilers.",
    },
    {
      title: "Guilt-Free Late Night Drive",
      finePrint: "Full aux control down empty avenues with windows rolled halfway down.",
    },
    {
      title: "Pause-Any-Argument Rain Hug",
      finePrint: "Dissolves stubborn ego within thirty seconds flat, zero follow-up scorekeeping.",
    },
    {
      title: "Surprise Chai At Your Door",
      finePrint: "Good for one rainy weekday evening when patience with traffic hits zero.",
    },
  ],
  "long-distance": [
    {
      title: "11:30 PM Video Call Priority",
      finePrint: "No sleepy muttering—full attention with tea ready on both screens.",
    },
    {
      title: "Same-Night Movie Sync Watch",
      finePrint: "Press play on '3, 2, 1' together even across two different cities.",
    },
    {
      title: "Surprise Food Courier Drop",
      finePrint: "Your favourite comfort meal ordered straight to your door on rough days.",
    },
    {
      title: "Real Postcard / Parcel Pass",
      finePrint: "Physical envelope with handwritten lines—zero courier delays allowed.",
    },
  ],
  married: [
    {
      title: "Total Zero-Chores Sunday Pact",
      finePrint: "No dishes, no errands, no folding laundry—full couch lounging granted.",
    },
    {
      title: "20-Minute Uninterrupted Champi",
      finePrint: "Warm oil, quiet playlist, zero phone scrolling while on duty.",
    },
    {
      title: "Skip Both Family Events Free Pass",
      finePrint: "I handle every polite excuse so we stay home ordering hot biryani.",
    },
    {
      title: "Breakfast & Adrak Chai In Bed",
      finePrint: "Delivered before 9 AM on any day of your choosing without teasing.",
    },
  ],
};

const VOICE_COUPON_SUFFIX: Record<VoiceStyle, string> = {
  "clean-english": "",
  "natural-hinglish": "Dil se, bina kisi nakhre ke.",
  "poetic-urdu": "Baa-adab waada — patthar ki lakeer.",
  "witty-banter": "Warning: sighing voids coupon warranty.",
};

/**
 * Combines generation flavour, relationship stage vouchers, and voice nuance
 * while keeping total count exact (6 or 8) and codes formatted consistently.
 */
export function buildStageCouponPool(
  stage: RelationshipStage,
  generation?: GenerationVibe,
  voice: VoiceStyle = "natural-hinglish",
  count: 6 | 8 = 6
): CouponItem[] {
  const eraPool = generation ? GENERATION_COUPONS[generation] : [];
  const defaultPool = buildDefaultCoupons(count);
  const stagePool = STAGE_COUPON_BANK[stage];

  const base: CouponItem[] =
    generation && eraPool.length > 0
      ? [...eraPool.slice(0, count), ...defaultPool.slice(eraPool.length, count)]
      : defaultPool;

  const suffix = VOICE_COUPON_SUFFIX[voice];

  return base.slice(0, count).map((item, idx) => {
    let chosenTitle = item.title;
    let chosenFinePrint = item.finePrint;

    // Keep index 0 & 1 faithful to active generation headline coupons;
    // weave stage-specific coupons cleanly across indices 2..5 (or higher for dating override).
    if (stage !== "dating" && idx >= 2 && idx - 2 < stagePool.length) {
      const st = stagePool[idx - 2];
      chosenTitle = st.title;
      chosenFinePrint = st.finePrint;
    }

    const combinedPrint = suffix
      ? `${chosenFinePrint.replace(/[.]+$/, "")}. ${suffix}`
      : chosenFinePrint;

    return {
      id: `coupon-${idx + 1}`,
      code: `NO. ${String(idx + 1).padStart(2, "0")}`,
      title: chosenTitle,
      finePrint: combinedPrint,
    };
  });
}

const STAGE_AFFIDAVIT_ALIBI: Record<RelationshipStage, string> = {
  crush:
    "All alibis citing 'waiting ten minutes so I would not seem too eager' or 'overthinking the punctuation' stand formally struck from the record.",
  arranged:
    "Excuses involving 'polite family tea ran long' or 'uncle asked about mutual relatives' are ruled inadmissible before this bench.",
  dating:
    "No weak alibis citing 'low battery', 'network issue', or 'I was literally typing a reply' shall be accepted.",
  "long-distance":
    "No technical excuses citing 'Wi-Fi buffering', 'fell asleep on mute', or 'time-zone maths' shall absolve the Deponent.",
  married:
    "Counter-claims blaming 'the cricket match went to the last over' or 'thought you handled groceries' stand dismissed with costs.",
};

/**
 * Builds voice-, stage-, and generation-tuned affidavit courtroom clauses.
 * Strictly avoids sentimental banned phrasing ("heart", "soulmate", etc.).
 */
export function buildAffidavitVoiceClauses(args: {
  deponent: string;
  recipient: string;
  messedUpClause: string;
  penalty: string;
  witness: string;
  voice: VoiceStyle;
  stage: RelationshipStage;
  generation?: GenerationVibe;
}): {
  openings: string[];
  defenses: string[];
  restitutions: string[];
  postscripts: string[];
} {
  const {
    deponent,
    recipient,
    messedUpClause,
    penalty,
    witness,
    voice,
    stage,
    generation,
  } = args;

  const genProfile = generation ? GENERATION_PROFILES[generation] : null;
  const stageDefense = STAGE_AFFIDAVIT_ALIBI[stage];

  const byVoice: Record<
    VoiceStyle,
    {
      openings: string[];
      extraDefense: string;
      restitutions: string[];
      postscripts: string[];
    }
  > = {
    "clean-english": {
      openings: [
        `I, ${deponent}, being of sound mind and demonstrably questionable timing, solemnly confess on oath that ${messedUpClause}.`,
        `KNOW ALL BY THESE PRESENTS that ${deponent} hereby pleads guilty without bail to the charge that ${messedUpClause}.`,
        `IN THE BENCH OF GOOD GRACE, ${deponent} waives cross-examination and records plainly before ${recipient} that ${messedUpClause}.`,
      ],
      extraDefense: `Prior pleas of 'I closed my eyes for just five minutes' stand void ab initio.`,
      restitutions: [
        `In full and cheerful restitution, I bind myself unconditionally to ${penalty}, deliverable upon demand without sighing.`,
        `As binding peace settlement, ${deponent} shall execute ${penalty}, failing which extra dessert interest accrues.`,
        `To settle out of court cleanly, I commit to ${penalty}, enforceable immediately at ${recipient}'s discretion.`,
      ],
      postscripts: [
        `P.S. Witnessed by ${witness}, who inspected the evidence and recommended immediate peace talks.`,
        `P.S. ${witness} declined to testify for the defence.`,
        `P.S. Stamp duty paid in full; ego surrendered voluntarily.`,
      ],
    },
    "natural-hinglish": {
      openings: [
        `Main, ${deponent}, poore hosh-o-hawaas mein ${recipient} ki Adalat-e-Chai ke saamne qubool karta hoon ki ${messedUpClause}.`,
        `Bina kisi lawyer aur bina kisi nakhre ke, ${deponent} apni galti maanta hai ki ${messedUpClause}.`,
        `Sachaai yeh hai—koi bahana nahi chalega—${deponent} ne sach mein gadbad ki jab ${messedUpClause}.`,
      ],
      extraDefense: `Purane filmy excuses jaise 'phone silent par tha' ya 'traffic mein atak gaya' raddi ki tokri mein daale jaate hain.`,
      restitutions: [
        `Harjaane ke taur par ${deponent} turant ${penalty} poora karega—bina munh banaye aur bina kisi chik-chik ke.`,
        `Sulh-nama ki shart yeh hai ki ${penalty} bina deri ke ${recipient} ke hawaale kiya jaayega.`,
        `Maafi qubool hone tak ${deponent} hasi-khushi ${penalty} nibhane ka paaband rahega.`,
      ],
      postscripts: [
        `P.S. Gawah: ${witness}, jinhone ek minute mein faisla ${recipient} ke haq mein suna diya.`,
        `P.S. ${witness} ne bhi maana ki is baar galti bilkul pakki hai.`,
        `P.S. Stamp paper ₹100 ka hai, par shanti anmol hai.`,
      ],
    },
    "poetic-urdu": {
      openings: [
        `Ba-adalat-e-Ishq, ${deponent} sar jhuka kar ${recipient} ke huzoor apni khata tasleem karta hai ki ${messedUpClause}.`,
        `Na koi ujr, na koi safai—aaj qalam se likh kar maante hain ki ${messedUpClause}.`,
        `Tehzeeb ka taqaza yahi hai ki ${deponent} khule lafzon mein qubool kare ki ${messedUpClause}.`,
      ],
      extraDefense: `Waqt ki kami ya ghalat-fehmi jaise kisi bhi kamzor bahaane ko is adalat mein jagah nahi milegi.`,
      restitutions: [
        `Kaffare ke taur par ${deponent} apni marzi se ${penalty} pesh karne ka paband hai—jab bhi farmaayein.`,
        `Is sulh ke baad ${penalty} bilkul waqt par aur muskurahat ke saath ada kiya jaayega.`,
        `Aainda aisi bhool na ho is liye ${deponent} baa-adab ${penalty} ka waada likhta hai.`,
      ],
      postscripts: [
        `P.S. Gawah-e-waqt: ${witness}, jo is baa-adab maafi ke gawah hain.`,
        `P.S. ${witness} ki maujoodgi mein yeh razeenama likha gaya.`,
        `P.S. Nazaakat se pesh hai—ab muskurane ki ijaazat dijiye.`,
      ],
    },
    "witty-banter": {
      openings: [
        `EXHIBITS A–Z confirm ${deponent} had one job and still pulled a plot twist before ${recipient}: ${messedUpClause}.`,
        `NO BAIL APPLICATION FILED: ${deponent} stands caught red-handed on the record that ${messedUpClause}.`,
        `EMERGENCY ROAST WAIVED: ${deponent} skips all dramatic monologues and admits cleanly that ${messedUpClause}.`,
      ],
      extraDefense: `Bringing up unrelated moments from two years ago to dodge blame is an automatic red card.`,
      restitutions: [
        `Strict court penalty: ${deponent} owes ${penalty} ASAP—and forfeits eye-roll privileges for 72 hours.`,
        `Sentence passed without mercy: ${penalty}, delivered with zero sulking and extra charm.`,
        `Settlement deal: complete ${penalty} before Sunday midnight or face indefinite meme humiliation.`,
      ],
      postscripts: [
        `P.S. Cross-examined by ${witness}, who laughed out loud and sided cleanly with ${recipient}.`,
        `P.S. ${witness} refused to post bail for ${deponent}.`,
        `P.S. Worth every rupee of the ₹100 stamp if it buys peace by dinner.`,
      ],
    },
  };

  const selected = byVoice[voice];
  let genOpening: string | null = null;
  if (generation === "80s-ashiq") {
    genOpening =
      voice === "poetic-urdu"
        ? `Huzoor, mohabbat ki is adalat mein haazir hokar main, ${deponent}, ${recipient} ke saamne baa-adab yeh bhool qubool karta hoon — ${messedUpClause}.`
        : `With courtly sincerity before ${recipient}, ${deponent} records plainly without evasion — ${messedUpClause}.`;
  } else if (generation === "gen-z") {
    genOpening = `No cap and zero ego — ${deponent} owns up cleanly before ${recipient}: ${messedUpClause}.`;
  } else if (generation === "millennial" && genProfile) {
    genOpening = `${genProfile.affidavitOpeningPrefix} ${deponent} records without bail before ${recipient}: ${messedUpClause}.`;
  }

  const openings = genOpening ? [genOpening, ...selected.openings] : selected.openings;

  const defenses = genProfile
    ? [genProfile.affidavitDefense, stageDefense, selected.extraDefense]
    : [stageDefense, selected.extraDefense];

  return {
    openings,
    defenses,
    restitutions: selected.restitutions,
    postscripts: selected.postscripts,
  };
}

/**
 * Infuses active voice bridge, relationship stage nuance, and optional custom trigger
 * into Mood-preset Open When / Single letters so toggling any selector updates letter copy.
 */
export function applyVoiceAndStageToLetterParagraphs(
  baseParagraphs: string[],
  args: {
    voice: VoiceStyle;
    stage: RelationshipStage;
    generation?: GenerationVibe;
    occasion?: string;
    bridge: string;
    stageNote: string;
    isPackFirst?: boolean;
    includeFull?: boolean;
  }
): string[] {
  const {
    voice,
    stage,
    generation,
    occasion,
    bridge,
    stageNote,
    isPackFirst,
    includeFull,
  } = args;

  const cleaned = [...baseParagraphs];
  const trimmedOccasion = (occasion ?? "").trim();
  const isCustomOccasion =
    trimmedOccasion.length > 0 &&
    !/^(Open When You Need A Breather|After Our First Unhurried Coffee|Open When You've Had A Long Tuesday)$/i.test(
      trimmedOccasion
    );

  // Always reflect selected generation tagline gently when voice/era aligns
  if (generation && (isPackFirst || includeFull)) {
    const shouldShowTagline =
      !(generation === "80s-ashiq" && voice === "clean-english");
    const tagline = GENERATION_PROFILES[generation].letterTagline;
    if (shouldShowTagline && !cleaned.some((p) => p.includes(tagline.slice(0, 24)))) {
      cleaned.unshift(tagline);
    }
  }

  // Weave custom occasion smoothly into opening paragraph
  if (isCustomOccasion && cleaned[0] && !cleaned[0].toLowerCase().includes(trimmedOccasion.toLowerCase())) {
    const occasionPrefix =
      voice === "poetic-urdu"
        ? `Yeh khas paigham '${trimmedOccasion}' ke lamhe ke liye likha hai — `
        : voice === "natural-hinglish"
          ? `Specially '${trimmedOccasion}' ke liye yeh note likha hai — `
          : voice === "witty-banter"
            ? `Filed specifically under '${trimmedOccasion}': `
            : `Written specially for "${trimmedOccasion}": `;
    cleaned[0] = `${occasionPrefix}${cleaned[0]}`;
  }

  // Inject distinct voice bridge + stage nuance cleanly so Tone/Stage changes are unmistakable
  const alreadyHasStage = cleaned.some((p) => p.includes(stageNote.slice(0, 20)));
  if (!alreadyHasStage && cleaned.length > 0) {
    if (includeFull) {
      cleaned.push(`${bridge} ${stageNote}`);
    } else if (cleaned.length > 1) {
      cleaned[cleaned.length - 1] = `${cleaned[cleaned.length - 1]} ${bridge}`;
    } else {
      cleaned[0] = `${cleaned[0]} ${stageNote}`;
    }
  }

  if (stage === "long-distance" && includeFull && !cleaned.join(" ").toLowerCase().includes("city")) {
    cleaned.push("Same moonlight on two different rooftops—only waiting for the next ticket home.");
  }

  return cleaned;
}
