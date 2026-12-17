import type {
  BlueprintPresetId,
  BlueprintVisualVariant,
  GenerationVibe,
  KeepsakeLineItem,
  ToolId,
} from "@/types/lovekarlo";

export type BlueprintToolId =
  | "mixtape-card"
  | "retro-frame"
  | "alignment-pact"
  | "guess-card"
  | "heirloom-memento";

export interface KeepsakeBlueprint {
  id: BlueprintPresetId;
  era: GenerationVibe;
  tool: BlueprintToolId;
  shortLabel: string;
  kicker: string;
  title: string;
  dateStampPrefix: string;
  salutationTemplate: string;
  introParagraph: string;
  secondaryParagraph: string;
  signOffTemplate: string;
  postscript: string;
  focusChips: string[];
  focusPlaceholder: string;
  badgeLabel: string;
  variantTag: BlueprintVisualVariant;
  defaultItems: KeepsakeLineItem[];
  defaultBluffIndex?: number;
  defaultRevealNote?: string;
  footerStamp: string;
}

export const BLUEPRINT_TOOL_SET = new Set<ToolId>([
  "mixtape-card",
  "retro-frame",
  "alignment-pact",
  "guess-card",
  "heirloom-memento",
]);

export function isBlueprintTool(tool: ToolId): tool is BlueprintToolId {
  return BLUEPRINT_TOOL_SET.has(tool);
}

export const KEEPSAKE_BLUEPRINTS: KeepsakeBlueprint[] = [
  // =========================================================================
  // GEN Z (#12 – #20)
  // =========================================================================
  {
    id: "two-truths-lie",
    era: "gen-z",
    tool: "guess-card",
    shortLabel: "2 Truths & 1 Desi Lie",
    kicker: "2 Truths & 1 Lie",
    title: "2 TRUTHS & 1 DESI LIE",
    dateStampPrefix: "Hinge & Bumble Challenge",
    salutationTemplate: "Challenge issued to {recipient},",
    introParagraph:
      "Done with dry texting loops? Spot which claim below is a complete bluff—loser treats at {city}.",
    secondaryParagraph:
      "Read every detail carefully—two of these happened verbatim, and only one is pure theatre.",
    signOffTemplate: "Catch my bluff if you can — {sender}",
    postscript: "P.S. Correct guess unlocks an instant iced matcha veto on Saturday.",
    focusChips: [
      "Once met SRK near Bandstand",
      "Secretly hates iced americanos",
      "Walked home 5 km after losing UPI",
    ],
    focusPlaceholder: "Write a wild clue or custom bluff to spotlight in slot 01...",
    badgeLabel: "Spot The 1 Desi Lie",
    variantTag: "guess",
    defaultBluffIndex: 2,
    defaultRevealNote:
      "Busted cleanly: #3 was the decoy! You now owe {sender} zero-excuse cutting chai & fries.",
    defaultItems: [
      {
        id: "gz-2tl-1",
        label: "Statement A",
        value: "Once ate two full plates of street momos before realising my wallet had ₹30 cash and dead UPI.",
        meta: "Street lore",
      },
      {
        id: "gz-2tl-2",
        label: "Statement B",
        value: "My Spotify Repeat playlist unironically flips between Prateek Kuhad and 2005 Emraan Hashmi hits.",
        meta: "Playlist truth",
      },
      {
        id: "gz-2tl-3",
        label: "Statement C",
        value: "I genuinely wake up calmly at 6:00 AM every Sunday to meditate without checking a single reel.",
        meta: "Suspicious claim",
      },
    ],
    footerStamp: "Spot The Bluff • Claim Chai",
  },
  {
    id: "canon-or-endgame",
    era: "gen-z",
    tool: "guess-card",
    shortLabel: "Canon Event or Endgame",
    kicker: "Playful Clarity Audit · Zero Mixed Signals",
    title: "CANON EVENT OR ENDGAME?",
    dateStampPrefix: "Situationship Exit Audit",
    salutationTemplate: "Vibe tribunal for {recipient},",
    introParagraph:
      "We retired guessing games. Review the evidence below and tap which habit officially screams steady endgame rather than temporary character development.",
    secondaryParagraph:
      "Self-awareness with good humour beats anxious overthinking every single time.",
    signOffTemplate: "Zero delusions — {sender}",
    postscript: "P.S. Approved for soft-launch escalation without therapy spirals.",
    focusChips: [
      "Replied within 10 mins during workday",
      "Checked safe reach home at 11 PM",
      "Shared aux cord without side-eye",
    ],
    focusPlaceholder: "Add one specific habit to weigh as evidence...",
    badgeLabel: "Pick The Top Endgame Signal",
    variantTag: "guess",
    defaultBluffIndex: 1,
    defaultRevealNote:
      "Verdict locked: zero-ego repair + safe-reach texts make this cleanly past canon-event territory.",
    defaultItems: [
      {
        id: "gz-ce-1",
        label: "Exhibit A",
        value: "Texted 'take an umbrella, it looks dark near your stop' instead of playing cool and aloof.",
        meta: "Micro-care signal",
      },
      {
        id: "gz-ce-2",
        label: "Exhibit B",
        value: "Actually apologized smoothly within 20 minutes of sounding short over text—no ghosting.",
        meta: "Rare green flag",
      },
      {
        id: "gz-ce-3",
        label: "Exhibit C",
        value: "Saved the exact oat-milk cold brew order and weird extra chilli dip without being reminded twice.",
        meta: "Memory proof",
      },
    ],
    footerStamp: "Official Vibe Audit",
  },
  {
    id: "spotify-blend",
    era: "gen-z",
    tool: "mixtape-card",
    shortLabel: "Spotify Blend & Soundtrack",
    kicker: "Gen Z Modern Mixtape · Audio Vibe Check",
    title: "OUR SPOTIFY BLEND SOUNDTRACK",
    dateStampPrefix: "98% Taste Match",
    salutationTemplate: "Curated queue for {recipient},",
    introParagraph:
      "Skip awkward small-talk personality tests—five tracks that capture late auto rides, iced coffee walks in {city}, and zero-pressure evenings together.",
    secondaryParagraph:
      "Every song logged below doubles as a story you won't find on any public bio.",
    signOffTemplate: "Locked in on repeat — {sender}",
    postscript: "P.S. Track 04 plays exclusively when we both miss the last metro.",
    focusChips: [
      "3 AM Indiranagar drive tracks",
      "Indie-Bollywood monsoon blend",
      "Shared gym & morning commute mix",
    ],
    focusPlaceholder: "Highlight a signature artist or shared drive vibe...",
    badgeLabel: "Spotify Blend Liner",
    variantTag: "blend",
    defaultItems: [
      {
        id: "gz-sb-1",
        label: "Track 01 · Opener",
        value: "Kasoor — Prateek Kuhad",
        meta: "First walk energy",
      },
      {
        id: "gz-sb-2",
        label: "Track 02 · Late Traffic",
        value: "Alag Aasmaan — Anuv Jain",
        meta: "Window down · 9 PM",
      },
      {
        id: "gz-sb-3",
        label: "Track 03 · Secret Cry-Laugh",
        value: "Zara Si — Pritam & KK",
        meta: "Unexpected karaoke duet",
      },
      {
        id: "gz-sb-4",
        label: "Track 04 · Missed Metro",
        value: "Kho Gaye Hum Kahan — Jasleen Royal",
        meta: "Earphone split track",
      },
      {
        id: "gz-sb-5",
        label: "Track 05 · Sunday Brew",
        value: "Iktara — Amit Trivedi & Kavita Seth",
        meta: "Zero urgency",
      },
    ],
    footerStamp: "Blend Verified • Zero Skips",
  },
  {
    id: "soft-launch-frame",
    era: "gen-z",
    tool: "retro-frame",
    shortLabel: "Soft-Launch Photo Dump",
    kicker: "Close Friends & 9:16 Matte Editorial Frame",
    title: "THE SOFT LAUNCH EDIT",
    dateStampPrefix: "Zero Hard-Launch Pressure",
    salutationTemplate: "Quiet frame from {sender} & {recipient},",
    introParagraph:
      "Half a coffee sleeve, a blurred shoulder, a neon bookstore window in {city}—built cleanly for that first understated story or printed pocket Polaroid.",
    secondaryParagraph:
      "No loud announcements needed when the calm itself feels unmistakable.",
    signOffTemplate: "Saved softly — {sender} × {recipient}",
    postscript: "P.S. Cropped intentionally so the group chat keeps guessing.",
    focusChips: [
      "Two iced lattes & blurry street neon",
      "Concert wristband + extra fries",
      "Rain on cab windshield at 11 PM",
    ],
    focusPlaceholder: "Describe the subtle visual clue in Frame 01...",
    badgeLabel: "Soft-Launch Matte Card",
    variantTag: "soft-launch",
    defaultItems: [
      {
        id: "gz-sl-1",
        label: "Frame Clue",
        value: "Two cold brews on one scarred café bench—zero faces, maximum curiosity.",
        meta: "Slide 01 / IG Close Friends",
      },
      {
        id: "gz-sl-2",
        label: "Stamp Caption",
        value: "Walked three extra lanes after arguing about the last momo chutney drop.",
        meta: "Understated context",
      },
      {
        id: "gz-sl-3",
        label: "Soundtrack Note",
        value: "Lo-fi acoustic playing from half a single earphone in the rain.",
        meta: "Vibe tag",
      },
      {
        id: "gz-sl-4",
        label: "Inner Memo",
        value: "Calm enough to keep private; bright enough to stay steady out of drafts.",
        meta: "Editorial footer",
      },
    ],
    footerStamp: "Quietly Ours",
  },
  {
    id: "voice-note-scripts",
    era: "gen-z",
    tool: "retro-frame",
    shortLabel: "18-Sec Voice-Note Scripts",
    kicker: "Anti-Texting Fatigue · Audio Icebreakers",
    title: "18-SECOND VOICE-NOTE TELEPROMPTER",
    dateStampPrefix: "Hinge Voice Prompt & WhatsApp Ready",
    salutationTemplate: "Hold mic gently for {recipient},",
    introParagraph:
      "Text messages flatten tone and kill sparks. Read any script below in under 20 seconds with a real half-smile to shortcut awkward texting walls.",
    secondaryParagraph:
      "Keep background noise natural—a clinking chai cup beats studio perfection every time.",
    signOffTemplate: "Press send, stop replaying it — {sender}",
    postscript: "P.S. One real laugh mid-sentence converts better than 40 edited lines.",
    focusChips: [
      "Hinge 20s voice prompt intro",
      "Post-match 1st audio reply",
      "Turning boring Thursday invite warm",
    ],
    focusPlaceholder: "Write your own opening hook for a 20-second audio...",
    badgeLabel: "Audio Cue Deck",
    variantTag: "voice-scripts",
    defaultItems: [
      {
        id: "gz-vn-1",
        label: "Script 01 · 15s Match Opener",
        value: "'Listen, I refuse to send a dry Hey—your Photo #3 looks like an unedited sitcom scene. What happened 4 seconds later?'",
        meta: "Hinge voice intro",
      },
      {
        id: "gz-vn-2",
        label: "Script 02 · Dry-Chat Reset",
        value: "'Okay, both of us are busy this week—fair truce. Drop one weird song on your commute today and I'll rate it brutally.'",
        meta: "Re-engages quietly",
      },
      {
        id: "gz-vn-3",
        label: "Script 03 · First Coffee Pitch",
        value: "'This typing is exhausting my thumbs. Thursday 6:30 iced coffee at a lively corner—if vibes fail we blame work and bail cleanly.'",
        meta: "Zero-pressure invite",
      },
      {
        id: "gz-vn-4",
        label: "Script 04 · Late-Night Smile",
        value: "'Just walking past our third-choice bakery and thought of your awful dosa critique—hope today treated you kindly.'",
        meta: "Micro-mance voice note",
      },
    ],
    footerStamp: "18-Sec Voice Ready",
  },
  {
    id: "graceful-exit",
    era: "gen-z",
    tool: "retro-frame",
    shortLabel: "Dignified Clean-Exit Note",
    kicker: "Zero Ghosting · Respectful Boundary Closure",
    title: "CLEAN EXIT & ZERO-DRAMA NOTE",
    dateStampPrefix: "Anti-Ghosting Protocol",
    salutationTemplate: "Hey {recipient},",
    introParagraph:
      "Respecting someone's time when intents or energy don't align shouldn't mean quietly disappearing after three weeks. Send an honest, kind note cleanly.",
    secondaryParagraph:
      "Saves both sides from guessing games, muted notifications, and unclosed loops.",
    signOffTemplate: "Wishing you genuinely kind weekends — {sender}",
    postscript: "P.S. Clean honesty hits different in a world built on slow fades.",
    focusChips: [
      "Kindly ending a slow-fade chat",
      "Different relationship timelines",
      "Zero spark after First Coffee",
    ],
    focusPlaceholder: "Draft the exact honest reason you want to share kindly...",
    badgeLabel: "Zero-Ghost Closure",
    variantTag: "graceful-exit",
    defaultItems: [
      {
        id: "gz-ge-1",
        label: "Version A · Post-Coffee Clarity",
        value: "I really enjoyed our conversation and coffee, and you're genuinely lovely—I just didn't feel the romantic spark to carry this further.",
        meta: "After 1st/2nd date",
      },
      {
        id: "gz-ge-2",
        label: "Version B · Intent Mismatch",
        value: "Had fun talking, though I realized we're looking for pretty different paces right now—better to be upfront than waste each other's bandwidth.",
        meta: "Different timelines",
      },
      {
        id: "gz-ge-3",
        label: "Version C · Dry-Text Closure",
        value: "Our chat energy seems pulled in busy directions lately, so I'm gracefully bowing out rather than dragging a lukewarm thread.",
        meta: "Zero resentment",
      },
      {
        id: "gz-ge-4",
        label: "Boundary Anchor",
        value: "No hard feelings, no ambiguity—wishing you real ease out there.",
        meta: "Clean sign-off",
      },
    ],
    footerStamp: "Zero Ghosting Pledge",
  },
  {
    id: "nfaq-clarity",
    era: "gen-z",
    tool: "alignment-pact",
    shortLabel: "NFAQ Clarity & Green-Flag Card",
    kicker: "No-Faff Clarity · Anti-Situationship Card",
    title: "NFAQ CLARITY & GREEN-FLAG COMPACT",
    dateStampPrefix: "Zero Mixed Signals",
    salutationTemplate: "{sender} × {recipient} — Clear Air,",
    introParagraph:
      "Tired of decoding reply times at midnight? Five clear alignment cards covering pacing, exclusivity, texting cadence, and honest emotional intent.",
    secondaryParagraph:
      "Being direct about wanting real momentum isn't cringe anymore—it's baseline respect.",
    signOffTemplate: "Clear pages, calmer evenings — {sender} & {recipient}",
    postscript: "P.S. Updated cheerfully anytime life or cities shift.",
    focusChips: [
      "Exclusive dating without rushing",
      "Honest texting cadence boundaries",
      "Direct communication over silent tests",
    ],
    focusPlaceholder: "Name the #1 boundary or clarity check that keeps you peaceful...",
    badgeLabel: "NFAQ Clear Coding",
    variantTag: "pact",
    defaultItems: [
      {
        id: "gz-nf-1",
        label: "Clause 01 · Actual Intent",
        value: "Dating intentionally toward something steady—zero interest in six-month ambiguous situationship limbo.",
        meta: "Intent Check",
      },
      {
        id: "gz-nf-2",
        label: "Clause 02 · Texting Cadence",
        value: "Quiet workdays get a calm heads-up rather than unexplained coldness or read-receipt punishment.",
        meta: "Ping Norm",
      },
      {
        id: "gz-nf-3",
        label: "Clause 03 · Exclusivity Rule",
        value: "We check in openly before blurring dating-app browsing with real emotional investment.",
        meta: "Clear Air",
      },
      {
        id: "gz-nf-4",
        label: "Clause 04 · Conflict Policy",
        value: "No weaponized silence or cryptic stories—we bring weird vibes up calmly within 24 hours.",
        meta: "Repair Fast",
      },
      {
        id: "gz-nf-5",
        label: "Clause 05 · Green-Flag Anchor",
        value: "Safe-reach night checks, showing up on time, and splitting small mental plans without ego.",
        meta: "Baseline Care",
      },
    ],
    footerStamp: "Verified Zero Mixed Signals",
  },
  {
    id: "battery-protocol",
    era: "gen-z",
    tool: "alignment-pact",
    shortLabel: "Social-Battery Bailout Protocol",
    kicker: "Emotional Regulation · Nervous-System Manual",
    title: "5% SOCIAL-BATTERY BAILOUT PROTOCOL",
    dateStampPrefix: "Bad-Day Care Manual",
    salutationTemplate: "Operating manual between {sender} & {recipient},",
    introParagraph:
      "When overthinking, deadline stress, or overstimulation hits at 9 PM, guessing hurts. Pre-agree on how we signal space without accidentally triggering rejection panic.",
    secondaryParagraph:
      "Clear signals keep both people steady when one person's battery drops below zero.",
    signOffTemplate: "Zero guessing games on low-battery days — {sender}",
    postscript: "P.S. Asking for 2 hours of quiet ≠ pulling away.",
    focusChips: [
      "Low-battery quiet mode signal",
      "Vent vs. fix preference check",
      "1-tap reassurance ping",
    ],
    focusPlaceholder: "Describe what calms you fastest when overthinking spikes...",
    badgeLabel: "Low-Battery Care",
    variantTag: "pact",
    defaultItems: [
      {
        id: "gz-bp-1",
        label: "Signal 01 · 'Battery 5%'",
        value: "Means 'still fond of you, just fried on screens—I need 90 minutes offline with tea before talking.'",
        meta: "No Spiral Rule",
      },
      {
        id: "gz-bp-2",
        label: "Signal 02 · Fix vs Listen",
        value: "Ask cleanly upfront: 'Do you want logistics help right now, distraction memes, or quiet listening?'",
        meta: "Communication Cue",
      },
      {
        id: "gz-bp-3",
        label: "Signal 03 · Group Bailout",
        value: "Two taps on the wrist means 'Social battery dead—help me wrap up this crowded café politely in 10 mins.'",
        meta: "Wingman Exit",
      },
      {
        id: "gz-bp-4",
        label: "Signal 04 · Reassurance Ping",
        value: "One quick 5-word check-in text before sleeping removes 95% of late-night overthinking.",
        meta: "Sleep Safe",
      },
    ],
    footerStamp: "Overthinking Safe-Mode Active",
  },
  {
    id: "micro-mance-receipt",
    era: "gen-z",
    tool: "heirloom-memento",
    shortLabel: "Micro-Mance Receipt",
    kicker: "Tiny Everyday Care · Itemized Slip",
    title: "MICRO-MANCE WEEKLY RECEIPT",
    dateStampPrefix: "Small Acts > Grand Clichés",
    salutationTemplate: "Billed gently to {recipient},",
    introParagraph:
      "Skip cinematic balloons—real fondness lives in remembering coffee customization, queuing the car track, and sliding a stray ginger-tea order during cramps or meetings.",
    secondaryParagraph:
      "Issued in {city} across small weekdays that actually build steady trust.",
    signOffTemplate: "Zero grandstanding — {sender}",
    postscript: "P.S. Total payable: 1 shared sunset walk & extra crispy fries.",
    focusChips: [
      "Oat milk latte remembered cold",
      "Sent weird cat reel mid-meeting",
      "Texted reached safely home",
    ],
    focusPlaceholder: "Add one tiny thoughtful act from this week...",
    badgeLabel: "Micro-Mance Register",
    variantTag: "receipt",
    defaultItems: [
      {
        id: "gz-mm-1",
        label: "ITEM 01",
        value: "Sent a saved late-night food spot purely because it matched your spice craving.",
        meta: "₹0 · HIGH VALUE",
      },
      {
        id: "gz-mm-2",
        label: "ITEM 02",
        value: "Remembered zero-sugar iced americano order before 9 AM call without asking.",
        meta: "ATTENTIVENESS",
      },
      {
        id: "gz-mm-3",
        label: "ITEM 03",
        value: "Waited peacefully outside cab gate till elevator light turned on.",
        meta: "SAFE REACH",
      },
      {
        id: "gz-mm-4",
        label: "ITEM 04",
        value: "Handed over last piece of garlic naan / momo without pretending to be full.",
        meta: "GENUINE LOVE",
      },
      {
        id: "gz-mm-5",
        label: "ITEM 05",
        value: "Saved an extra hoodie in the car trunk before sudden drizzle hit.",
        meta: "GREEN FLAG",
      },
    ],
    footerStamp: "MICRO-MANCE LOGGED",
  },

  // =========================================================================
  // MILLENNIALS (#12 – #20)
  // =========================================================================
  {
    id: "family-boundary",
    era: "millennial",
    tool: "alignment-pact",
    shortLabel: "In-Law & Family Boundary Shield",
    kicker: "United Home Front · Research-Backed Priority",
    title: "FAMILY & IN-LAW BOUNDARY SHIELD PACT",
    dateStampPrefix: "United Team First",
    salutationTemplate: "Private compact for {sender} & {recipient},",
    introParagraph:
      "Parents love fiercely—and pry relentlessly. Five mutual rules keeping extended-family expectations respectful while protecting our nuclear peace, privacy, and weekend autonomy.",
    secondaryParagraph:
      "Respect toward elders lives comfortably alongside firm household doors when both partners hold the line.",
    signOffTemplate: "Same team outside, gentle peace inside — {sender} & {recipient}",
    postscript: "P.S. Neither partner ever gets thrown under the bus to keep relative drama quiet.",
    focusChips: [
      "Decisions stay private in our room first",
      "Each handles own parents diplomatically",
      "Festival rotation without guilt trips",
    ],
    focusPlaceholder: "Name the tricky family topic or boundary you want shielded...",
    badgeLabel: "Family Boundary Pact",
    variantTag: "pact",
    defaultItems: [
      {
        id: "mil-fb-1",
        label: "Rule 01 · Inner Circle",
        value: "Career moves, finances, and disagreements get discussed indoors between us before any parent weighs in.",
        meta: "Zero Triangle Rule",
      },
      {
        id: "mil-fb-2",
        label: "Rule 02 · Family Spokesperson",
        value: "Each partner handles pushback with their own side kindly so neither spouse plays villain.",
        meta: "Own-Side Shield",
      },
      {
        id: "mil-fb-3",
        label: "Rule 03 · Privacy Visits",
        value: "Unexpected drop-ins or week-long stays get confirmed together calmly at least 72 hours prior.",
        meta: "Calendar Parity",
      },
      {
        id: "mil-fb-4",
        label: "Rule 04 · Festival Rotation",
        value: "Diwali, weddings, and family breaks alternate fairly without silent scorekeeping or martyrdom.",
        meta: "Fair Alternation",
      },
      {
        id: "mil-fb-5",
        label: "Rule 05 · Quiet Grace",
        value: "Respect elders fully—while protecting our private rituals around sleep, work, and downtime.",
        meta: "Adult Balance",
      },
    ],
    footerStamp: "United Couple Front",
  },
  {
    id: "dual-career",
    era: "millennial",
    tool: "alignment-pact",
    shortLabel: "Dual-Career Priority Compact",
    kicker: "Work-Family Balance · Alternating Seasons",
    title: "DUAL-CAREER & SECOND-SHIFT COMPACT",
    dateStampPrefix: "Equal Ambition Agreement",
    salutationTemplate: "Partnership brief — {sender} × {recipient},",
    introParagraph:
      "Two real careers crumble under unequal domestic expectations. This 6-month compact swaps silent burnout for alternating sprint support, relocation fairness, and equal evening bandwidth.",
    secondaryParagraph:
      "Neither partner's promotion requires the other secretly absorbing the entire second shift.",
    signOffTemplate: "Building both dreams cleanly — {sender} & {recipient}",
    postscript: "P.S. Reviewed every quarter over filter coffee before appraisals begin.",
    focusChips: [
      "Q1–Q2 appraisal sprint handoff",
      "Zero default 'second shift' cook duty",
      "Fair relocation veto & trial check",
    ],
    focusPlaceholder: "Enter upcoming work sprint, travel stretch, or career balance goal...",
    badgeLabel: "Career Parity Compact",
    variantTag: "pact",
    defaultItems: [
      {
        id: "mil-dc-1",
        label: "Clause 01 · Lead Season",
        value: "When one partner enters appraisal/launch crunch, the other pre-takes weekday groceries & kitchen lockup.",
        meta: "Sprint Relay",
      },
      {
        id: "mil-dc-2",
        label: "Clause 02 · End Of Day",
        value: "Whoever closes their laptop earlier does not inherit 100% of domestic chores by default.",
        meta: "Time Equity",
      },
      {
        id: "mil-dc-3",
        label: "Clause 03 · Move Rule",
        value: "Job offers involving new cities undergo mutual quality-of-life evaluation—not automatic follower duty.",
        meta: "Equal Footing",
      },
      {
        id: "mil-dc-4",
        label: "Clause 04 · Travel Buffer",
        value: "Work trips leave behind stocked fridge essentials rather than sudden domestic stress.",
        meta: "Handoff Prep",
      },
    ],
    footerStamp: "Equal Ambition Guaranteed",
  },
  {
    id: "anti-roommate",
    era: "millennial",
    tool: "alignment-pact",
    shortLabel: "Anti-Roommate Weekly Reset",
    kicker: "Fighting Autopilot Logistics · Intimacy Shield",
    title: "ANTI-'ROOMMATE SYNDROME' WEEKLY RESET",
    dateStampPrefix: "Romance Beyond Errands",
    salutationTemplate: "Mandatory pause for {sender} & {recipient},",
    introParagraph:
      "Between Slack pings, society WhatsApp alerts, and grocery orders in {city}, even great couples drift into polite business partners. Forty-five protected minutes every Friday wins the week back.",
    secondaryParagraph:
      "Zero talk of EMIs, maid schedules, or family logistics allowed during the timer.",
    signOffTemplate: "Dating my favourite human again — {sender}",
    postscript: "P.S. Mentioning property tax during reset costs two tubs of kulfi.",
    focusChips: [
      "No laptops after 8:30 PM Fridays",
      "Banned topic: groceries & bills",
      "Mandatory balcony chai + eye contact",
    ],
    focusPlaceholder: "Pick the weekday habit you want to swap for real connection...",
    badgeLabel: "Anti-Autopilot Ritual",
    variantTag: "pact",
    defaultItems: [
      {
        id: "mil-ar-1",
        label: "Ban 01 · Zero Logistics",
        value: "No debating tiffin menus, plumber appointments, or weekend cleaning lists for 60 full minutes.",
        meta: "Protected Hour",
      },
      {
        id: "mil-ar-2",
        label: "Ban 02 · Screens Docked",
        value: "Work Outlook and Reels stay docked across the room—only shared music or quiet chai on the table.",
        meta: "Presence First",
      },
      {
        id: "mil-ar-3",
        label: "Swap 03 · Dress Up Slightly",
        value: "Even for a local bandstand walk or irani café trip, step out of tired home shorts once a week.",
        meta: "Intentionality",
      },
      {
        id: "mil-ar-4",
        label: "Check 04 · Curiosity Line",
        value: "Ask one real question about how they changed this month—not just how their boss behaved today.",
        meta: "Anti-Roommate",
      },
    ],
    footerStamp: "Not Just Housemates",
  },
  {
    id: "orkut-scrap",
    era: "millennial",
    tool: "retro-frame",
    shortLabel: "2000s Orkut Scrap Testimonial",
    kicker: "2007 Cybercafé Nostalgia · Wall Testimonial",
    title: "CLASSIC ORKUT TESTIMONIAL SCRAP",
    dateStampPrefix: "99% Trusty · 100% Cool · 100% Warm",
    salutationTemplate: "Scrapped straight to {recipient}'s wall,",
    introParagraph:
      "Channeling 2008 college computer-lab butterflies, Yahoo Messenger buzzes, Café Barista loyalty cards, and writing overly dramatic compliments we never deleted.",
    secondaryParagraph:
      "Before algorithms ruined public flirting, friends actually read these carefully at home.",
    signOffTemplate: "Signing your scrap with bold blue ink — {sender}",
    postscript: "P.S. Consider this the permanent upgrade to our college crush scrap.",
    focusChips: [
      "Barista iced espresso & college notes",
      "Yahoo Messenger Nudge throwback",
      "100% Cool / Trusty / Charming rating",
    ],
    focusPlaceholder: "Write your favourite nostalgic inside detail from college/early 20s...",
    badgeLabel: "2007 Scrapbook Edition",
    variantTag: "orkut-scrap",
    defaultItems: [
      {
        id: "mil-os-1",
        label: "Trusty / Cool / Sexy Bar",
        value: "Trusty: ♥♥♥  |  Cool: ♥♥♥  |  Life Partner Material: ♥♥♥♥♥",
        meta: "Original Scrap Meter",
      },
      {
        id: "mil-os-2",
        label: "Who Are You To Me?",
        value: "Official co-conspirator through college canteens, burnt Maggi, first salary treats & monsoon cabs.",
        meta: "Wall Intro",
      },
      {
        id: "mil-os-3",
        label: "Favourite Memory Token",
        value: "Sending 'BUZZ!!!' on slow Wi-Fi just to see your green online dot pop back up past midnight.",
        meta: "Cybercafé Era",
      },
      {
        id: "mil-os-4",
        label: "Enduring Testimonial",
        value: "Turns out that person teasing you beside the stationery Xerox queue actually stayed steady through life.",
        meta: "Pinned On Top Wall",
      },
    ],
    footerStamp: "Fan Club • Verified Cool",
  },
  {
    id: "meet-parents-brief",
    era: "millennial",
    tool: "retro-frame",
    shortLabel: "Meet-The-Parents Wingman Brief",
    kicker: "Classified Tea-Table Survival Dossier",
    title: "PRE-PARENTS INTRO WINGMAN BRIEF",
    dateStampPrefix: "Classified Tea Protocol",
    salutationTemplate: "Field cheat-sheet for {recipient} (Operative),",
    introParagraph:
      "Stepping into polite Indian family drawing-room interrogation requires calm inside intelligence. Memorize these four notes and keep one secret ankle-tap exit cue ready.",
    secondaryParagraph:
      "Zero awkwardness when you already know whose chai preference wins over Grandma immediately.",
    signOffTemplate: "In your corner across the sofa — {sender}",
    postscript: "P.S. Mentioning extra ginger in chai scores immediate +15 bonus points.",
    focusChips: [
      "Mithai box etiquette + polite tea rules",
      "Uncle's career / package deflection line",
      "Secret rescue wink to escape politely",
    ],
    focusPlaceholder: "Add one key family quirk, pet topic, or sweet detail to nail...",
    badgeLabel: "Tea-Table Intelligence",
    variantTag: "wingman-brief",
    defaultItems: [
      {
        id: "mil-mp-1",
        label: "Intel 01 · Sweet Box Move",
        value: "Arrive with roasted kaju-pista barfi or neighbourhood bakery mithai—never turn up empty-handed.",
        meta: "First Impression",
      },
      {
        id: "mil-mp-2",
        label: "Intel 02 · Safe Topics",
        value: "Ask about their childhood street or old family dog; steer politely past salary comparisons or cricket rage.",
        meta: "Tea Conversation",
      },
      {
        id: "mil-mp-3",
        label: "Intel 03 · Deflection Protocol",
        value: "If Auntie probes marriage timelines too fast, smile smoothly and say 'Both of us believe in timing it calmly.'",
        meta: "Diplomacy Script",
      },
      {
        id: "mil-mp-4",
        label: "Intel 04 · Emergency Signal",
        value: "'Need to check on my parked car' = polite 15-minute reset walk outside together immediately.",
        meta: "Wingman Bailout",
      },
    ],
    footerStamp: "Eyes Only · Tea Safe",
  },
  {
    id: "highway-cd",
    era: "millennial",
    tool: "mixtape-card",
    shortLabel: "Highway CD / Pritam & KK Pass",
    kicker: "MP3 Disc Case Liner · Road-Trip Classic",
    title: "HIGHWAY PRITAM & KK MIXTAPE CD",
    dateStampPrefix: "Lonavala / Murthal Drive",
    salutationTemplate: "Burned cleanly onto disc for {recipient},",
    introParagraph:
      "Five golden-era 2005–2015 Hindi road-trip tracks crafted for rolled-down highway windows, monsoon wipers, and bad chorus singing past {city}.",
    secondaryParagraph:
      "No algorithm skips allowed once the toll booth clears.",
    signOffTemplate: "Aux locked cleanly — {sender}",
    postscript: "P.S. Includes mandatory bun-maska pit-stop rule during Track 03.",
    focusChips: [
      "YJHD Kabira & Ilahi highway stretch",
      "KK & Emraan Hashmi rainy classics",
      "Dil Chahta Hai friend-trip nostalgia",
    ],
    focusPlaceholder: "Name the exact highway stretch or favourite 2000s artist...",
    badgeLabel: "700MB Audio CDR Liner",
    variantTag: "highway-cd",
    defaultItems: [
      {
        id: "mil-cd-1",
        label: "Track 01 · Expressway On-Ramp",
        value: "Koi Kahe Kehta Rahe / Dil Chahta Hai — Shankar-Ehsaan-Loy",
        meta: "Mood: Leaving traffic",
      },
      {
        id: "mil-cd-2",
        label: "Track 02 · Toll-Gate Tea Stop",
        value: "Zara Sa — KK & Pritam",
        meta: "Mood: Monsoon rain",
      },
      {
        id: "mil-cd-3",
        label: "Track 03 · Sunset Valley View",
        value: "Ilahi — Arijit & Pritam",
        meta: "Mood: Windows down",
      },
      {
        id: "mil-cd-4",
        label: "Track 04 · Highway Dhaba",
        value: "Pehli Nazar Mein — Atif Aslam",
        meta: "Mood: Eye lock over chai",
      },
      {
        id: "mil-cd-5",
        label: "Track 05 · Return Midnight",
        value: "Aankhon Mein Teri (Ajab Si) — KK",
        meta: "Mood: Soft quiet grin",
      },
    ],
    footerStamp: "Recorded At 52x Speed",
  },
  {
    id: "burnout-aid",
    era: "millennial",
    tool: "heirloom-memento",
    shortLabel: "Bad-Week Burnout First-Aid",
    kicker: "Dyadic Coping · Zero-Advice Relief",
    title: "BRUTAL WORKWEEK FIRST-AID KIT",
    dateStampPrefix: "Emergency Sanity Vouchers",
    salutationTemplate: "Ready in emergency for {recipient},",
    introParagraph:
      "When back-to-back calls, commute fatigue, and unpaid domestic pressure drain your peace in {city}, deploy these immediate zero-fixing care passes right away.",
    secondaryParagraph:
      "Sometimes relief means quiet listening and someone else handling dinner without being asked twice.",
    signOffTemplate: "Carrying half tonight's weight — {sender}",
    postscript: "P.S. Valid immediately without asking 'Are you sure?'.",
    focusChips: [
      "Zero work talk after 8:30 PM",
      "Dinner + kitchen reset pre-done",
      "Uninterrupted Sunday morning sleep-in",
    ],
    focusPlaceholder: "Write the best relief act your partner wishes you'd cover tonight...",
    badgeLabel: "Workweek Rescue Kit",
    variantTag: "receipt",
    defaultItems: [
      {
        id: "mil-ba-1",
        label: "RELIEF 01",
        value: "Tonight I silently own dinner ordering, serving, dishes & next-morning breakfast setup.",
        meta: "ZERO DECISION LOAD",
      },
      {
        id: "mil-ba-2",
        label: "RELIEF 02",
        value: "30-minute pure vent window on the couch—strictly zero unsolicited boss-fixing lectures.",
        meta: "NO-ADVICE MODE",
      },
      {
        id: "mil-ba-3",
        label: "RELIEF 03",
        value: "Tomorrow 8 AM coffee tray delivered calmly while you stay curled under the blanket till 10.",
        meta: "SLEEP GUARANTEE",
      },
      {
        id: "mil-ba-4",
        label: "RELIEF 04",
        value: "Quiet 20-minute post-dinner drive with zero errands and gentle acoustic tunes.",
        meta: "DECOMPRESS",
      },
    ],
    footerStamp: "SANITY RESTORED",
  },
  {
    id: "first-flat-manifesto",
    era: "millennial",
    tool: "heirloom-memento",
    shortLabel: "First-Flat & Financial Team Plaque",
    kicker: "House Keys, SIPs & Shared Dreams",
    title: "OUR FIRST FLAT & HOUSEHOLD CHARTER",
    dateStampPrefix: "Duplicate Key Celebration",
    salutationTemplate: "Stamped over bare floors for {sender} & {recipient},",
    introParagraph:
      "Somewhere between arguing over broker deposits, curtain colours, joint SIP budgets, and midnight dal on the floor without a dining table, we built a home in {city}.",
    secondaryParagraph:
      "Here stands what this address promises regardless of how tight early EMIs feel.",
    signOffTemplate: "Same side on every balance sheet — {sender} & {recipient}",
    postscript: "P.S. Framed beside the main entrance beside our spare helmet keys.",
    focusChips: [
      "First chai drunk on floor cartons",
      "No angry sleep despite money stress",
      "Balcony sanctuary kept clutter-free",
    ],
    focusPlaceholder: "Add one goofy household pledge or home milestone...",
    badgeLabel: "First Key Commemorative",
    variantTag: "plaque",
    defaultItems: [
      {
        id: "mil-ff-1",
        label: "Pledge 01 · First Night",
        value: "Paper-plate chai on unpacked cartons remains permanently documented as five-star dining.",
        meta: "Origin Stamp",
      },
      {
        id: "mil-ff-2",
        label: "Pledge 02 · Financial Calm",
        value: "Monthly EMIs and investments stay transparent without blame—we tackle surprises side-by-side.",
        meta: "SIP / Budget Pact",
      },
      {
        id: "mil-ff-3",
        label: "Pledge 03 · Safe Corner",
        value: "At least one armchair or balcony spot stays work-call-free for tea and quiet sunsets.",
        meta: "Balcony Rule",
      },
      {
        id: "mil-ff-4",
        label: "Pledge 04 · Open Door",
        value: "Warm hospitality to true friends—calm boundaries with unannounced society noseyness.",
        meta: "House Standard",
      },
    ],
    footerStamp: "Keys Shared • Home Built",
  },
  {
    id: "nofaff-dossier",
    era: "millennial",
    tool: "guess-card",
    shortLabel: "No-Faff Match Dossier (Interactive)",
    kicker: "Intentional Dating · Interactive Guess & Values",
    title: "NO-FAFF PURPOSEFUL MATCH DOSSIER",
    dateStampPrefix: "Zero Pen-Pal Fatigue",
    salutationTemplate: "Real-talk card for {recipient},",
    introParagraph:
      "Skips vague 3-month texting marathons with a light quiz: tap the non-negotiable lifestyle dealbreaker you think matches {sender}'s Sunday truth best.",
    secondaryParagraph:
      "Honest values + warm humour saves good Millennials years of accidental situationships.",
    signOffTemplate: "Ready to meet offline over filter kaapi — {sender}",
    postscript: "P.S. Correct guess locks Thursday 7 PM coffee cleanly.",
    focusChips: [
      "Zero situationships — intentional dating",
      "City anchors & future flexibility",
      "Kindness toward service staff & dogs",
    ],
    focusPlaceholder: "Drop your top real non-negotiable green flag cleanly...",
    badgeLabel: "Tap My #1 Green Flag Non-Negotiable",
    variantTag: "guess",
    defaultBluffIndex: 0,
    defaultRevealNote:
      "Spot on: emotional steadiness + respectful communication > smooth talking every single time.",
    defaultItems: [
      {
        id: "mil-nfd-1",
        label: "Signal A",
        value: "Direct clarity over vague situationships—shows warmth through reliable follow-through, not grand words.",
        meta: "Values anchor",
      },
      {
        id: "mil-nfd-2",
        label: "Signal B",
        value: "Quietly tips service staff well and handles travel delays without throwing tantrums.",
        meta: "Public grace",
      },
      {
        id: "mil-nfd-3",
        label: "Signal C",
        value: "Values calm Saturday mornings over forced nightlife and respects both partner's solo hobbies.",
        meta: "Lifestyle rhythm",
      },
    ],
    footerStamp: "Aligned & Intentional",
  },

  // =========================================================================
  // 80s KE AASHIQ (#12 – #20)
  // =========================================================================
  {
    id: "cassette-side-ab",
    era: "80s-ashiq",
    tool: "mixtape-card",
    shortLabel: "T-Series Cassette (Side A & B)",
    kicker: "T-Series / HMV C-60 Magnetic Mixtape Inlay",
    title: "SUNAHRI CASSETTE: SIDE A & SIDE B",
    dateStampPrefix: "Chrome Tape · Recorded With Sabr",
    salutationTemplate: "Faarmaish-e-Khaas: {recipient} ke naam,",
    introParagraph:
      "Radio Vivid Bharti ke saamne intezaar karke aur double-deck par Record dabaakar badi mehnat se saje Kishore, Lata aur Rafi saheb ke naghme.",
    secondaryParagraph:
      "Har gaane ke peeche {city} ki kisi dhalati shaam ya chhat ki chhaon ki kahani chhupi hai.",
    signOffTemplate: "Aapke tape-recorder ke liye, {sender}",
    postscript: "P.S. Pencil se tape seedhi karne ki zaroorat pade toh yeh safha yaad kar lijiyega.",
    focusChips: [
      "Kishore Da & Rajesh Khanna Golden Mix",
      "Chandni — Lata ji aur Shiv-Hari sur",
      "Jagjit Singh Shaam-e-Ghazal Tape",
    ],
    focusPlaceholder: "Likhein woh khaas geet ya cassette ki yaad...",
    badgeLabel: "HMV C-60 Side A / Side B",
    variantTag: "cassette",
    defaultItems: [
      {
        id: "80s-cs-1",
        label: "Side A · 01",
        value: "Pal Pal Dil Ke Paas — Kishore Kumar",
        meta: "Aaghaaz • 04:12",
      },
      {
        id: "80s-cs-2",
        label: "Side A · 02",
        value: "Chura Liya Hai Tumne Jo — Asha Bhosle & Rafi",
        meta: "Shaam ki mehfil",
      },
      {
        id: "80s-cs-3",
        label: "Side A · 03",
        value: "Tere Mere Milan Ki Yeh Raina — Lata & Kishore",
        meta: "Rimjhim barsaat",
      },
      {
        id: "80s-cs-4",
        label: "Side B · 01",
        value: "Tumko Dekha Toh Yeh Khayal Aaya — Jagjit Singh",
        meta: "Chhat ki chaandni",
      },
      {
        id: "80s-cs-5",
        label: "Side B · 02",
        value: "Mere Haathon Mein Nau Nau Choodiyan — Chandni",
        meta: "Khushi ka daur",
      },
    ],
    footerStamp: "C-60 Magnetic Tape Recorded",
  },
  {
    id: "archies-card",
    era: "80s-ashiq",
    tool: "retro-frame",
    shortLabel: "Archies Double-Fold Card",
    kicker: "Archies Gallery Collector · Floral Foil Card",
    title: "ARCHIES EMBOSSED GREETING CARD",
    dateStampPrefix: "Printed Sentiment • Keepsake Shoebox",
    salutationTemplate: "Azeez-tareen {recipient},",
    introParagraph:
      "Dukaan mein tees cards dekhne ke baad chuna gaya woh ek khaas card—jiske andar do chaar lafz haath se likhne mein poori raat lag gayi.",
    secondaryParagraph:
      "Ribbon bandhe shoebox mein sukhe gulab ke saath hifazat se rakhne ke laayak.",
    signOffTemplate: "Nayaab nazakat ke saath, {sender}",
    postscript: "P.S. Card ke kone par tareekh aaj bhi waisi hi mehfooz hai.",
    focusChips: [
      "Pehli saalgirah ya birthday greeting",
      "Chupke se bag mein rakha card",
      "Mogra phool aur pyara sher",
    ],
    focusPlaceholder: "Card ke andar likha woh sabse khaas lafz likhein...",
    badgeLabel: "Archies Collector Edition",
    variantTag: "archies-floral",
    defaultItems: [
      {
        id: "80s-ac-1",
        label: "Baahar Ka Safha (Cover)",
        value: "Khamoshiyan bhi keh jaati hain woh fasaane, jinhe lafzon ka sahara nahi chahiye hota.",
        meta: "Cover Embossed",
      },
      {
        id: "80s-ac-2",
        label: "Andar Ki Ibarat",
        value: "Aapke aane se rozmarra ki choti baatein bhi kisi purane naghme jaisi meethi ho gayin.",
        meta: "Handwritten Left",
      },
      {
        id: "80s-ac-3",
        label: "Dil Ki Dua",
        value: "Har itwaar aisi hi adrak chai aur muskurahat hum dono ke hisse aati rahe.",
        meta: "Right Ink Note",
      },
      {
        id: "80s-ac-4",
        label: "Tareekh & Jagah",
        value: "Sambhal kar rakha gaya — {city} ki ek suhani shaam.",
        meta: "Shoebox Safe",
      },
    ],
    footerStamp: "Ribbon-Tied Keepsake",
  },
  {
    id: "antardeshiya-inland",
    era: "80s-ashiq",
    tool: "retro-frame",
    shortLabel: "Sky-Blue Antardeshiya Letter",
    kicker: "Indian Post · Antardeshiya Patra (25 Paise)",
    title: "NEELA ANTARDESHIYA DAAK KHAT",
    dateStampPrefix: "Registered By Longing • Postmarked",
    salutationTemplate: "Mere mohtaram {recipient},",
    introParagraph:
      "Jab shehron ke beech sirf dakiye ka intezaar aur teen-fold neela kagaz hi sahara tha—kone kone mein bhar kar bheji gayi dil ki poori haqeeqat.",
    secondaryParagraph:
      "Har lafz chaar rough pages ke baad saaf syahi mein utaara gaya hai.",
    signOffTemplate: "Jawab ke intezaar mein, aapka {sender}",
    postscript: "P.S. Khat padh kar chhat ki hawa mein ek baar muskura zaroor dijiyega.",
    focusChips: [
      "Door shehar se ghar bheja khat",
      "Daakiye ki ghanti aur khushi",
      "Kone par sukhi tulsi ya ittar",
    ],
    focusPlaceholder: "Likhein kis shehar aur kis shaam ki yaad is khat mein hai...",
    badgeLabel: "Antardeshiya • Daak",
    variantTag: "inland-blue",
    defaultItems: [
      {
        id: "80s-al-1",
        label: "Pehla Fold · Khairiyat",
        value: "Yahan {city} mein barsaat shuru ho gayi hai, aur har chai ki pyali aapki yaad dilati hai.",
        meta: "Postmark 01",
      },
      {
        id: "80s-al-2",
        label: "Beech Ka Safha",
        value: "Chhutiyan aane mein abhi chaudah din baaki hain, par aapke pichhle khat ko kal phir do baar padha.",
        meta: "Fold Line II",
      },
      {
        id: "80s-al-3",
        label: "Margin Note (Kone Mein)",
        value: "Kam jagah bachi thi isliye kone par likh raha hoon—sabse zyada yaad shaam paanch baje aati hai.",
        meta: "Blue Margin Ink",
      },
      {
        id: "80s-al-4",
        label: "Aakhri Pata",
        value: "Agle mangalwar subah dakiye ka intezaar rahega.",
        meta: "25p Stamp Sealed",
      },
    ],
    footerStamp: "By Indian Post • Hand-Folded",
  },
  {
    id: "library-parchi",
    era: "80s-ashiq",
    tool: "retro-frame",
    shortLabel: "Library Book Secret Parchi",
    kicker: "Kitaab Ke Beech Chhupi Parchi · Chori-Chhupe",
    title: "KITAAB KE PANNE MEIN CHHUPI PARCHI",
    dateStampPrefix: "Page #42 Margin Note",
    salutationTemplate: "Sirf {recipient} ki nazron ke liye,",
    introParagraph:
      "Buzurgon aur saheliyon ki nazar bachaakar college library ki kitaab ya copy ke aakhri panne mein mod kar chhupaya gaya chhota sa kagaz.",
    secondaryParagraph:
      "Kam lafzon mein poori guftagu keh dene ki woh purani adaa aaj bhi lajawab hai.",
    signOffTemplate: "Nazron ke ishare se — {sender}",
    postscript: "P.S. Padhne ke baad kitaab waapas karte waqt bas halka sa sar hila dijiyega.",
    focusChips: [
      "Library table par di gayi kitaab",
      "Bus stop par haath mein thamaai parchi",
      "Dost ke zariye bheja paigham",
    ],
    focusPlaceholder: "Chhote se kagaz ka apna pyara sandesh likhein...",
    badgeLabel: "Slipped Margin Parchi",
    variantTag: "library-parchi",
    defaultItems: [
      {
        id: "80s-lp-1",
        label: "Page #42 Pe Mark",
        value: "'Aaj canteen mein sabke saamne kuch bol na paaya—aapki neeli bindi par nazar ruk gayi thi.'",
        meta: "Blue Fountain Ink",
      },
      {
        id: "80s-lp-2",
        label: "Kal Ka Waqt",
        value: "'Kal shaam 4:30 baje purani stationery dukaan ke baahar woh novel lautane aaiyega.'",
        meta: "Gentle Plan",
      },
      {
        id: "80s-lp-3",
        label: "Chhota Sher",
        value: "'Bheed mein bhi bas ek hi chehra nazar aata hai, baaki sab dhundhla jaata hai.'",
        meta: "Margin Couplet",
      },
    ],
    footerStamp: "Folded Inside Page #42",
  },
  {
    id: "cinema-shoebox",
    era: "80s-ashiq",
    tool: "heirloom-memento",
    shortLabel: "Cinema Ticket & Shoebox Frame",
    kicker: "Matinee Ticket Stub & Pressed Rose Archive",
    title: "SINGLE-SCREEN TICKET & SHOEBOX YAADEIN",
    dateStampPrefix: "Balcony Row G • Shoebox Preserved",
    salutationTemplate: "Sambhali hui daulat: {sender} × {recipient},",
    introParagraph:
      "Jab andhere cinema hall ka interval aur ₹4 ki ticket stub sabse bada khazana hoti thi—dekhi gayi film, interval samosa aur sukhe gulab ka keepsake frame.",
    secondaryParagraph:
      "Waqt badalta hai, par ribbon bandha shoebox har mulaqat zinda rakhta hai.",
    signOffTemplate: "Yaadon ke bakse se — {sender} & {recipient}",
    postscript: "P.S. Aaj bhi us hall ke saamne se guzarte waqt muskaan aa jaati hai.",
    focusChips: [
      "Balcony ticket + interval kulfi",
      "Dilwale / Chandni matinee show",
      "Pressed rose wrapped in butter paper",
    ],
    focusPlaceholder: "Likhein woh film ya hall jahan pehli matinee saath dekhi...",
    badgeLabel: "Shoebox Archive Frame",
    variantTag: "shoebox",
    defaultItems: [
      {
        id: "80s-csb-1",
        label: "TICKET STUB · NO. 014",
        value: "Single-Screen Matinee 3:00 PM • Balcony Seat G-12 & G-13 (Corner Seats).",
        meta: "ADMIT ONE • ₹4.50",
      },
      {
        id: "80s-csb-2",
        label: "INTERVAL MEMENTO",
        value: "Do Garam Samose, ek Thums Up ki kaanch ki botal aur poori interval ki khilkhilahat.",
        meta: "15 MIN BREAK",
      },
      {
        id: "80s-csb-3",
        label: "PRESSED FLOWER",
        value: "Purani diary ke beech dabaya gaya laal gulab—jiski khushbu ab bhi mehsoos hoti hai.",
        meta: "DRIED ROSE SEAL",
      },
      {
        id: "80s-csb-4",
        label: "PARKING WALK",
        value: "Cycle / scooter par baarish se bachte hue {city} ki galiyon se ghar wapsi.",
        meta: "5:45 PM MEMORY",
      },
    ],
    footerStamp: "Preserved From 1980s Shoebox",
  },
  {
    id: "chhat-festival",
    era: "80s-ashiq",
    tool: "alignment-pact",
    shortLabel: "Baraamda & Festival Parampara Pact",
    kicker: "Diwali, Eid & Karva Chauth Roof Rituals",
    title: "CHHAT & TYOHAAR PARAMPARA FOLIO",
    dateStampPrefix: "Roshni, Chaand Aur Mithai",
    salutationTemplate: "Tyohaar ki mubarakbaad — {sender} × {recipient},",
    introParagraph:
      "Buzurgon aur poore parivar ke beech chhat par diye jalaate hue, Eid ka chaand dekhte waqt ya mehandi ke rang chupchaap dikhaate hue banti parampara.",
    secondaryParagraph:
      "Ghar sirf deewaron se nahi, inhi har saal dohraaye jaane wale chhote tyohaaron se sajta hai.",
    signOffTemplate: "Har tyohaar saath manane ki dua — {sender} & {recipient}",
    postscript: "P.S. Aapki pasand ki kaju-barfi plate sabse alag rakhi jaati hai.",
    focusChips: [
      "Diwali chhat ke diye & mithai",
      "Karva / Eid chaand ka intezaar",
      "Sawan jhoola aur mogra gajra",
    ],
    focusPlaceholder: "Apne ghar ke sabse pyare festival ritual ko darj karein...",
    badgeLabel: "Festival Blessing Folio",
    variantTag: "plaque",
    defaultItems: [
      {
        id: "80s-cf-1",
        label: "Ritual 01 · Chhat Ke Diye",
        value: "Hawa se bujhte diyon ko haath ki aad dekar saath jalaana aur peeche khade hokar muskurana.",
        meta: "Roshni Shaam",
      },
      {
        id: "80s-cf-2",
        label: "Ritual 02 · Pehli Mithai",
        value: "Sabhi mehmanon se nazar bachaakar ghar ki bani besan laddu ya sewai pehle ek doosre ko khilana.",
        meta: "Meetha Shagun",
      },
      {
        id: "80s-cf-3",
        label: "Ritual 03 · Chupke Se Gajra",
        value: "Subah pooja ya dawat se pehle aangan ke paas taaza mogra gajra ya attar ki shishi chhod dena.",
        meta: "Nazakat Tradition",
      },
      {
        id: "80s-cf-4",
        label: "Ritual 04 · Buzurgon Ka Aashirwad",
        value: "Har festival par maa-baap ke pair chhu kar unki purani kahaniyan phir se sunna.",
        meta: "Sanskaar",
      },
    ],
    footerStamp: "Parampara & Sukoon",
  },
  {
    id: "coded-glossary",
    era: "80s-ashiq",
    tool: "guess-card",
    shortLabel: "Coded Signals Dictionary (Paheli)",
    kicker: "Buzurgon Ke Saamne Chhupa Ishara • Interactive",
    title: "SIRF HUM DONO JAANTE HAIN: CODE GLOSSARY",
    dateStampPrefix: "Pocket Signal Cipher",
    salutationTemplate: "Aankhon ke ishare: {recipient} ke liye,",
    introParagraph:
      "Buzurgon aur mehfil ki nigahon ke beech, sirf hum dono ke chhote ishare poori baat keh dete the. Chuniye woh ek raaz jo aaj bhi bilkul sach hai.",
    secondaryParagraph:
      "Bina phone ke zamane mein bharosa aur nazar hi sabse tez message the.",
    signOffTemplate: "Aapka hum-raaz — {sender}",
    postscript: "P.S. Sahi jawab par shaam ki chai mein double adrak paka.",
    focusChips: [
      "Chhat par dupatta sukhana = shaam 5 baje",
      "Radio par ghazal badalna = narazgi door",
      "Chai mein cheeni poochhna = sab theek hai",
    ],
    focusPlaceholder: "Apna ek khufiya ishara ya code jodein...",
    badgeLabel: "Bujho Hamara Sabse Khaas Ishara",
    variantTag: "guess",
    defaultBluffIndex: 0,
    defaultRevealNote:
      "Bilkul sahi pehchana! Chhat ya balcony ka woh chhota sa ishara poore din ki thakaan mita deta tha.",
    defaultItems: [
      {
        id: "80s-cg-1",
        label: "Ishara 01",
        value: "Chhat ki munder par paanch baje nazar aana = 'Aaj raat ghar se bahar sair ke liye chalna hai.'",
        meta: "Terrace signal",
      },
      {
        id: "80s-cg-2",
        label: "Ishara 02",
        value: "Ghar mein mehmaanon ke saamne chai ke do cup laana = 'Thodi der baad aangan mein baat hogi.'",
        meta: "Rasoi code",
      },
      {
        id: "80s-cg-3",
        label: "Ishara 03",
        value: "Kishore da ki cassette dobara 'Play' par lagana = 'Subah wali chhoti nok-jhok ab khatam.'",
        meta: "Manana tune",
      },
    ],
    footerStamp: "Sirf Hum Dono Ka Cipher",
  },
  {
    id: "ghazal-diwan",
    era: "80s-ashiq",
    tool: "retro-frame",
    shortLabel: "Handwritten Shayari Diwan Page",
    kicker: "Bayaz Diary Sheet · Gulzar, Faiz & Adaab",
    title: "SHAYARI AUR BAYAZ DIWAN SAFHA",
    dateStampPrefix: "Diary Page #108 • Qalam Edition",
    salutationTemplate: "Nazar-e-Shauq: {recipient},",
    introParagraph:
      "Ek purani leather-bound diary ke panne par syahi se utaare gaye woh sher jo roz ki guftagu mein kahi nahi jaate par har muskaan mein zinda rehte hain.",
    secondaryParagraph:
      "Likhte waqt haath thoda dheema rakha gaya hai taaki har lafz dil se guzre.",
    signOffTemplate: "Qalam aur adaab se — {sender}",
    postscript: "P.S. Chaandni raat mein yeh sher aahista aawaz mein padhiyega.",
    focusChips: [
      "Barish aur adrak chai shayari",
      "Doori mein intezaar ka sher",
      "Muskurahat aur aankhon ka adaab",
    ],
    focusPlaceholder: "Apna pasandida do-line sher ya khayal likhein...",
    badgeLabel: "Handwritten Bayaz Sheet",
    variantTag: "ghazal-diwan",
    defaultItems: [
      {
        id: "80s-gd-1",
        label: "Sher 01 · Pehli Nazar",
        value: "Na jaane kaunsa jaadu tha us shaam ki khamoshi mein, humne nazron se kaha aur unhone sab sun liya.",
        meta: "Matla",
      },
      {
        id: "80s-gd-2",
        label: "Sher 02 · Chai Aur Saath",
        value: "Badi badi mehfilon se humein kya lena—ek pyali chai, ek chhat aur aapki baat hi kaafi hai.",
        meta: "Sukoon",
      },
      {
        id: "80s-gd-3",
        label: "Sher 03 · Waqt Ka Sabr",
        value: "Umar guzarti rahi apne kaam aur parivar mein, par aapke naam ki muskaan bilkul nayaab rahi.",
        meta: "Maqta",
      },
    ],
    footerStamp: "Bayaz-e-Mohabbat",
  },
  {
    id: "silver-jubilee",
    era: "80s-ashiq",
    tool: "heirloom-memento",
    shortLabel: "25th / Silver-Jubilee Honor Scroll",
    kicker: "Sadiyon Ka Saath · Ceremonial Tribute Scroll",
    title: "SAATH AUR SABR KA SUNEHRI SAMMAN PATRA",
    dateStampPrefix: "25+ Saal • Parivar & Prem",
    salutationTemplate: "Teh-e-dil se samman — {sender} × {recipient},",
    introParagraph:
      "Beech mein aayi mushkilein, bachchon ki parwarish, ghar ki zimmedariyan aur saath guzare har tyohaar ka yeh sunehri samman patra—khamosh qurbaniyon ka shukriya.",
    secondaryParagraph:
      "Aaj ke bacchon ke liye misaal aur ek-doosre ke liye zindagi bhar ka fakhra.",
    signOffTemplate: "Aapke har saal ko salaam — {sender}",
    postscript: "P.S. Frame karke drawing room ki sabse roshan deewar par sajayein.",
    focusChips: [
      "25th Silver Jubilee anniversary tribute",
      "Children thanking parents silently",
      "Decades of morning chai together",
    ],
    focusPlaceholder: "Likhein kis khaas saal ya mushkil daur ko saath paar karne ki tareef hai...",
    badgeLabel: "Silver-Jubilee Samman",
    variantTag: "jubilee",
    defaultItems: [
      {
        id: "80s-sj-1",
        label: "Daur I · Shuruwati Ghar",
        value: "Kam saadhanon mein bhi aap dono ne sabr aur izzat ke saath ek khoobsurat aangan khada kiya.",
        meta: "Neenv",
      },
      {
        id: "80s-sj-2",
        label: "Daur II · Parwarish & Tyag",
        value: "Khud ki chhoti khwahishein peeche rakh kar poore parivar ko hamesha sabse aage rakha.",
        meta: "Qurbani",
      },
      {
        id: "80s-sj-3",
        label: "Daur III · Aankhon Ka Bharosa",
        value: "Bheed ho ya shor, aaj bhi aap dono ek doosre ki ek nazar se haal samajh lete hain.",
        meta: "Hamrahi",
      },
      {
        id: "80s-sj-4",
        label: "Daur IV · Aane Wale Saal",
        value: "Ab sirf aaraam, lambi subah ki sair aur bina kisi fikr ke saath baithkar chai peene ka daur.",
        meta: "Dua & Sukoon",
      },
    ],
    footerStamp: "25 Years of Grace",
  },
];

export const BLUEPRINT_BY_ID: Record<BlueprintPresetId, KeepsakeBlueprint> = Object.fromEntries(
  KEEPSAKE_BLUEPRINTS.map((bp) => [bp.id, bp])
) as Record<BlueprintPresetId, KeepsakeBlueprint>;

export function getBlueprintsForTool(
  tool: ToolId,
  era: GenerationVibe
): KeepsakeBlueprint[] {
  return KEEPSAKE_BLUEPRINTS.filter((bp) => bp.tool === tool && bp.era === era);
}

export function resolveBlueprint(
  tool: BlueprintToolId,
  era: GenerationVibe,
  requestedPresetId?: BlueprintPresetId
): KeepsakeBlueprint {
  if (requestedPresetId && BLUEPRINT_BY_ID[requestedPresetId]) {
    const candidate = BLUEPRINT_BY_ID[requestedPresetId];
    if (candidate.tool === tool) return candidate;
  }
  const forEra = getBlueprintsForTool(tool, era);
  if (forEra.length > 0) return forEra[0];
  const anyForTool = KEEPSAKE_BLUEPRINTS.find((bp) => bp.tool === tool);
  return anyForTool ?? KEEPSAKE_BLUEPRINTS[0];
}
