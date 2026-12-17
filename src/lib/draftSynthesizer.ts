import {
  STAGE_LABELS,
  type AffidavitMeta,
  type AppreciationEntry,
  type CalendarItem,
  type CoffeeQuestion,
  type CoopActivityItem,
  type CouponItem,
  type DraftContent,
  type GenerationVibe,
  type KeepsakeCardData,
  type LetterPackItem,
  type MentalLoadDuty,
  type SparkPromptCard,
  type StudioInputsState,
  type TimelineMilestone,
  type VoiceStyle,
} from "@/types/lovekarlo";
import { ERA_FORM_CONFIG, getEraToolDefaults } from "@/data/eraCatalog";
import { isBlueprintTool, resolveBlueprint } from "@/data/keepsakeBlueprints";
import { assertAntiCringe } from "@/lib/promptEngine";
import { INDIAN_DATE_IDEAS } from "@/data/indianDateIdeas";
import { buildDefaultCoupons } from "@/data/couponPresets";
import { DEFAULT_TIMELINE_MILESTONES } from "@/lib/samples";
import { COFFEE_QUESTIONS } from "@/data/coffeeQuestions";
import {
  GENERATION_PROFILES,
  buildGenerationDatesPool,
  buildStageAdaptedMilestones,
  styleQuestionsForGeneration,
} from "@/data/generationPresets";
import {
  applyVoiceAndStageToLetterParagraphs,
  buildAffidavitVoiceClauses,
  buildStageCouponPool,
} from "@/lib/personalizationHelpers";
import {
  ISHQ_MOOD_PRESETS,
  getMoodForStage,
  type IshqMoodId,
} from "@/data/ishqMoods";

function getGenerationContext(inputs: StudioInputsState): {
  gen: GenerationVibe;
  profile: (typeof GENERATION_PROFILES)[GenerationVibe];
} | null {
  if (!inputs.generation) return null;
  return {
    gen: inputs.generation,
    profile: GENERATION_PROFILES[inputs.generation],
  };
}

export interface GeneratedArtifact {
  draft: DraftContent;
  calendarItems: CalendarItem[];
  affidavitMeta: AffidavitMeta;
  coupons?: CouponItem[];
  milestones?: TimelineMilestone[];
  letterPack?: LetterPackItem[];
  questions?: CoffeeQuestion[];
  mentalLoadDuties?: MentalLoadDuty[];
  appreciationEntries?: AppreciationEntry[];
  sparkCards?: SparkPromptCard[];
  coopActivities?: CoopActivityItem[];
  keepsakeCardData?: KeepsakeCardData;
  songWhisper?: string;
}

function clean(value: string | undefined, fallback: string): string {
  const trimmed = (value ?? "").trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

const PROPER_NOUN_PREFIXES =
  /^(Prateek|Pritam|Kishore|Lata|Arijit|Anuv|Sector|Marine|Bandstand|Indiranagar|Lodhi|Blue|Third|Delhi|Mumbai|Bengaluru|Lucknow|Jaipur|Chai|Spotify|Bollywood|Dilwale|Jab|Chandni|Veer)\b/;

function lowerFirst(text: string): string {
  if (!text) return text;
  if (/^[A-Z]{2,}/.test(text) || PROPER_NOUN_PREFIXES.test(text)) return text;
  if (/^First\s+[A-Z]/.test(text)) {
    return text.replace(/\b[A-Z][a-z]+/g, (word) => word.toLowerCase());
  }
  return text.charAt(0).toLowerCase() + text.slice(1);
}

function formatAppreciationClause(raw: string, fallback: string): string {
  const text = clean(raw, fallback).replace(/[.]+$/, "");
  if (/^(you|how|the way|when|that)\b/i.test(text)) {
    return lowerFirst(text);
  }
  return `the way ${lowerFirst(text)}`;
}

function formatMessedUpClause(raw: string, fallback: string): string {
  const text = clean(raw, fallback).replace(/[.]+$/, "");
  if (/^(i\b|i'|that i\b)/i.test(text)) {
    return lowerFirst(text.replace(/^that\s+/i, ""));
  }
  if (
    /^(we|you|my|our|main|maine|mujhe|mujhse|hum|humne)\b/i.test(text) ||
    /\b(mein|gayi|gaya|paaya|paayi|khabar|bhool|galti|waada|shaam|intezar|intezaar|nahi|tha|thi|hain|hoon)\b/i.test(
      text
    )
  ) {
    return lowerFirst(text);
  }
  return `I ${lowerFirst(text)}`;
}

function voiceAnchor(
  voice: VoiceStyle,
  variant: number,
  generation?: GenerationVibe
): {
  opener: string;
  bridge: string;
  closing: string;
} {
  if (generation === "gen-z") {
    if (voice === "witty-banter") {
      return {
        opener: [
          "Full honesty, zero filter (try not to blush):",
          "Plot twist neither of us planned—",
          "No rehearsed lines, just straight facts:",
        ][variant % 3],
        bridge: [
          "Everyone else tries too hard to seem chill, meanwhile hanging out with you felt effortless from minute one.",
          "Somehow our terrible jokes and chaotic tangents felt steadier than anyone else's highlight reel.",
          "Zero awkward silences, zero guessing games—that ease is honestly rare.",
        ][variant % 3],
        closing: [
          "Still your favourite distraction,",
          "Always ready for an iced coffee rematch,",
          "All green flags, no cap,",
        ][variant % 3],
      };
    }
    if (voice === "clean-english") {
      return {
        opener: [
          "To be completely straightforward from the start,",
          "Without dressing it up in dramatic lines,",
          "If I put it as plainly as I actually feel it,",
        ][variant % 3],
        bridge: [
          "Nobody else turns an ordinary weekday coffee into the calmest hour of the week like you do.",
          "Zero mixed signals, zero overthinking—just genuine ease across the table.",
          "Every small habit you carry quietly sets the whole bar higher.",
        ][variant % 3],
        closing: [
          "In your corner always,",
          "Grateful for how steady this feels,",
          "With quiet certainty,",
        ][variant % 3],
      };
    }
    if (voice === "poetic-urdu") {
      return {
        opener: [
          "Shor ke is daur mein ek khamosh sach kehna tha—",
          "Chand alfaaz dil ki taraf se, bina kisi takalluf ke:",
          "Kuch lamhe lafzon se zyada sukoon de jaate hain—",
        ][variant % 3],
        bridge: [
          "Is tez bhaagti duniya mein bhi aapka saath ek thehrav jaisa mehsoos hota hai.",
          "Khamoshi bhi aapke saath guftagu jaisi lagti hai — yahi asli sukoon hai.",
          "Nazaakat aur saadgi ka jo rang aap mein hai, woh har daur se aage hai.",
        ][variant % 3],
        closing: [
          "Teh-e-dil se aapke saath,",
          "Hamesha khush-aamadid,",
          "Dil ke kareeb, hamesha,",
        ][variant % 3],
      };
    }
    return {
      opener: [
        "Sach bataun, bina kisi show-off ke woh sabse real pal tha—",
        "Honestly, zero mixed signals from the very first minute—",
        "Sidhi si baat bolni thi—",
      ][variant % 3],
      bridge: [
        "Duniya bhar ke filters ek taraf, aur tumhare saath woh bina stress wali comfort ek taraf.",
        "Baatein itni aasaani se flow huin ki ghadi dekhne ka khayal hi nahi aaya.",
        "Chhoti si hangout thi, par usi shaam laga ki haan—yeh apna insaan hai.",
      ][variant % 3],
      closing: [
        "Always choosing us cleanly,",
        "Agle iced-coffee hangout ke intezaar mein,",
        "With quiet care and full honesty,",
      ][variant % 3],
    };
  }

  switch (voice) {
    case "natural-hinglish":
      return {
        opener: [
          "Sach bataun, kuch kuch hota hai jab bhi tum paas aate ho—",
          "Honestly yaar, bilkul kisi Imtiaz Ali film ka scene lagta hai—",
          "Dil se ek baat bolni thi—",
        ][variant % 3],
        bridge: [
          "Agar mohabbat kisi film mein milti hai, toh woh wala pal mera sabse favourite scene hai.",
          "Tum paas aaye, yun muskuraaye—aur us din ke baad se har gaana sirf tumhare naam lagne laga.",
          "Chhoti si baat thi, par sach toh yeh hai ki nazar wahi pe ruk gayi.",
        ][variant % 3],
        closing: [
          "Tumhaara apna (hamesha wala),",
          "Agli chai aur long drive ke intezaar mein,",
          "Pyaar aur beshumar sukoon ke saath,",
        ][variant % 3],
      };
    case "poetic-urdu":
      return {
        opener: [
          "Tere bina zindagi se koi shikwa toh nahi, par tere saath har pal jannat se kam bhi nahi—",
          "Chaandni raaton ki guftagu ke naam:",
          "Kuch is tarah teri yaad dil mein bas gayi—",
        ][variant % 3],
        bridge: [
          "Us ek lamhe mein saari duniya tham si gayi aur har shayari sach lagne lagi.",
          "Hazaron chehron ki bheed mein bhi nigahein bas tumhe hi dhoondhti hain.",
          "Ek hi khwahish hai is dil ki—har shaam tumhaare saath dhal jaaye.",
        ][variant % 3],
        closing: [
          "Sirf tumhaari mohabbat mein,",
          "Har janam tumhaara,",
          "Dil ki gehraaiyon se,",
        ][variant % 3],
      };
    case "witty-banter":
      return {
        opener: [
          "Filmy confession incoming (warning: blush mat karna):",
          "Like Raj once waited for Simran to 'palat', main bhi bas wahi khada tha—",
          "Pure Bollywood hero/heroine drama ahead—",
        ][variant % 3],
        bridge: [
          "Jab We Met waali Geet bhi shayad itni filmy nahi hoti jitna dil tumhare peeche pagla gaya hai.",
          "Main apni favourite hoon—par sach kahun, us din ke baad se tum mere favourite ban gaye.",
          "Nok-jhok roz hogi, par haath chhodne ka option is kahani mein hai hi nahi.",
        ][variant % 3],
        closing: [
          "Tera permanent romantic co-star,",
          "Always ready for one more filmy rain walk,",
          "Dil churaane ke jurm mein tumhara,",
        ][variant % 3],
      };
    case "clean-english":
    default:
      return {
        opener: [
          "Like an old-school Hindi love story come to life,",
          "Right out of a monsoon romance scene,",
          "Every classic love song suddenly makes complete sense:",
        ][variant % 3],
        bridge: [
          "In that one quiet moment, half the city faded out—just chaandni, laughter, and you.",
          "They say in movies that if someone truly loves you, they turn back once—I never stopped looking.",
          "No poet could have scripted that memory more beautifully than the way you smiled.",
        ][variant % 3],
        closing: [
          "Yours in every season,",
          "With all my love and a little filmy magic,",
          "Always choosing you,",
        ][variant % 3],
      };
  }
}

function stageToneNote(inputs: StudioInputsState): string {
  const { stage, voice, stageSlug, longDistanceContext, generation } = inputs;
  const is80sUrdu = generation === "80s-ashiq" && voice === "poetic-urdu";
  const is80sEnglish = generation === "80s-ashiq" && voice === "clean-english";
  const isGenZ = generation === "gen-z";

  if (stageSlug === "the-spark") {
    if (is80sUrdu) return "Pehli nazar ka jaadu hai yeh — nigahein mili aur shayari khud ba-khud utar aayi.";
    if (is80sEnglish) return "One unhurried glance across the room felt quieter and more memorable than any speech.";
    if (isGenZ) return "Zero awkwardness from minute one—already looking forward to our next iced-coffee catch-up.";
    return voice === "poetic-urdu"
      ? "Pehli nazar ka jaadu hai yeh—nigahein mili aur shayari khud likh gayi."
      : "That rare instant chemistry—already counting down to our next unhurried coffee.";
  }
  if (stageSlug === "first-year") {
    if (is80sUrdu) return "Thoda roothna, thoda manana, aur har sham ke baad aur gehri chahat.";
    if (isGenZ) return "Learning how to apologize smoothly after small disagreements is our underrated green flag.";
    return voice === "clean-english"
      ? "Growing through small storms and making up over warm tea has only steadied us."
      : "Thoda roothna, thoda manana, aur har nok-jhok ke baad aur bhi zyada pyaar.";
  }
  if (stageSlug === "proposal") {
    if (is80sUrdu) return "Chaahe zamaane ki raftaar kuch bhi ho, har subah aapke naam likhne ka pakka iraada hai.";
    if (isGenZ) return "No ambiguity, no mixed signals—just choosing each other openly for whatever comes next.";
    return longDistanceContext
      ? "Two cities right now, yet every future plan already starts with the two of us."
      : "With you beside me, every ordinary monsoon and quiet evening feels settled and home.";
  }
  if (stageSlug === "lifetime") {
    if (is80sUrdu) return "Umr dhal jaaye toh kya, aankhon mein aaj bhi wahi pehli barsaat ki chamak baaki hai.";
    if (isGenZ) return "Here is to keeping curiosity and inside jokes alive decades after trends move on.";
    return voice === "clean-english"
      ? "Years later, the same quiet steadiness feels finer than any grand gesture."
      : "Waqt ke saath yeh haath aur mazboot hota gaya—har daur mein wahi purani chamak.";
  }
  if (stage === "arranged") {
    if (is80sUrdu) return "Buzurgon ki razaamandi se shuru hui mulakaat ab dil ki sabse khoobsurat aadat ban chuki hai.";
    return voice === "clean-english"
      ? "What began as a polite introduction quietly turned into genuine ease and laughter."
      : "Families introduced us, par har mulaqat ke saath yeh rishta khud dil se chuna gaya hai.";
  }
  if (stage === "crush") {
    if (is80sUrdu) return "Har baar jab aap muskura kar dekhte hain, poore din ki thakaan pighal jaati hai.";
    return voice === "witty-banter"
      ? "Trying hard to act unbothered while refreshing your reply within four seconds flat."
      : "Every small notification from you still changes the entire weather of the afternoon.";
  }
  if (stage === "long-distance" || longDistanceContext) {
    if (is80sUrdu) return "Alag shehron ke aasmaan ke neeche ek hi chaand hai—bas agli chithhi aur mulaqat ka intezaar hai.";
    return voice === "clean-english"
      ? "Miles apart under the same evening sky—only counting down days until the next reunion."
      : "Distance chahe kitna bhi ho, chaand dono shehron mein ek hi hai—bas agli ticket ka intezaar.";
  }
  if (stage === "married") {
    if (is80sUrdu) return "Subah ki adrak chai aur shaam ki sukoon-bhari baatein hi ghar ko ghar banati hain.";
    return voice === "witty-banter"
      ? "Same kitchen, shared Google calendars, and still teasing each other over the last paratha."
      : "Subah ki chai and loving each other gently through every ordinary weekday together.";
  }
  return is80sUrdu
    ? "Aahista-aahista yeh saath har din aur gehra aur bharosemand hota jaa raha hai."
    : "Every ordinary hour together continues turning into something steady and bright.";
}

function buildFirstMemoryDraft(inputs: StudioInputsState, variant: number): DraftContent {
  const sender = clean(inputs.sender, "R.");
  const recipient = clean(inputs.recipient, "You");
  const milestone = clean(inputs.milestone, "First Meeting");
  const place = clean(inputs.placeAndTime, "a quiet corner café");
  const visual = clean(inputs.visualDetail, "your favourite jacket");
  const moment = clean(inputs.tinyMoment, "we laughed right in the middle of ordering");
  const joke = inputs.insideJoke.trim();
  const anchor = voiceAnchor(inputs.voice, variant, inputs.generation);
  const genCtx = getGenerationContext(inputs);

  const placeShort = place.split(",")[0].trim();
  const titles = [
    `${milestone}: ${placeShort}`,
    `Notes From ${placeShort}`,
    `Remembering ${placeShort}`,
  ];

  const p1 = genCtx
    ? genCtx.gen === "80s-ashiq" && inputs.voice === "clean-english"
      ? `When our paths crossed at ${place} for our ${lowerFirst(milestone)}, time seemed to slow down effortlessly—what stayed vivid in memory first was ${lowerFirst(visual)}.`
      : variant % 2 === 0
        ? `${genCtx.profile.memoryTagline} Our ${lowerFirst(milestone)} at ${place} refused to follow any neat script—what stayed first in mind was ${lowerFirst(visual)}.`
        : `${anchor.opener} when I recall our ${lowerFirst(milestone)} at ${place}, the very first detail that returns is ${lowerFirst(visual)}. ${genCtx.profile.memoryTagline}`
    : variant % 2 === 0
      ? `${anchor.opener} our ${lowerFirst(milestone)} at ${place} refused to follow any neat script. What stayed first in my head was ${lowerFirst(visual)}, right before the evening settled into its own rhythm.`
      : `If someone asked how our ${lowerFirst(milestone)} at ${place} actually felt, I wouldn't start with big speeches. I'd start with ${lowerFirst(visual)}.`;

  const p2 = `${anchor.bridge} Halfway through, ${lowerFirst(moment).replace(/[.]+$/, "")}. ${stageToneNote(inputs)}`;

  const p3 = genCtx
    ? joke
      ? `${genCtx.profile.memoryClosing} Somehow, ${lowerFirst(joke).replace(/[.]+$/, "")} tied the entire evening together.`
      : genCtx.profile.memoryClosing
    : joke
      ? `Somehow, ${lowerFirst(joke).replace(/[.]+$/, "")} ended up tying the whole evening together.`
      : `Looking back, nothing needed to be polished or staged—it felt completely real, and that was plenty.`;

  const postscript =
    genCtx?.gen === "80s-ashiq" && inputs.voice === "poetic-urdu"
      ? joke
        ? `P.S. Aaj bhi jab "${joke}" ka zikr aata hai toh labon par wahi muskaan laut aati hai.`
        : `P.S. Us shaam ka woh manzar aaj bhi zehan mein waise hi mehfooz hai.`
      : joke
        ? `P.S. Don't pretend you don't grin whenever "${joke}" comes up.`
        : `P.S. Still picturing ${lowerFirst(visual)}.`;

  return {
    title: titles[variant % titles.length].slice(0, 64),
    date_stamp: `${milestone} • ${place}`,
    salutation: genCtx?.gen === "80s-ashiq" ? `Azeez ${recipient},` : `To ${recipient},`,
    paragraphs: [p1, p2, p3],
    sign_off: genCtx ? `${genCtx.profile.letterSignOff}, ${sender}` : `${anchor.closing} ${sender}`,
    postscript,
  };
}

function buildLoveLetterDraft(
  inputs: StudioInputsState,
  variant: number,
  overrideTrigger?: string
): DraftContent {
  const sender = clean(inputs.sender, "Me");
  const recipient = clean(inputs.recipient, "You");
  const trigger = clean(overrideTrigger ?? inputs.occasionOrTrigger, "Open When You Need A Breather");
  const app1 = formatAppreciationClause(
    inputs.appreciateOne,
    "you keep your calm on chaotic days"
  );
  const app2 = formatAppreciationClause(
    inputs.appreciateTwo,
    "you never fake enthusiasm over bad coffee"
  );
  const memory = clean(inputs.recentMemory, "splitting roasted peanuts on the metro stairs");
  const anchor = voiceAnchor(inputs.voice, variant, inputs.generation);
  const genCtx = getGenerationContext(inputs);
  const is80sUrdu = genCtx?.gen === "80s-ashiq" && inputs.voice === "poetic-urdu";

  const p1 = is80sUrdu
    ? `${genCtx.profile.letterTagline} Yeh paigham khaas "${trigger}" ke waqt ke liye qalam-band kiya hai, taaki khamosh baatein lafzon mein mehfooz rahein.`
    : genCtx
      ? `${genCtx.gen === "80s-ashiq" ? "Written without haste for" : `${genCtx.profile.letterTagline} Written specially for`} ${lowerFirst(trigger)} — before busy weeks rush past the things we mean most.`
      : `${anchor.opener} I wanted to put this down on paper for ${lowerFirst(trigger)}. Most weeks rush past before we ever say the obvious things out loud.`;

  const p2 = is80sUrdu
    ? `Do baatein jo mujhe sabse zyada azeez hain: ${clean(inputs.appreciateOne, "aapki guftagu ki narmi")}, aur ${clean(inputs.appreciateTwo, "bina kahe samajh lena")}. ${anchor.bridge}`
    : `Two things I genuinely value: ${app1}, and ${app2}. ${anchor.bridge}`;

  const p3 = is80sUrdu
    ? `Jab bhi "${clean(inputs.recentMemory, "baramde ki adrak chai")}" yaad aati hai, dil ko ek gehra sukoon mil jaata hai. ${stageToneNote(inputs)}`
    : `Thinking back to ${lowerFirst(memory).replace(/[.]+$/, "")} still makes an ordinary day brighter. ${stageToneNote(inputs)}`;

  const p4 =
    inputs.letterLength === "full"
      ? is80sUrdu
        ? `Jab kabhi zindagi ki raftaar tez lage, toh is khat ko aahista dobara padh lijiye. Har uljhan akele uthane ki zaroorat nahi — hum har mod par aapke saath khade hain.`
        : `Whenever a week feels heavier than it needs to be, read this slowly and take a breath. You never have to carry the weight of a hard week alone—put the kettle on whenever you're ready.`
      : "";

  const paragraphs = [p1, p2, p3, p4].filter(Boolean);

  return {
    title: trigger,
    date_stamp:
      genCtx?.gen === "80s-ashiq"
        ? `Khat-e-Khaas • ${new Date().toLocaleDateString("en-IN", { month: "short", year: "numeric" })}`
        : `${inputs.stage === "arranged" ? "Written Gently" : "Personal Note"} • ${new Date().toLocaleDateString("en-IN", { month: "short", year: "numeric" })}`,
    salutation: genCtx?.gen === "80s-ashiq" ? `Azeez ${recipient},` : `Hey ${recipient},`,
    paragraphs,
    sign_off: genCtx ? `${genCtx.profile.letterSignOff}, ${sender}` : `${anchor.closing} ${sender}`,
    postscript: genCtx
      ? genCtx.profile.letterPostscriptPrefix
      : `P.S. Next round of coffee is on me.`,
  };
}

function resolveMoodPresetId(inputs: StudioInputsState): IshqMoodId {
  return inputs.moodPreset ?? getMoodForStage(inputs.stageSlug, inputs.stage);
}

function fillWhisperTemplate(template: string, whisper: string): string {
  return template.replace(/\{\{whisper\}\}/g, whisper);
}

export function buildMoodOpenWhenPack(
  inputs: StudioInputsState,
  variant = 0
): { letterPack: LetterPackItem[]; songWhisper: string } {
  const sender = clean(inputs.sender, "Me");
  const recipient = clean(inputs.recipient, "You");
  const preset = ISHQ_MOOD_PRESETS[resolveMoodPresetId(inputs)];
  const genCtx = getGenerationContext(inputs);
  const anchor = voiceAnchor(inputs.voice, variant, inputs.generation);
  const stageNote = stageToneNote(inputs);
  const whisper = clean(inputs.recentMemory, preset.defaultWhisper)
    .replace(/[.]+$/, "")
    .trim();
  const customOccasion = inputs.occasionOrTrigger.trim();
  const hasExplicitOccasion =
    customOccasion.length > 0 &&
    !/^(Open When You Need A Breather|After Our First Unhurried Coffee|Open When You've Had A Long Tuesday)$/i.test(
      customOccasion
    );

  const letterPack: LetterPackItem[] = preset.envelopes.map((env, idx) => {
    const baseParagraphs = env.paragraphs.map((p) =>
      fillWhisperTemplate(p, lowerFirst(whisper))
    );
    const paragraphs = applyVoiceAndStageToLetterParagraphs(baseParagraphs, {
      voice: inputs.voice,
      stage: inputs.stage,
      generation: genCtx?.gen,
      occasion:
        inputs.letterPackMode === "single" || idx === 0
          ? customOccasion
          : undefined,
      bridge: anchor.bridge,
      stageNote,
      isPackFirst: idx === 0,
      includeFull: inputs.letterLength === "full" && inputs.letterPackMode === "single",
    });

    const resolvedTrigger =
      idx === 0 && hasExplicitOccasion && !inputs.moodPreset
        ? customOccasion
        : env.trigger;

    return {
      id: `pack-${idx + 1}`,
      trigger: resolvedTrigger,
      draft: {
        title: resolvedTrigger,
        date_stamp: `${preset.label} • ${STAGE_LABELS[inputs.stage]} • Chapter ${((variant + idx) % 4) + 1}`,
        salutation: genCtx?.gen === "80s-ashiq" ? `Azeez ${recipient},` : `Hey ${recipient},`,
        paragraphs,
        sign_off: genCtx ? `${genCtx.profile.letterSignOff}, ${sender}` : `${anchor.closing} ${sender}`,
        postscript: genCtx
          ? genCtx.gen === "80s-ashiq"
            ? genCtx.profile.letterPostscriptPrefix
            : env.postscript
          : env.postscript,
      },
    };
  });

  const resolvedSongWhisper =
    genCtx && (genCtx.gen === "gen-z" || genCtx.gen === "80s-ashiq")
      ? genCtx.profile.songWhisper
      : preset.songWhisper;

  return { letterPack, songWhisper: resolvedSongWhisper };
}

export function buildDefaultLetterPack(inputs: StudioInputsState): LetterPackItem[] {
  return buildMoodOpenWhenPack(inputs, 0).letterPack;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function replaceNameSlot(text: string, prevName: string, nextName: string): string {
  const prev = prevName.trim();
  const next = nextName.trim();
  if (!next) return text;
  if (prev && text.includes(prev)) {
    return text.replace(new RegExp(escapeRegExp(prev), "g"), next);
  }
  return text;
}

export function syncCoupleNamesInDraft(
  draft: DraftContent,
  prevSender: string,
  prevRecipient: string,
  nextSender: string,
  nextRecipient: string
): DraftContent {
  let salutation = replaceNameSlot(draft.salutation, prevRecipient, nextRecipient);
  if (
    nextRecipient.trim() &&
    salutation === draft.salutation &&
    /^(Hey|To|Before|Dear|Meri pyari|My)\s+/i.test(salutation)
  ) {
    salutation = salutation.replace(
      /^((?:Hey|To|Before|Dear|Meri pyari|Azeez|Mohtarma|My)\s+)([^,(]+)/i,
      `$1${nextRecipient.trim()}`
    );
  }

  let signOff = replaceNameSlot(draft.sign_off, prevSender, nextSender);
  if (nextSender.trim() && signOff === draft.sign_off) {
    if (signOff.includes(",")) {
      const idx = signOff.lastIndexOf(",");
      signOff = `${signOff.slice(0, idx + 1)} ${nextSender.trim()}`;
    } else if (/^[-—]\s*/.test(signOff)) {
      signOff = `— ${nextSender.trim()}`;
    }
  }

  let title = replaceNameSlot(draft.title, prevSender, nextSender);
  title = replaceNameSlot(title, prevRecipient, nextRecipient);

  return {
    ...draft,
    title,
    salutation,
    sign_off: signOff,
  };
}

export function syncCoupleNamesInPack(
  pack: LetterPackItem[],
  prevSender: string,
  prevRecipient: string,
  nextSender: string,
  nextRecipient: string
): LetterPackItem[] {
  return pack.map((item) => ({
    ...item,
    draft: syncCoupleNamesInDraft(
      item.draft,
      prevSender,
      prevRecipient,
      nextSender,
      nextRecipient
    ),
  }));
}

export function getTimelineInitials(
  posterTitle: string,
  sender?: string,
  recipient?: string
): string {
  const cleaned = posterTitle
    .split(/&|×|\+|\/|\band\b/i)
    .map((part) => part.replace(/[^a-zA-Z\s]/g, "").trim())
    .filter(Boolean);
  if (cleaned.length >= 2) {
    return `${cleaned[0][0]}${cleaned[1][0]}`.toUpperCase();
  }
  const s = (sender ?? "").replace(/[^a-zA-Z]/g, "")[0] || cleaned[0]?.[0] || "K";
  const r = (recipient ?? "").replace(/[^a-zA-Z]/g, "")[0] || "";
  return `${s}${r}`.slice(0, 2).toUpperCase();
}

function buildDateCalendarItems(inputs: StudioInputsState): CalendarItem[] {
  const city = clean(inputs.cityVibe, "our city");
  const is12Month = inputs.calendarSpan === "12-month";
  const count = is12Month ? 12 : 8;
  const genCtx = getGenerationContext(inputs);

  const matchingPool = INDIAN_DATE_IDEAS.filter(
    (idea) => idea.mode === inputs.dateMode && idea.budget === inputs.budgetTier
  );
  const fallbackPool =
    matchingPool.length >= count
      ? matchingPool
      : [
          ...matchingPool,
          ...INDIAN_DATE_IDEAS.filter(
            (idea) => idea.mode === inputs.dateMode && idea.budget !== inputs.budgetTier
          ),
        ];

  const genIdeas = genCtx
    ? buildGenerationDatesPool(genCtx.gen, inputs.dateMode, inputs.budgetTier).map((g) => ({
        title: g.title,
        detail: g.detail,
        budget: g.budgetNote,
      }))
    : [];

  // Put budget-matched generation ideas + budget-matched archive ideas at the top
  const budgetMatchedGen = genIdeas.filter((g) => g.budget === inputs.budgetTier);
  const otherGen = genIdeas.filter((g) => g.budget !== inputs.budgetTier);
  const combinedPool = [
    ...budgetMatchedGen,
    ...matchingPool,
    ...otherGen,
    ...fallbackPool.filter((f) => f.budget !== inputs.budgetTier),
  ];

  const items: CalendarItem[] = [];
  for (let i = 0; i < count; i++) {
    const idea = combinedPool[i % combinedPool.length];
    const slotLabel = is12Month
      ? new Date(2026, i, 1).toLocaleDateString("en-IN", { month: "short" }).toUpperCase()
      : `WK ${Math.floor(i / 2) + 1} • D${(i % 2) + 1}`;
    items.push({
      id: `slot-${i + 1}`,
      slotLabel,
      title: idea.title,
      detail: idea.detail.replace(/our city/gi, city.split("—")[0].trim()),
      budgetNote: idea.budget,
      completed: false,
    });
  }
  return items;
}

function buildDateCalendarDraft(inputs: StudioInputsState): DraftContent {
  const sender = clean(inputs.sender, "Us");
  const recipient = clean(inputs.recipient, "You");
  const city = clean(inputs.cityVibe, "Our City");
  const dashParts = city.split(/\s*[—-]\s*/);
  const cityShort = dashParts[0].trim();
  const cityTailInterests = dashParts.slice(1).join(", ").trim();
  const interests =
    cityTailInterests ||
    clean(inputs.sharedInterests, "good coffee and unhurried evenings");
  const spanLabel = inputs.calendarSpan === "12-month" ? "12-Month" : "4-Week";
  const genCtx = getGenerationContext(inputs);

  const calendarParagraph = genCtx
    ? genCtx.profile.calendarIntro
        .replace(/\{city\}/g, cityShort)
        .replace(/\{interests\}/g, interests)
        .replace(/\{span\}/g, spanLabel.toLowerCase())
    : `A low-pressure ${spanLabel.toLowerCase()} ritual across ${cityShort} built around ${interests}. Tap Swap Idea on any date card to pull a fresh Indian date from the archive.`;

  return {
    title: genCtx
      ? `${spanLabel} ${genCtx.profile.calendarTitlePrefix}: ${cityShort}`
      : `${spanLabel} Date Ledger: ${cityShort}`,
    date_stamp:
      genCtx?.gen === "80s-ashiq"
        ? `Aangan & Baagh Edition • Shagun Budget: ${inputs.budgetTier}`
        : `${STAGE_LABELS[inputs.stage]} • ${inputs.dateMode === "long-distance" ? "Long-Distance Edition" : "In-Person Edition"} • Budget: ${inputs.budgetTier}`,
    salutation: `${sender} × ${recipient}`,
    paragraphs: [calendarParagraph],
    sign_off:
      genCtx?.gen === "80s-ashiq"
        ? `Aap dono ke liye khaas — ${sender} & ${recipient}`
        : `Curated for ${recipient} & ${sender}`,
    postscript: genCtx
      ? genCtx.profile.calendarRule
      : `Rule #1: Cancelling only requires rescheduling within 48 hours.`,
  };
}

function buildAffidavitDraft(inputs: StudioInputsState, variant: number): {
  draft: DraftContent;
  affidavitMeta: AffidavitMeta;
} {
  const deponent = clean(inputs.sender, "The Undersigned");
  const recipient = clean(inputs.recipient, "The Aggrieved Party");
  const messedUpClause = formatMessedUpClause(
    inputs.whatMessedUp,
    "I missed the obvious cue and doubled down poorly"
  );
  const penalty = clean(inputs.funnyPenalty, "2 unprompted ice cream runs").replace(/[.]+$/, "");
  const effectiveDate = clean(inputs.effectiveDate, "Immediate Effect");
  const genCtx = getGenerationContext(inputs);
  const rawWitness = inputs.witnessName.trim();
  const witness =
    genCtx && (!rawWitness || rawWitness === "Chai")
      ? genCtx.profile.affidavitWitness
      : clean(inputs.witnessName, "Chai");

  const serialNumber = `LK-NJ-100/${2026}-${1400 + ((deponent.length * 73 + variant * 19) % 8000)}`;

  const clauses = buildAffidavitVoiceClauses({
    deponent,
    recipient,
    messedUpClause,
    penalty: lowerFirst(penalty),
    witness,
    voice: inputs.voice,
    stage: inputs.stage,
    generation: genCtx?.gen,
  });

  const draft: DraftContent = {
    title: genCtx ? genCtx.profile.affidavitTitle : "SOLEMN DEED OF UNRESERVED APOLOGY",
    date_stamp:
      genCtx?.gen === "80s-ashiq"
        ? `Non-Judicial Iqraarnama • ${effectiveDate}`
        : `Non-Judicial Keepsake • ${STAGE_LABELS[inputs.stage]} • ${effectiveDate}`,
    salutation:
      genCtx?.gen === "80s-ashiq"
        ? `Mohtaram ${recipient} ke huzoor mein,`
        : genCtx?.gen === "gen-z"
          ? `To ${recipient} (Official Reasonable One),`
          : `Before ${recipient} (Aggrieved Party of the First Part),`,
    paragraphs: [
      clauses.openings[variant % clauses.openings.length],
      clauses.defenses[variant % clauses.defenses.length],
      clauses.restitutions[variant % clauses.restitutions.length],
    ],
    sign_off:
      genCtx?.gen === "80s-ashiq"
        ? `Taabe-daar-e-Mohabbat, ${deponent}`
        : genCtx?.gen === "gen-z"
          ? `Zero ego left, ${deponent}`
          : `Executed & Signed, ${deponent}`,
    postscript: clauses.postscripts[variant % clauses.postscripts.length],
  };

  return {
    draft,
    affidavitMeta: {
      serialNumber,
      stampValue: "₹100",
      deponent,
      recipient,
      effectiveDate,
      witness,
      penaltyClause: penalty,
    },
  };
}

export function buildCustomCouponsFallback(
  inputs: StudioInputsState,
  variant = 0
): CouponItem[] {
  const count = inputs.couponCount === 8 ? 8 : 6;
  const genCtx = getGenerationContext(inputs);
  const base =
    genCtx || inputs.stage !== "dating" || inputs.voice !== "clean-english"
      ? buildStageCouponPool(inputs.stage, genCtx?.gen, inputs.voice, count)
      : buildDefaultCoupons(count);
  const joke = inputs.couponInsideJokes.trim();
  const recipient = clean(inputs.recipient, "You");

  if (!joke) return base;
  const firstCue = joke.split(",")[0]?.trim() || joke;
  const secondCue = joke.split(",")[1]?.trim() || firstCue;

  const customList = [...base];
  const primaryCustomIdx = genCtx ? 1 : 0;
  const secondaryCustomIdx = inputs.stage === "dating" ? 2 : customList.length - 1;
  if (customList.length > primaryCustomIdx) {
    customList[primaryCustomIdx] = {
      ...customList[primaryCustomIdx],
      title:
        variant % 2 === 0
          ? `Free Pass On ${firstCue}`
          : `Zero Roasting Over ${firstCue}`,
      finePrint: `Issued exclusively to ${recipient}. Valid without eyebrow raises or counter-arguments.`,
    };
  }
  if (customList.length > secondaryCustomIdx && secondaryCustomIdx !== primaryCustomIdx) {
    customList[secondaryCustomIdx] = {
      ...customList[secondaryCustomIdx],
      title: `Guaranteed ${secondCue}`,
      finePrint: `No substitutions, no delaying till 'next weekend'. Redeemable immediately.`,
    };
  }
  return customList;
}

export function buildBespokeQuestionsFallback(inputs: StudioInputsState): CoffeeQuestion[] {
  const cue1 = clean(inputs.questionCueOne, "filter coffee");
  const cue2 = clean(inputs.questionCueTwo, "honest conversation");
  const deck = inputs.questionDeck || "arranged-courtship";

  return [
    {
      id: `custom-q-1`,
      deckId: deck,
      isCustom: true,
      prompt: `Since we both care about ${lowerFirst(cue1)}, what's your completely non-negotiable version of it?`,
    },
    {
      id: `custom-q-2`,
      deckId: deck,
      isCustom: true,
      prompt: `If we had to skip ${lowerFirst(cue2)} and just sit quietly for an hour, where would you drag me?`,
    },
    {
      id: `custom-q-3`,
      deckId: deck,
      isCustom: true,
      prompt: `What's one small habit around ${lowerFirst(cue1)} that makes someone instantly likable to you?`,
    },
    {
      id: `custom-q-4`,
      deckId: deck,
      isCustom: true,
      prompt: `In a room full of people doing ${lowerFirst(cue2)}, what's our secret exit signal?`,
    },
    {
      id: `custom-q-5`,
      deckId: deck,
      isCustom: true,
      prompt: `Honest check-in: what's the very best thing about today's coffee so far?`,
    },
  ];
}

export function polishMilestonesFallback(milestones: TimelineMilestone[]): TimelineMilestone[] {
  return milestones.map((m, idx) => {
    const cleanTitle = (m.title.trim() || `Chapter 0${idx + 1}`).replace(/[.]+$/, "");
    const rawMem = m.memory.trim().replace(/\s+/g, " ");
    const cleanMem = rawMem
      ? `${rawMem.charAt(0).toUpperCase()}${rawMem.slice(1)}${/[.!?]$/.test(rawMem) ? "" : "."}`
      : "A quiet chapter still glowing vividly in our story.";
    return {
      ...m,
      title: cleanTitle,
      memory: cleanMem,
    };
  });
}

export function synthesizeDraft(
  inputs: StudioInputsState,
  variantIndex = 0
): GeneratedArtifact {
  const sender = clean(inputs.sender, "Me");
  const recipient = clean(inputs.recipient, "You");
  const genCtx = getGenerationContext(inputs);

  const defaultAffidavitMeta: AffidavitMeta = {
    serialNumber: "LK-NJ-100/2026-1947",
    stampValue: "₹100",
    deponent: sender,
    recipient,
    effectiveDate: clean(inputs.effectiveDate, "Immediate Effect"),
    witness: genCtx ? genCtx.profile.affidavitWitness : clean(inputs.witnessName, "Chai"),
    penaltyClause: clean(inputs.funnyPenalty, "2 ice cream runs"),
  };

  let draft: DraftContent;
  let calendarItems: CalendarItem[] = [];
  let affidavitMeta = defaultAffidavitMeta;
  let coupons: CouponItem[] | undefined;
  let milestones: TimelineMilestone[] | undefined;
  let letterPack: LetterPackItem[] | undefined;
  let questions: CoffeeQuestion[] | undefined;
  let mentalLoadDuties: MentalLoadDuty[] | undefined;
  let appreciationEntries: AppreciationEntry[] | undefined;
  let sparkCards: SparkPromptCard[] | undefined;
  let coopActivities: CoopActivityItem[] | undefined;
  let keepsakeCardData: KeepsakeCardData | undefined;
  let songWhisper: string | undefined;

  if (inputs.tool === "first-memory") {
    draft = buildFirstMemoryDraft(inputs, variantIndex);
  } else if (inputs.tool === "love-letter") {
    const moodBundle = buildMoodOpenWhenPack(inputs, variantIndex);
    songWhisper = moodBundle.songWhisper;
    if (inputs.letterPackMode === "pack") {
      letterPack = moodBundle.letterPack;
      draft = moodBundle.letterPack[0].draft;
    } else if (inputs.moodPreset) {
      const picked = moodBundle.letterPack[variantIndex % moodBundle.letterPack.length];
      const extraPara =
        inputs.letterLength === "full"
          ? [
              ...picked.draft.paragraphs,
              `Chahe din kitna bhi tez guzre, itna yaad rakhna: ghar aur sukoon mere liye sirf ek insaan ka naam hai — aur woh tum ho.`,
            ]
          : picked.draft.paragraphs;
      draft = {
        ...picked.draft,
        title: clean(inputs.occasionOrTrigger, picked.trigger),
        paragraphs: extraPara,
      };
    } else {
      draft = buildLoveLetterDraft(inputs, variantIndex);
    }
  } else if (inputs.tool === "date-affidavit") {
    if (inputs.subMode === "date-calendar") {
      draft = buildDateCalendarDraft(inputs);
      calendarItems = buildDateCalendarItems(inputs);
    } else {
      const res = buildAffidavitDraft(inputs, variantIndex);
      draft = res.draft;
      affidavitMeta = res.affidavitMeta;
    }
  } else if (inputs.tool === "coupon-book") {
    coupons = buildCustomCouponsFallback(inputs, variantIndex);
    const jokeCue = inputs.couponInsideJokes.trim();
    draft = {
      title: genCtx
        ? `${sender} & ${recipient}: ${genCtx.profile.couponHeaderPrefix}`
        : `${sender} & ${recipient}: Official Voucher Book`,
      date_stamp: `${STAGE_LABELS[inputs.stage]} • ${clean(inputs.couponValidity, "Redeemable Anytime in 2026–27")}`,
      salutation: `Issued Exclusively To ${recipient},`,
      paragraphs: [
        jokeCue
          ? `${genCtx ? genCtx.profile.couponIntro : "Tailored passes for the two of us."} Custom inside cues active: ${jokeCue}.`
          : genCtx
            ? genCtx.profile.couponIntro
            : `Present any ticket below—no fine print loopholes, no sighing, and no rescheduling beyond 48 hours.`,
      ],
      sign_off: `Countersigned by ${sender}`,
      postscript: `Valid anytime—no sighing or rescheduling.`,
    };
  } else if (inputs.tool === "timeline-poster") {
    milestones =
      genCtx || inputs.stage !== "dating"
        ? buildStageAdaptedMilestones(genCtx?.gen ?? "millennial", inputs.stage)
        : DEFAULT_TIMELINE_MILESTONES;
    const baseYears = clean(inputs.posterYears, "2024 — 2026");
    const stampLine = genCtx
      ? baseYears.includes(genCtx.profile.timelineStampSuffix)
        ? baseYears
        : `${baseYears} • ${genCtx.profile.timelineStampSuffix}`
      : clean(inputs.posterYears, "2024 — 2026");
    draft = {
      title: clean(inputs.posterTitle, `${sender} & ${recipient}`),
      date_stamp: `${STAGE_LABELS[inputs.stage]} • ${stampLine}`,
      salutation: `${sender} × ${recipient}`,
      paragraphs: [
        `${genCtx ? genCtx.profile.timelineIntro : "A quiet record of where we started and the cities in between."} ${stageToneNote(inputs)}`,
      ],
      sign_off: `${sender} & ${recipient}`,
      postscript: `Still only getting started.`,
    };
  } else if (inputs.tool === "mental-load") {
    const activeEra: GenerationVibe = inputs.generation ?? "millennial";
    const eraConfig = ERA_FORM_CONFIG[activeEra];
    const focusCue = clean(inputs.mentalLoadFocus, eraConfig.mentalLoadFocusPlaceholder);
    const duties = eraConfig.defaultMentalLoadDuties.map((item, idx) => ({
      ...item,
      owner: item.owner
        .replace(/\{sender\}/g, sender)
        .replace(/\{recipient\}/g, recipient),
      duty:
        idx === 0 && inputs.mentalLoadFocus?.trim()
          ? `Lead owner on ${focusCue.slice(0, 76)}`
          : item.duty,
    }));
    mentalLoadDuties = duties;

    const charterTitle =
      activeEra === "80s-ashiq"
        ? "GHAR-GRIHASTHI BARABAR SAATH CHARTER"
        : activeEra === "gen-z"
          ? "NO DEFAULT PROJECT MANAGER CHARTER"
          : "SHARED MENTAL-LOAD & TEAMWORK CHARTER";

    const charterParagraphs =
      activeEra === "80s-ashiq"
        ? [
            `${sender} aur ${recipient} ne yeh samjha hai ke ghar sirf kaam se nahi, barabar saath aur khamosh fikr baantne se chalta hai.`,
            `Vishesh dhyan: ${focusCue}. Har zimmedaari bina yaad dilaaye nibhaani hogi — prem aur tameez ke saath.`,
          ]
        : activeEra === "gen-z"
          ? [
              `${sender} & ${recipient} agree neither of us should act as the unpaid project manager while the other asks 'just tell me what to do'.`,
              `Priority lane right now: ${focusCue}. Ownership means noticing, planning, and closing the loop smoothly.`,
            ]
          : [
              `Between ${sender} & ${recipient}, invisible mental load — tracking dates, restocking basics, and buffering family chaos — counts as real work.`,
              `Priority focus for this season: ${focusCue}. Every lane below belongs fully to its owner without nagging or scorekeeping.`,
            ];

    draft = {
      title: charterTitle,
      date_stamp:
        activeEra === "80s-ashiq"
          ? `Saath & Zimmedaari • ${sender} × ${recipient}`
          : activeEra === "gen-z"
            ? `Zero Default Manager • ${sender} × ${recipient}`
            : `Shared Partnership Charter • ${sender} × ${recipient}`,
      salutation:
        activeEra === "80s-ashiq" ? `Pyaare ${sender} aur ${recipient},` : `Team ${sender} & ${recipient},`,
      paragraphs: charterParagraphs,
      sign_off:
        activeEra === "80s-ashiq"
          ? `Saath aur izzat ke saath — ${sender} & ${recipient}`
          : `Same team, lighter shoulders — ${sender} & ${recipient}`,
      postscript:
        activeEra === "80s-ashiq"
          ? "Note: Har Itwaar adrak chai ke saath zimmedaariyan badli jaa sakti hain."
          : "P.S. Lanes are swapped willingly on tired weeks — zero keeping score.",
    };
  } else if (inputs.tool === "appreciation-audit") {
    const activeEra: GenerationVibe = inputs.generation ?? "millennial";
    const eraConfig = ERA_FORM_CONFIG[activeEra];
    const focusCue = clean(inputs.appreciationFocus, eraConfig.appreciationFocusPlaceholder);
    const entries = eraConfig.defaultAppreciationEntries.map((item, idx) =>
      idx === 0 && inputs.appreciationFocus?.trim()
        ? {
            ...item,
            notice: `${focusCue.slice(0, 96)}`,
          }
        : item,
    );
    appreciationEntries = entries;

    const ledgerTitle =
      activeEra === "80s-ashiq"
        ? "KHAMOSH SHUKRIYA & QURBANI LEDGER"
        : activeEra === "gen-z"
          ? "UNSEEN GREEN-FLAG EFFORT RECEIPT"
          : "QUIET EFFORTS & GRATITUDE LEDGER";

    const ledgerParagraphs =
      activeEra === "80s-ashiq"
        ? [
            `Mohtaram ${recipient}, rozmarra ki masroofiyat mein aksar woh khamosh mehnat kahi nahi jaati jo aap bina kisi shor ke karte hain.`,
            `Khaas sarahna: ${focusCue}. Yeh safha gawah hai ke aapki har chhoti qurbani aur narmi dekhi gayi hai.`,
          ]
        : activeEra === "gen-z"
          ? [
              `Hey ${recipient}, before busy weekdays blur past, I wanted an actual printed receipt of what I notice you quietly holding together.`,
              `Calling this out specifically: ${focusCue}. Consider these green flags officially logged on paper.`,
            ]
          : [
              `Dear ${recipient}, too many chaotic weeks go by where loud errands get attention while steady everyday care stays silent.`,
              `What stood out most lately: ${focusCue}. Five concrete habits below are hereby seen, valued, and counted.`,
            ];

    draft = {
      title: ledgerTitle,
      date_stamp:
        activeEra === "80s-ashiq"
          ? `Khamosh Shukriya • ${recipient} ke naam`
          : `Itemized Effort Receipt • For ${recipient}`,
      salutation:
        activeEra === "80s-ashiq"
          ? `Azeez ${recipient} — teh-e-dil se,`
          : `For ${recipient} — seen in full detail,`,
      paragraphs: ledgerParagraphs,
      sign_off:
        activeEra === "80s-ashiq"
          ? `Teh-e-dil se shukrguzar, ${sender}`
          : `Grateful for how steadily you show up, ${sender}`,
      postscript:
        activeEra === "80s-ashiq"
          ? "P.S. Aapka sabr is ghar ki sabse khoobsurat daulat hai."
          : "P.S. Nothing steady goes unnoticed in this house.",
    };
  } else if (inputs.tool === "spark-playbook") {
    const activeEra: GenerationVibe = inputs.generation ?? "millennial";
    const eraConfig = ERA_FORM_CONFIG[activeEra];
    const eraDefaults = getEraToolDefaults(activeEra);
    const focusCue = clean(inputs.sparkFocus, eraConfig.sparkPlaybookFocusPlaceholder);
    const cityShort = clean(inputs.cityVibe, "your neighbourhood").split("—")[0]?.trim() || "town";
    const baseCards = eraConfig.defaultSparkCards;
    const chipIdx = eraConfig.sparkPlaybookChips.indexOf(focusCue);
    const isCustomFocus =
      Boolean(inputs.sparkFocus?.trim()) &&
      focusCue !== eraDefaults.sparkFocus &&
      chipIdx === -1;
    const offset = chipIdx >= 0 ? chipIdx : variantIndex;
    const rotated = baseCards.map((_, i) => baseCards[(i + offset) % baseCards.length]);
    sparkCards = rotated.map((card, idx) => ({
      ...card,
      opener:
        idx === 0 && isCustomFocus
          ? focusCue.slice(0, 160)
          : card.opener.replace(/Blue Tokai|Bandra\/CyberHub/g, (m) =>
              cityShort.length > 2 && m === "Bandra/CyberHub" ? cityShort : m
            ),
    }));

    const playbookTitle =
      activeEra === "80s-ashiq"
        ? "PEHLI GUFTAGU AUR ADABI NUSKHE"
        : activeEra === "gen-z"
          ? "ZERO-DRY-TEXT HINGE & BUMBLE PLAYBOOK"
          : "NO-SMALL-TALK MATCH & CHAT PLAYBOOK";

    const focusSubtitle = chipIdx >= 0
      ? `Playbook focus: ${focusCue} • Built around ${cityShort}.`
      : `Priority situation: ${focusCue} • Crafted for ${sender} × ${recipient}.`;

    draft = {
      title: playbookTitle,
      date_stamp:
        activeEra === "80s-ashiq"
          ? `Adabi Guftagu • ${sender} × ${recipient}`
          : `Zero 'Hey' Edition • ${cityShort}`,
      salutation:
        activeEra === "80s-ashiq"
          ? `Mohtaram ${recipient} ke liye narm shuruwat,`
          : `${sender}'s Cheat-Sheet for ${recipient},`,
      paragraphs: [
        activeEra === "80s-ashiq"
          ? `Pehli baatcheet mein jhijhak todne aur har khaamoshi ko pyari guftagu mein badalne ke paanch adabi tareeqe.`
          : `Skip interview small talk and stalled 'hyd / wyd' loops. Five deployable openers, chat rescues, and smooth coffee transitions tailored for ${STAGE_LABELS[inputs.stage].toLowerCase()}.`,
        `${focusSubtitle} ${voiceAnchor(inputs.voice, variantIndex, genCtx?.gen).bridge}`,
      ],
      sign_off:
        activeEra === "80s-ashiq"
          ? `Baa-adab aaghaaz, ${sender}`
          : `Reply-worthy only — ${sender}`,
      postscript:
        activeEra === "80s-ashiq"
          ? "P.S. Sabse achi baatcheet wahi jo bina dikhawe ke muskaan le aaye."
          : "P.S. Golden Rule: if banter is dead after 2 playful tries, protect your battery and move on.",
    };
  } else if (inputs.tool === "coop-dates") {
    const activeEra: GenerationVibe = inputs.generation ?? "millennial";
    const eraConfig = ERA_FORM_CONFIG[activeEra];
    const eraDefaults = getEraToolDefaults(activeEra);
    const focusCue = clean(inputs.coopActivityFocus, eraConfig.coopActivityFocusPlaceholder);
    const cityShort = clean(inputs.cityVibe, "our city").split("—")[0]?.trim() || "our city";
    const baseActivities = eraConfig.defaultCoopActivities;
    const chipIdx = eraConfig.coopActivityChips.indexOf(focusCue);
    const isCustomFocus =
      Boolean(inputs.coopActivityFocus?.trim()) &&
      focusCue !== eraDefaults.coopActivityFocus &&
      chipIdx === -1;
    const offset = chipIdx >= 0 ? chipIdx : variantIndex;
    const rotated = baseActivities.map((_, i) => baseActivities[(i + offset) % baseActivities.length]);
    coopActivities = rotated.map((act, idx) => ({
      ...act,
      title: idx === 0 && isCustomFocus ? focusCue.slice(0, 72) : act.title,
    }));

    const boardTitle =
      activeEra === "80s-ashiq"
        ? "SHAUQ, BAAGH AUR MELA KHEL PASS"
        : activeEra === "gen-z"
          ? "CO-OP DATE GAMES & HINGE QUEST PASS"
          : "SIDE-BY-SIDE CO-OP DATE CHALLENGES";

    draft = {
      title: boardTitle,
      date_stamp:
        activeEra === "80s-ashiq"
          ? `Shaam-e-Sair • ${cityShort}`
          : `${STAGE_LABELS[inputs.stage]} • Pick 2 Quests • ${cityShort}`,
      salutation:
        activeEra === "80s-ashiq"
          ? `${sender} aur ${recipient} ki shaam ke naam,`
          : `${sender} × ${recipient} — Challenge Card,`,
      paragraphs: [
        activeEra === "80s-ashiq"
          ? `Rasmi table se baahar nikalkar Antakshari, purani kitaabon aur kulfi ki sair ke chhe dilkash khel.`
          : `Staring across a noisy dinner table feels like an HR screen. Pick any two side-by-side quests or app mini-games below instead.`,
        `Curated angle: ${focusCue}. ${voiceAnchor(inputs.voice, variantIndex, genCtx?.gen).bridge}`,
      ],
      sign_off:
        activeEra === "80s-ashiq"
          ? `Itwaar ki shaam tay karein — ${sender}`
          : `Pick #1 or #3 for this Saturday? — ${sender}`,
      postscript:
        activeEra === "80s-ashiq"
          ? "P.S. Haar-jeet sirf muskurane ka bahana hai."
          : "P.S. Pick any two quests from this card for our next plan.",
    };
  } else if (isBlueprintTool(inputs.tool)) {
    const activeEra: GenerationVibe = inputs.generation ?? "millennial";
    const bp = resolveBlueprint(inputs.tool, activeEra, inputs.blueprintPreset);
    const cityShort = clean(inputs.cityVibe, "our city").split("—")[0]?.trim() || "our city";
    const fillTokens = (str: string) =>
      str
        .replace(/\{sender\}/g, sender)
        .replace(/\{recipient\}/g, recipient)
        .replace(/\{city\}/g, cityShort);

    const customFocus = inputs.blueprintFocus?.trim() ?? "";
    const isChip = bp.focusChips.includes(customFocus);
    const baseItems = bp.defaultItems.map((it) => ({
      ...it,
      value: fillTokens(it.value),
    }));

    // Prioritize matching item or weave custom user prompt cleanly into item 0
    const rotated = baseItems.map((_, idx) => baseItems[(idx + variantIndex) % baseItems.length]);
    const items = rotated.map((it, idx) =>
      idx === 0 && customFocus && !isChip
        ? { ...it, value: customFocus.slice(0, 175) }
        : it
    );

    const secretIdx =
      inputs.tool === "guess-card"
        ? typeof inputs.secretBluffIndex === "number"
          ? Math.max(0, Math.min(items.length - 1, inputs.secretBluffIndex))
          : bp.defaultBluffIndex ?? 0
        : undefined;

    keepsakeCardData = {
      presetId: bp.id,
      badgeLabel: bp.badgeLabel,
      variantTag: bp.variantTag,
      items,
      secretAnswerIndex: secretIdx,
      secretRevealNote: bp.defaultRevealNote ? fillTokens(bp.defaultRevealNote) : undefined,
      footerStamp: bp.footerStamp,
    };

    const voiceNote =
      activeEra === "80s-ashiq"
        ? voiceAnchor(inputs.voice, variantIndex, "80s-ashiq").bridge
        : voiceAnchor(inputs.voice, variantIndex, genCtx?.gen).bridge;

    const focusLine = customFocus
      ? isChip
        ? `Featured mood: ${customFocus}. `
        : ""
      : "";

    draft = {
      title: bp.title,
      date_stamp: `${bp.dateStampPrefix} • ${cityShort}`,
      salutation: fillTokens(bp.salutationTemplate),
      paragraphs: [
        fillTokens(bp.introParagraph),
        `${focusLine}${fillTokens(bp.secondaryParagraph)} ${voiceNote}`.trim(),
      ],
      sign_off: fillTokens(bp.signOffTemplate),
      postscript: fillTokens(bp.postscript),
    };
  } else {
    // coffee-questions
    const baseQuestions = COFFEE_QUESTIONS.filter((q) => q.deckId === inputs.questionDeck);
    questions = genCtx
      ? styleQuestionsForGeneration(baseQuestions, genCtx.gen, inputs.stage)
      : styleQuestionsForGeneration(baseQuestions, "millennial", inputs.stage);
    draft = {
      title: genCtx ? genCtx.profile.questionHeaderTitle : "25 Questions Over Coffee",
      date_stamp: `${STAGE_LABELS[inputs.stage]} • ${sender} × ${recipient}`,
      salutation:
        genCtx?.gen === "80s-ashiq"
          ? "Chhat & Chai Par"
          : genCtx?.gen === "gen-z"
            ? "Over Iced Coffee"
            : "Across the table",
      paragraphs: [
        genCtx
          ? genCtx.profile.questionIntro
          : `Take turns drawing a card—answer honestly, skip anything weird, and keep the coffee warm.`,
      ],
      sign_off:
        genCtx?.gen === "80s-ashiq" ? "Sham-e-Guftagu Deck" : "Conversation Cards",
    };
  }

  assertAntiCringe(draft);
  return {
    draft,
    calendarItems,
    affidavitMeta,
    coupons,
    milestones,
    letterPack,
    questions,
    mentalLoadDuties,
    appreciationEntries,
    sparkCards,
    coopActivities,
    keepsakeCardData,
    songWhisper,
  };
}

export function createBlankSelfWriteArtifact(inputs: StudioInputsState): GeneratedArtifact {
  const sender = clean(inputs.sender, "Your Name");
  const recipient = clean(inputs.recipient, "Their Name");
  const base = synthesizeDraft(inputs, 0);

  const draft: DraftContent =
    inputs.tool === "date-affidavit" && inputs.subMode === "apology-affidavit"
      ? {
          title: "PERSONAL APOLOGY AFFIDAVIT",
          date_stamp: clean(inputs.effectiveDate, "Today's Date"),
          salutation: `Before ${recipient},`,
          paragraphs: [
            "Click here to write in your own words what happened—no AI, just you.",
            "Click here to state your honest peace offering or funny penalty.",
          ],
          sign_off: `Signed, ${sender}`,
          postscript: `Witnessed by: ${clean(inputs.witnessName, "Chai")}`,
        }
      : inputs.tool === "coupon-book" ||
          inputs.tool === "timeline-poster" ||
          inputs.tool === "coffee-questions" ||
          inputs.tool === "mental-load" ||
          inputs.tool === "appreciation-audit" ||
          inputs.tool === "spark-playbook" ||
          inputs.tool === "coop-dates" ||
          isBlueprintTool(inputs.tool)
        ? base.draft
        : {
            title: "Click To Write Your Own Headline",
            date_stamp: clean(inputs.placeAndTime, "Place • Date"),
            salutation: `Hey ${recipient},`,
            paragraphs: [
              "Click directly on any line in this sheet to write it completely yourself.",
              "Add the small detail only the two of you remember—whether it's a song, a bad cup of chai, or a late train.",
            ],
            sign_off: `— ${sender}`,
            postscript: "P.S. Click here to add a small postscript.",
          };

  return {
    ...base,
    draft,
    calendarItems:
      inputs.tool === "date-affidavit" && inputs.subMode === "date-calendar"
        ? buildDateCalendarItems(inputs)
        : [],
    affidavitMeta: {
      serialNumber: "LK-NJ-100/SELF-01",
      stampValue: "₹100",
      deponent: sender,
      recipient,
      effectiveDate: clean(inputs.effectiveDate, "Immediate Effect"),
      witness: clean(inputs.witnessName, "Chai"),
      penaltyClause: clean(inputs.funnyPenalty, "Your own terms"),
    },
  };
}
