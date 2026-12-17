import type { RomanticMoodId, TimelineMilestone, VoiceStyle } from "@/types/lovekarlo";

export type IshqMoodId = RomanticMoodId;

export interface IshqEnvelopeTemplate {
  trigger: string;
  paragraphs: [string, string];
  postscript: string;
}

export interface IshqMoodPreset {
  id: IshqMoodId;
  label: string;
  shortTag: string;
  cueLine: string;
  voiceStyle: VoiceStyle;
  songWhisper: string;
  defaultWhisper: string;
  envelopes: [
    IshqEnvelopeTemplate,
    IshqEnvelopeTemplate,
    IshqEnvelopeTemplate,
    IshqEnvelopeTemplate,
  ];
}

export interface MemorySparkPreset {
  id: string;
  label: string;
  milestone: string;
  placeAndTime: string;
  visualDetail: string;
  tinyMoment: string;
}

export const MEMORY_SPARK_PRESETS: MemorySparkPreset[] = [
  {
    id: "barsaat-cutting-chai",
    label: "Barsaat & Cutting Chai",
    milestone: "First Monsoon Chai",
    placeAndTime: "Roadside tapri under leaking awning, 6:40 PM",
    visualDetail: "fogged-up glasses & rain dripping off the shop tin roof",
    tinyMoment: "two steaming cutting chais, wet shoes, and laughing through the thunder",
  },
  {
    id: "last-metro",
    label: "Missed Last Metro",
    milestone: "The Late Walk Home",
    placeAndTime: "Outside Rajiv Chowk Gate 3, 10:55 PM",
    visualDetail: "empty concrete steps under warm yellow station lights",
    tinyMoment: "splitting roasted peanuts on empty steps because neither of us wanted to leave",
  },
  {
    id: "midnight-kulfi",
    label: "Midnight Kulfi Run",
    milestone: "11:45 PM Ice Cream Pact",
    placeAndTime: "Empty street lamp corner near home",
    visualDetail: "melted pistachio kulfi on both our fingers",
    tinyMoment: "arguing over who took the bigger bite while humming old Kishore Kumar songs",
  },
  {
    id: "chaandni-terrace",
    label: "Terrace Under The Chaand",
    milestone: "Our Quiet Terrace Night",
    placeAndTime: "Upstairs balcony, midnight breeze & dying phone speaker",
    visualDetail: "one shared woollen shawl under half-lit city rooftops",
    tinyMoment: "staying awake talking softly with zero rush to check the clock",
  },
];

export interface TimelineStoryPreset {
  id: string;
  label: string;
  titleYears: string;
  milestones: TimelineMilestone[];
}

export const TIMELINE_PRESETS: TimelineStoryPreset[] = [
  {
    id: "monsoon-to-home",
    label: "Monsoon Chai to Home",
    titleYears: "2024 — 2026 • Barsaat Se Ghar Tak",
    milestones: [
      { id: "tm-1", date: "Jul 2024", place: "Delhi", title: "Pehli Chai in Rain", memory: "Shared a single small umbrella outside a noisy café and talked past closing." },
      { id: "tm-2", date: "Nov 2024", place: "Jaipur", title: "Winter Fort Walk", memory: "Two cups of kulhad masala chai before catching the evening train back." },
      { id: "tm-3", date: "Apr 2025", place: "Mumbai", title: "Marine Drive 1 AM", memory: "Salt air, quiet laughter, and promising never to leave fights unresolved overnight." },
      { id: "tm-4", date: "Jan 2026", place: "Bengaluru", title: "Keys to Our Flat", memory: "Two mugs on packing cartons before the curtains even went up." },
    ],
  },
  {
    id: "long-distance-chaand",
    label: "Two Cities, One Chaand",
    titleYears: "2023 — 2026 • Veer-Zaara Miles",
    milestones: [
      { id: "ld-1", date: "Sep 2023", place: "Pune", title: "Airport Goodbye", memory: "Folded a handwritten note into your jacket pocket right before security." },
      { id: "ld-2", date: "Jan 2024", place: "Hyderabad", title: "Midnight Video Calls", memory: "Falling asleep on speaker after counting days down on our shared calendar." },
      { id: "ld-3", date: "Aug 2024", place: "Udaipur", title: "Monsoon Reunion", memory: "Running through the drizzle at Lake Pichola as if zero months had passed." },
      { id: "ld-4", date: "Feb 2026", place: "Same City", title: "One Address Finally", memory: "Retired the flight tracker for good and hung both keychains by one door." },
    ],
  },
  {
    id: "arranged-to-ishq",
    label: "Rab Ne Bana Di Jodi",
    titleYears: "2025 — Forever • Chai to Pheras",
    milestones: [
      { id: "ar-1", date: "Feb 2025", place: "Indiranagar", title: "Two Filter Coffees", memory: "Ditched the family bio-data talk in five minutes to roast terrible sitcoms instead." },
      { id: "ar-2", date: "May 2025", place: "Mysuru", title: "Secret Ice Cream Escape", memory: "Slipped away from relatives for twenty peaceful minutes and double mango cones." },
      { id: "ar-3", date: "Nov 2025", place: "Jaipur", title: "The Quiet Yes", memory: "You squeezed my hand gently before stepping out onto the lit courtyard." },
      { id: "ar-4", date: "2026", place: "Our Home", title: "Every Sunday Morning", memory: "Subah ki chai, lazy playlists, and choosing each other effortlessly every single day." },
    ],
  },
];

export const ISHQ_MOOD_PRESETS: Record<IshqMoodId, IshqMoodPreset> = {
  "barsaat-chai": {
    id: "barsaat-chai",
    label: "Barsaat & Chai",
    shortTag: "Monsoon Nostalgia",
    cueLine: "Garma-garam chai, bheegi shaamein & soft guitar romance",
    voiceStyle: "natural-hinglish",
    songWhisper: "♪ Rimjhim Gire Sawan — Kishore Kumar",
    defaultWhisper: "two steaming cups of adraki chai while the rain refuses to stop",
    envelopes: [
      {
        trigger: "Open when you miss my voice at 11:30 PM",
        paragraphs: [
          "Baahar hawa thandi ho ya raat lambi, bas itna yaad rakhna ki is shehar ke kisi kone mein ek dil sirf tumhaara intezaar kar raha hai. Whenever the silence gets loud, picture {{whisper}}.",
          "“Tum paas aaye, yun muskuraaye...” — aur sach kahun, us muskaan ke aage poori duniya ka shor bilkul halka pad jaata hai.",
        ],
        postscript: "P.S. Phone karo, chahe 2 baj rahe hon—main jaag raha hoon.",
      },
      {
        trigger: "Open after a tiring, chaotic workday",
        paragraphs: [
          "Aaj ka din shayad thoda bhaari raha ho, par tumhe akele sab sambhaalne ki bilkul zaroorat nahi hai. Put the kettle on, kick off your shoes, aur saari thakaan yahin chhod do.",
          "Mere liye sabse haseen nazara koi pahad ya samandar nahi—bas shaam ko tumhara thak kar mere kandhe pe sar rakh dena hai.",
        ],
        postscript: "P.S. Kal subah ki chai aur pyar dono meri taraf se.",
      },
      {
        trigger: "Open when the first monsoon clouds roll in",
        paragraphs: [
          "Baarish ki pehli boond jab khidki pe gire, toh samajh lena maine yahin se tumhara naam liya hai. Rainy evenings feel incomplete without {{whisper}}.",
          "Agar tum saath ho toh bheegti sadkein aur slow traffic bhi Yash Raj film ka sabse haseen gaana ban jaata hai.",
        ],
        postscript: "P.S. Ek chhatri aur do cutting chai hamesha pending hain.",
      },
      {
        trigger: "Open when you forget why I fell for you",
        paragraphs: [
          "Tumhe shayad khud andaza nahi ki tumhari chhoti-chhoti aadatein kitni jaadui hain—jaise {{whisper}}, ya baat karte-karte achanak aankhon se muskurana.",
          "Duniya bhar ki khubsoorti ek taraf, aur tumhaari saadgi se bhara yeh sukoon ek taraf.",
        ],
        postscript: "P.S. Har saawan mein bas haath thaame rakhna.",
      },
    ],
  },
  "pehli-nazar": {
    id: "pehli-nazar",
    label: "Pehli Nazar",
    shortTag: "Blush & Butterflies",
    cueLine: "Kuch Kuch Hota Hai glances & shy smiles over chai",
    voiceStyle: "natural-hinglish",
    songWhisper: "♪ Pehla Nasha — Udit Narayan",
    defaultWhisper: "that shy first glance right before pretending to check the menu",
    envelopes: [
      {
        trigger: "Open when we hang up after a long talk",
        paragraphs: [
          "Call khatam hone ke baad bhi paanch minute tak screen dekhte rehna ab meri roz ki aadat ban chuki hai. Still replaying {{whisper}} in my head like my favourite scene.",
          "Kuch kuch hota hai—shuru mein sirf film ka dialogue lagta tha, par tumse milkar pata chala dil sach mein be-qabu hota hai.",
        ],
        postscript: "P.S. Text kar dena ghar pahunch kar—even if we literally just hung up.",
      },
      {
        trigger: "Open right before our next coffee date",
        paragraphs: [
          "Aaj phir thoda sa nervous hoon aur thoda sa behad khush. Whatever outfit you wear, sach yeh hai ki nigahein phir se sirf tumhaare chehre pe tikni hain.",
          "Koi formal script nahi chahiye—bas aamne-saamne baithkar do garma-garam cups aur waqt ka bhool jaana kaafi hai.",
        ],
        postscript: "P.S. Jaldi aana, table window ke paas liya hai.",
      },
      {
        trigger: "Open when you catch yourself smiling at your phone",
        paragraphs: [
          "Haan, abhi-abhi maine bhi bilkul wahi message do baar padha. That quiet blush after noticing {{whisper}} is the prettiest twist in my week.",
          "Log kehte hain mohabbat bade waadon se banti hai—mujhe lagta hai woh aadhe second ki chori-chhipe nazar se shuru hoti hai.",
        ],
        postscript: "P.S. Agli baar 'palat' bolne ki zaroorat nahi padegi.",
      },
      {
        trigger: "Open on a quiet Sunday afternoon",
        paragraphs: [
          "Sunday ki dhoop aur tumhara khayal—dono milkar poori dopahar ko slow-motion kar dete hain. Half my playlists secretly revolve around {{whisper}} now.",
          "Bina kisi shart aur bina kisi jaldi ke, tumhaare saath har mulaqat ek nayi kahani jaisi lagti hai.",
        ],
        postscript: "P.S. Shaam ko walk pe chalein?",
      },
    ],
  },
  "nok-jhok": {
    id: "nok-jhok",
    label: "Nok-Jhok & Manana",
    shortTag: "Filmy Banter",
    cueLine: "Geet & Aditya teasing—100% drama, 1000% pyaar",
    voiceStyle: "witty-banter",
    songWhisper: "♪ Yeh Ishq Hai — Jab We Met",
    defaultWhisper: "your dramatic eyebrow raise right before bursting into laughter",
    envelopes: [
      {
        trigger: "Open right after a silly argument",
        paragraphs: [
          "Chalo maan liya, galti 60% meri thi (aur baaki 40% isliye kyunki tum itni cute lagti ho jab naraz hoti ho). After witnessing {{whisper}}, I officially surrender without bail.",
          "Nok-jhok jitni marzi ho jaaye, ek baat patthar ki lakeer hai—raat ko sone se pehle hasna aur manana zaroori hai.",
        ],
        postscript: "P.S. Ek plate momos aur do kulfi on the way—gussa thook do.",
      },
      {
        trigger: "Open when I'm acting unnecessarily stubborn",
        paragraphs: [
          "Agar kisi din mera dimaag ghoom jaaye aur main 'main theek hoon' bolun, toh yeh lifafa khol kar mera hi mazak uda dena. Remember {{whisper}} and pull my ear gently.",
          "Sach toh yeh hai ki tumhaare aage meri saari akkad paanch minute bhi nahi tikti.",
        ],
        postscript: "P.S. Valid for 1 instant hug—zero ego allowed.",
      },
      {
        trigger: "Open when you want full playlist control",
        paragraphs: [
          "Aaj gaddi ki steering aur gaane dono tumhaare. Even if you queue three sad Arijit songs followed by high-volume item beats right beside {{whisper}}, no complaints from me.",
          "Jab We Met waali Geet ki tarah poori duniya mein sirf tumhaari hi hasi sabse pyaari lagti hai.",
        ],
        postscript: "P.S. Bas window seat meri rehne dena.",
      },
      {
        trigger: "Open when you miss me irritating you",
        paragraphs: [
          "Ajeeb baat hai na—paas raho toh choti-choti baaton pe ladte hain, aur door hote hi sabse zyada wahi khurafaatein yaad aati hain. I miss {{whisper}} more than I admit aloud.",
          "Dil se ek confession: mere sabse favourite din wohi hain jo tumhe tang karte-karte nikal jaayein.",
        ],
        postscript: "P.S. Abhi call karo, ek naya joke sunana hai.",
      },
    ],
  },
  "chaandni-raat": {
    id: "chaandni-raat",
    label: "Chaandni Raat",
    shortTag: "Midnight Devotion",
    cueLine: "Veer-Zaara moons, deep Urdu shayari & lifelong stillness",
    voiceStyle: "poetic-urdu",
    songWhisper: "♪ Tere Liye — Veer-Zaara",
    defaultWhisper: "standing under the same midnight moon miles or streets apart",
    envelopes: [
      {
        trigger: "Open when the night feels far too quiet",
        paragraphs: [
          "“Chaand taaron se kaho abhi thehrein zara, aaj dil ne unka naam likha hai.” Whenever sleep stays far away, look up at {{whisper}}—yeh aasmaan dono ko ek hi chhat ke neeche rakhta hai.",
          "Mohabbat sirf paas baithkar haath thaamne ka naam nahi—hazaron mile door rehkar bhi har dua mein kisi ek ka zikr hona ishq hai.",
        ],
        postscript: "P.S. Chaand wahi hai, aur mera dil bhi wahi—sirf tumhare paas.",
      },
      {
        trigger: "Open when you need an unspoken promise",
        paragraphs: [
          "Zindagi ke raaste chahe jitne bhi tedhe-medhe hon, ek wada is kaagaz par hamesha ke liye darz hai: mushkil waqt mein sabse pehle mera haath tumhaare haath mein hoga.",
          "“Agar tum saath ho,” toh na kisi toofan ka darr hai aur na waqt ke badalne ka.",
        ],
        postscript: "P.S. Yeh lifafa sirf ek nishani hai—asli wada har subah dohraya jaayega.",
      },
      {
        trigger: "Open when happy tears catch you off guard",
        paragraphs: [
          "Kabhi-kabhi dil itna bhar aata hai ki lafz kam pad jaate hain. Thinking back to {{whisper}} still softens my chest faster than any ghazal ever could.",
          "Tum meri zindagi ka woh khoobsurat khwab ho jise main har roz jaagte hue jeena chahta hoon.",
        ],
        postscript: "P.S. Aankhein pochho—muskurate hue hi zyada khoobsurat lagte ho.",
      },
      {
        trigger: "Open when you ask what tomorrow holds",
        paragraphs: [
          "Mujhe aane waale bees saalon ka poora naqsha nahi chahiye—bas itna pata hai ki har manzil ke end mein {{whisper}} aur tumhara saath ho.",
          "Jab tak hai jaan, yeh dastaan adhoori nahi—har saal aur bhi gehri hoti jaayegi.",
        ],
        postscript: "P.S. Har janam sirf tumhara.",
      },
    ],
  },
  "hamesha-saathiya": {
    id: "hamesha-saathiya",
    label: "Hamesha Saathiya",
    shortTag: "Everyday Home",
    cueLine: "Morning chai, sindoor shaamein & growing softer together",
    voiceStyle: "poetic-urdu",
    songWhisper: "♪ Chupke Se — Saathiya",
    defaultWhisper: "two mismatched mugs beside the kitchen window every morning",
    envelopes: [
      {
        trigger: "Open on an ordinary Tuesday morning",
        paragraphs: [
          "Bade-bade jashn toh saal mein kuch hi aate hain, par mujhe tumhara woh roz ka roop sabse pyaara lagta hai—{{whisper}}, neend bhari aankhein, aur ghar ki khamosh subah.",
          "“Rab ne bana di jodi”—par sach toh yeh hai ki humne apni mohabbat ko har chhoti aadat se khud banaya hai.",
        ],
        postscript: "P.S. Shaam ko jaldi ghar aana—aaj saath khana banayenge.",
      },
      {
        trigger: "Open after a loud family weekend",
        paragraphs: [
          "Rishtedaron ke shor, chai ke sau rounds aur thakaan ke baad, sabse zyada sukoon tab milta hai jab darwaza band ho aur kamre mein sirf hum dono hon.",
          "Bheed chahe jitni bhi badh jaaye, aankhon ke ishaare mein jo apni guftagu hoti hai woh kisi ko samajh nahi aati.",
        ],
        postscript: "P.S. Next Sunday phone silent rakh kar sirf aaram.",
      },
      {
        trigger: "Open when routine tries to steal the magic",
        paragraphs: [
          "Kaam, bills aur grocers ke beech agar kabhi lage ki ishq thoda thak gaya hai, toh yaad karna {{whisper}}—yahi aam din ek din sabse keemti yaad banenge.",
          "Chalo aaj shaam bina kisi occasion ke taiyaar ho kar bahar chalein, bilkul pehli date ki tarah.",
        ],
        postscript: "P.S. Still choosing you—faster than yesterday.",
      },
      {
        trigger: "Open when our hair turns silver",
        paragraphs: [
          "Kal ko baal chahe chandi jaise safed ho jaayein aur chashme thode mote, phir bhi main tumhe bilkul usi nazar se dekhunga jaise pehli baar dekha tha.",
          "Ghar kisi deewar ya chhat se nahi banta—tum jahaan muskura do, wahi mera poora ghar hai.",
        ],
        postscript: "P.S. Janam-janam ka saath, aur uske baad ek aur chai.",
      },
    ],
  },
};

export const ISHQ_MOOD_LIST: IshqMoodPreset[] = Object.values(ISHQ_MOOD_PRESETS);

export function getMoodForStage(stageSlug?: string, stage?: string): IshqMoodId {
  if (stageSlug === "the-spark") return "pehli-nazar";
  if (stageSlug === "dating") return "barsaat-chai";
  if (stageSlug === "first-year") return "nok-jhok";
  if (stageSlug === "proposal") return "chaandni-raat";
  if (stageSlug === "marriage" || stageSlug === "lifetime") return "hamesha-saathiya";
  if (stage === "crush" || stage === "arranged") return "pehli-nazar";
  if (stage === "long-distance") return "chaandni-raat";
  if (stage === "married") return "hamesha-saathiya";
  return "barsaat-chai";
}
