import type {
  CoffeeQuestion,
  CouponItem,
  GenerationVibe,
  RelationshipStage,
  TimelineMilestone,
} from "@/types/lovekarlo";

export interface GenerationProfile {
  id: GenerationVibe;
  label: string;
  songWhisper: string;
  memoryTagline: string;
  memoryClosing: string;
  letterTagline: string;
  letterSignOff: string;
  letterPostscriptPrefix: string;
  calendarTitlePrefix: string;
  calendarIntro: string;
  calendarRule: string;
  affidavitTitle: string;
  affidavitWitness: string;
  affidavitOpeningPrefix: string;
  affidavitDefense: string;
  affidavitPenaltyHint: string;
  couponHeaderPrefix: string;
  couponIntro: string;
  timelineIntro: string;
  timelineStampSuffix: string;
  questionHeaderTitle: string;
  questionIntro: string;
  questionFollowUpNudge: string;
}

export const GENERATION_PROFILES: Record<GenerationVibe, GenerationProfile> = {
  "gen-z": {
    id: "gen-z",
    label: "Gen Z",
    songWhisper: "♪ Husn — Anuv Jain",
    memoryTagline:
      "Total green flag energy and zero mixed signals from the very first conversation.",
    memoryClosing: "Looking back, no aesthetic filter or scripted plan could have topped that unhurried hour together.",
    letterTagline:
      "No cap, no dry replies—just honest presence and choosing you effortlessly.",
    letterSignOff: "Always in your corner",
    letterPostscriptPrefix: "P.S. Iced coffee + yapping session on me ASAP.",
    calendarTitlePrefix: "Green-Flag Date Queue",
    calendarIntro:
      "Zero awkwardness, full green-flag dates across {city} built around {interests}. Check slots off together on a Secret Link.",
    calendarRule: "Rule #1: Zero ghosting—reschedule within 24h with a boba or momo tax.",
    affidavitTitle: "ZERO-MIXED-SIGNALS APOLOGY BOND",
    affidavitWitness: "Our Spotify Blend",
    affidavitOpeningPrefix: "No cap and zero ego—on the official record,",
    affidavitDefense:
      "Weak excuses citing 'brain fog', 'low battery', or 'forgot I had notifications muted' fail the green-flag check.",
    affidavitPenaltyHint: "2 iced matcha/coffee runs + full aux control",
    couponHeaderPrefix: "Green-Flag Voucher Pack",
    couponIntro:
      "Main-character energy passes—redeem whenever mood dips, zero eye-rolls allowed.",
    timelineIntro:
      "From first soft-launch coffee to full green-flag era—every city and inside joke logged cleanly.",
    timelineStampSuffix: "Soft Launch to Endgame",
    questionHeaderTitle: "25 Questions Over Iced Coffee (Gen Z)",
    questionIntro:
      "No small talk, no dry replies—draw a card, flip for the vibe check, and spill honestly.",
    questionFollowUpNudge: "Vibe check: zero diplomatic answers—say what you actually think.",
  },
  millennial: {
    id: "millennial",
    label: "Millennials",
    songWhisper: "♪ Tum Se Hi — Jab We Met",
    memoryTagline:
      "Straight out of an Imtiaz Ali monsoon scene—wired earphones on, and neither of us in any rush to leave.",
    memoryClosing: "Somehow the least planned evenings still end up sounding like the best track on our mixtape.",
    letterTagline:
      "Like Geet and Aditya on a midnight train—old mixtape warmth, late-night calls, and steady love.",
    letterSignOff: "Tumhaara apna",
    letterPostscriptPrefix: "P.S. Two cutting chais and an old KK track are queued whenever you say.",
    calendarTitlePrefix: "Mixtape Date Ledger",
    calendarIntro:
      "A low-pressure {span} ritual across {city} built around {interests}. Tap Swap Idea on any date card anytime.",
    calendarRule: "Rule #1: Cancelling only requires rescheduling within 48 hours over chai.",
    affidavitTitle: "SOLEMN DEED OF UNRESERVED APOLOGY",
    affidavitWitness: "Chai",
    affidavitOpeningPrefix: "Being of sound mind and questionable timing,",
    affidavitDefense:
      "No weak alibis citing 'low battery', 'phone on silent', or 'literally pressing send' shall be admissible before this bench.",
    affidavitPenaltyHint: "2 unprompted ice cream runs + DDLJ rewatch",
    couponHeaderPrefix: "Dil-Se Voucher Book",
    couponIntro:
      "Present any ticket below—no fine print loopholes, no sighing, and zero checking work messages.",
    timelineIntro:
      "A quiet record of 100-SMS nights, rainy drives, and all the cities between us.",
    timelineStampSuffix: "Archival Mixtape Print",
    questionHeaderTitle: "25 Questions Over Chai & Coffee",
    questionIntro:
      "Take turns drawing a card—answer honestly, skip anything weird, and keep the chai warm.",
    questionFollowUpNudge: "Put the phone face down first—tell the real story.",
  },
  "80s-ashiq": {
    id: "80s-ashiq",
    label: "80s Ke Ashiq",
    songWhisper: "♪ Humein Tumse Pyaar Kitna — Kishore Kumar",
    memoryTagline:
      "Jab unse hamari aankhein chaar huin, waqt wahin tham gaya—bilkul Chandni ke kisi khamosh manzar ki tarah.",
    memoryClosing: "Waqt kitna bhi aage guzre, chandni ki woh shaam aaj bhi kitaab ke pannon mein mehfooz hai.",
    letterTagline:
      "Yeh khat syahi se nahi, khamosh mohabbat aur adaab ke saath likha hai—kitaab ke pannon mein sambhaal kar rakhne ke liye.",
    letterSignOff: "Aapke har intezaar ka humsafar",
    letterPostscriptPrefix: "P.S. Ek sookha gulab aur Side-A cassette hamesha aapke naam.",
    calendarTitlePrefix: "Sham-e-Mohabbat Roznamcha",
    calendarIntro:
      "{city} ki galiyon aur {interests} ke saath ek purane zamaane ki mulakaaton ka silsila—bina kisi jaldi ke.",
    calendarRule: "Shart #1: Koi bhi waada adhoora na rahe—agle itvaar dobara mulakaat laazmi hai.",
    affidavitTitle: "BAA-ADAB KHATA-E-MAAFI NAAMA",
    affidavitWitness: "Kishore Da Ki Cassette",
    affidavitOpeningPrefix: "Huzoor, mohabbat ki is adalat mein,",
    affidavitDefense:
      "Daak-ghar ki deri, ghadi ruk jaana, ya cassette ulajhne jaise koi bhi kamzor bahaane qubool nahi kiye jaayenge.",
    affidavitPenaltyHint: "Ek taaza gajra, kulhad chai & sham-e-ghazal walk",
    couponHeaderPrefix: "Nazrana-e-Ishq Parchey",
    couponIntro:
      "In parchiyaan par likha har waada patthar ki lakeer hai—jab farmaayein, tab haazir.",
    timelineIntro:
      "Pehli nazar se le kar kitaab mein chhupe khaton tak—hamari dastaan ka ek adabi afsana.",
    timelineStampSuffix: "Khat & Cassette Edition",
    questionHeaderTitle: "Sham-e-Guftagu · 25 Sawal",
    questionIntro:
      "Garma-garam chai ke saath har parchi uthaayein—aankhon mein dekh kar sach bayaan kijiye.",
    questionFollowUpNudge: "Huzoor, koi bahana nahi—dil ki sachhi baat farmaayein.",
  },
};

export const GENERATION_COUPONS: Record<GenerationVibe, CouponItem[]> = {
  "gen-z": [
    { id: "coupon-1", code: "NO. 01", title: "Free Soft-Launch Story Post", finePrint: "Full golden-hour angle approval by you—zero blurry back-of-head scams." },
    { id: "coupon-2", code: "NO. 02", title: "Iced Coffee & Momos Bailout", finePrint: "Redeemable mid-chaos whenever adulthood or traffic tests your patience." },
    { id: "coupon-3", code: "NO. 03", title: "2 AM Yapping & Voice-Note Pass", finePrint: "Unlimited unstructured rambling—I listen intently with zero 'solve-it' lectures." },
    { id: "coupon-4", code: "NO. 04", title: "Spotify Blend & Full Aux Control", finePrint: "Play Anuv Jain or full Bollywood heartbreak three times straight—zero skips." },
    { id: "coupon-5", code: "NO. 05", title: "Instant Delulu Reassurance Hug", finePrint: "Drop one text and receive zero-mixed-signals comfort immediately." },
    { id: "coupon-6", code: "NO. 06", title: "Skip One Awkward Plan Together", finePrint: "Fake an urgent errand so we can stay in pyjamas ordering biryani instead." },
    { id: "coupon-7", code: "NO. 07", title: "Thrifting & Street Chaat Walk", finePrint: "Two hours wandering stalls while holding your tote bag like a true green flag." },
    { id: "coupon-8", code: "NO. 08", title: "Sunday Morning Matcha / Chai Run", finePrint: "Delivered straight to your pillow—no morning alarm required." },
  ],
  millennial: [
    { id: "coupon-1", code: "NO. 01", title: "2 AM Maggi & Kishore/KK Songs", finePrint: "Garma-garam butter Maggi with wired earphones shared right down the middle." },
    { id: "coupon-2", code: "NO. 02", title: "Jab We Met Window Seat Promise", finePrint: "Full train/highway playlist control while yelling every Geet dialogue." },
    { id: "coupon-3", code: "NO. 03", title: "Zero Work-Emails Sunday Pact", finePrint: "Laptops shut till Monday morning—cutting chai and bun maska first." },
    { id: "coupon-4", code: "NO. 04", title: "Shah Rukh Rain Hug On Demand", finePrint: "Redeemable mid-argument to dissolve stubborn ego within 30 seconds." },
    { id: "coupon-5", code: "NO. 05", title: "Veto Any Movie Pick (DDLJ Allowed)", finePrint: "Instant override on Friday cinema—extra salted caramel popcorn included." },
    { id: "coupon-6", code: "NO. 06", title: "Midnight Kulfi Drive in Chappals", finePrint: "Pyaar means stepping out in winter sliders just for pistachio kulfi." },
    { id: "coupon-7", code: "NO. 07", title: "20-Minute Champi & Back Rub", finePrint: "Twenty quiet minutes after hectic meetings—zero screens nearby." },
    { id: "coupon-8", code: "NO. 08", title: "Orkut-Era Sweet Paragraph", finePrint: "An unprompted long paragraph reminding you why you're still my favourite." },
  ],
  "80s-ashiq": [
    { id: "coupon-1", code: "NO. 01", title: "Ek Taaza Gajra & Shaam Ki Walk", finePrint: "Chaandni raat mein bina kisi jaldi ke haath thaam kar baagh ki sair." },
    { id: "coupon-2", code: "NO. 02", title: "Inland Blue Khat-e-Mohabbat", finePrint: "Haath se likha ek paigham jismein ek sookha gulab hamesha mehfooz rahega." },
    { id: "coupon-3", code: "NO. 03", title: "Cassette Side-A Forever Request", finePrint: "Aapke pasandida Kishore-Lata naghme bina ruke poori shaam bajenge." },
    { id: "coupon-4", code: "NO. 04", title: "Single-Screen Matinee & Samosa", finePrint: "Parda uthne se pehle balcony seats aur interval mein garma-garam chai." },
    { id: "coupon-5", code: "NO. 05", title: "Sunday Doordarshan & Pakode Pact", finePrint: "Baarish ki shaam, adrak wali chai aur bina kisi shor ke pura din saath." },
    { id: "coupon-6", code: "NO. 06", title: "Baa-Adab Maafi (Zero Bahane)", finePrint: "Agar kabhi rooth jaayein toh teen baar kaan pakad kar bina sharat manana." },
    { id: "coupon-7", code: "NO. 07", title: "Jigri Dost Delivery Service", finePrint: "Chhoti si mithai ya chithhi bina kisi occasion ke darwaze tak pahunchana." },
    { id: "coupon-8", code: "NO. 08", title: "Chaandni Terrace Gazal Night", finePrint: "Purane shayaron ke sher aur dono ke liye ek hi ooni shawl." },
  ],
};

export const GENERATION_CALENDAR_DATES: Record<
  GenerationVibe,
  Array<{ title: string; detail: string; budgetNote: string }>
> = {
  "gen-z": [
    { title: "Iced Coffee & Soft-Launch Walk", detail: "Grab iced brews in our city and shoot one cute blurry hands-only polaroid.", budgetNote: "₹500" },
    { title: "Spotify Blend Rating Night", detail: "Merge our playlists in our city café corner and roast each other's 2 AM sad songs.", budgetNote: "₹0" },
    { title: "Indie Bookstore & Tote Bag Date", detail: "Each picks one paperback under ₹400 for the other with a sticky-note confession inside.", budgetNote: "₹500" },
    { title: "Sunset Rooftop Momos Pact", detail: "Zero phones for one hour except capturing golden-hour skyline snaps.", budgetNote: "₹500" },
    { title: "Late-Night Cook-Off + Reels", detail: "Make chaotic chilli-garlic Maggi in slippers and rank it 10/10.", budgetNote: "₹0" },
    { title: "Flea Market Thrifting Hunt", detail: "₹500 challenge in our city to find each other the funniest or cutest shirt.", budgetNote: "₹500" },
    { title: "Board-Game & Filter Brew Night", detail: "Two rounds of Uno/Jenga where the loser owes a week of chai runs.", budgetNote: "₹500" },
    { title: "Midnight Drive + Anuv Jain Loop", detail: "Windows rolled down through empty avenues with zero rush to check the clock.", budgetNote: "₹0" },
    { title: "Art Gallery & Croissant Morning", detail: "Slow Saturday culture stroll in our city followed by sunny corner seating.", budgetNote: "₹500" },
    { title: "Polaroid Photobooth + Chaats", detail: "Four goofy frames followed by extra spicy golgappe down the lane.", budgetNote: "₹500" },
    { title: "Home Tasting-Menu Dinner", detail: "Cook one dramatic pasta dish together with candles and zero timers.", budgetNote: "₹500" },
    { title: "Weekend Staycation & Vinyl", detail: "Switch phones to Do Not Disturb and watch old comfort movies till 2 AM.", budgetNote: "₹2000+" },
  ],
  millennial: [
    { title: "Cutting Chai & Bun Maska Run", detail: "Early morning Irani/tapri stop in our city before work emails wake up.", budgetNote: "₹0" },
    { title: "Marine Drive / Boulevard Stroll", detail: "Split one packet of roasted corn and rank our top 5 Pritam albums.", budgetNote: "₹0" },
    { title: "Bookshop + Cold Coffee Escape", detail: "Swap childhood favourite comics and dog-ear one poem for each other.", budgetNote: "₹500" },
    { title: "Jab We Met Midnight Train Vibe", detail: "Late drive around our city humming 'Tum Se Hi' on old car speakers.", budgetNote: "₹500" },
    { title: "Backyard/Balcony Pakora Monsoon", detail: "Rain outside, ginger chai in steel tumblers, and zero calendar invites.", budgetNote: "₹0" },
    { title: "Retro DDLJ / YJHD Home Marathon", detail: "Blanket fort, butter popcorn, and arguing every dialogue word-for-word.", budgetNote: "₹0" },
    { title: "Old Café Corner & Crossword", detail: "Solve half a newspaper puzzle together before ordering extra cheese toast.", budgetNote: "₹500" },
    { title: "Street Momos & Ice Cream Walk", detail: "Debate the best chutney stalls across our city until midnight.", budgetNote: "₹500" },
    { title: "Sunrise Cycle or Park Walk", detail: "Beat the city rush for filter coffee from a brass davara.", budgetNote: "₹0" },
    { title: "Handwritten Scrapbook Swap", detail: "Trade printed photos & Orkut-era inside jokes over masala dosa.", budgetNote: "₹500" },
    { title: "Acoustic Indie Gig Night", detail: "Dress up nicely for live music and unhurried dinner in our city.", budgetNote: "₹2000+" },
    { title: "Zero-Work Anniversary Getaway", detail: "Two days out of town with wired earphones and zero notifications.", budgetNote: "₹2000+" },
  ],
  "80s-ashiq": [
    { title: "Kulhad Chai & Baagh Ki Sair", detail: "Subah ki dhoop mein our city ke purane bagiche mein aahista chalna.", budgetNote: "₹0" },
    { title: "Single-Screen Matinee & Samosa", detail: "Balcony ticket, classic Yash Chopra poster, aur interval mein adrak chai.", budgetNote: "₹500" },
    { title: "Gajra & Shaam-e-Chandni Walk", detail: "Kalai pe taaza gajra aur do kulfi khate hue dhalti shaam ka nazara.", budgetNote: "₹0" },
    { title: "Kishore-Lata Cassette Mehfil", detail: "Purane cassette deck par Side-A se Side-B tak bina shor ke gaane sunna.", budgetNote: "₹0" },
    { title: "Kitaab Bazaar & Khat Writing", detail: "our city ki purani kitaab gali mein ek-doosre ke liye shayari ki kitaab dhoondhna.", budgetNote: "₹500" },
    { title: "Baarish & Garma-Garam Pakode", detail: "Chhat ya baramde mein baithkar pehli baarish aur chai ka lutf uthana.", budgetNote: "₹0" },
    { title: "Mithai Gali & Rabri Date", detail: "Purani dukan se jalebi-rabri aur adab se bhari mithi baatein.", budgetNote: "₹500" },
    { title: "Chaandni Terrace Shayari Raat", detail: "Aasmaan ke neeche baithe Kishore da gungunana aur dil ka haal sunana.", budgetNote: "₹0" },
    { title: "Studio Portrait Photograph", detail: "Purane photo studio mein taiyaar hokar ek heirloom tasveer khichwana.", budgetNote: "₹500" },
    { title: "Nadi Kinare / Lake Boat Walk", detail: "Shaam ki thandi hawa mein boat ride aur do garma-garam bhutta.", budgetNote: "₹500" },
    { title: "Ghazal Live Evening Out", detail: "Saaree/kurta pehen kar shehar ki sabse haseen ghazal shaam mein shirkat.", budgetNote: "₹2000+" },
    { title: "Hill-Station Heritage Retreat", detail: "Snow-pine khidki aur Chandni-style shayari bhara aaramdayak weekend.", budgetNote: "₹2000+" },
  ],
};

export const GENERATION_LD_CALENDAR_DATES: Record<
  GenerationVibe,
  Array<{ title: string; detail: string; budgetNote: "₹0" | "₹500" | "₹2000+" }>
> = {
  "gen-z": [
    { title: "Same-Chaand Terrace Call", detail: "Both step onto your terraces at 11 PM, point the camera at the moon, and compare neighbourhood sounds over a call.", budgetNote: "₹0" },
    { title: "Shared Reels Watch Party", detail: "Screen-share a private playlist of desi meme reels and voice-note reactions like you're on the same couch.", budgetNote: "₹0" },
    { title: "Momos-by-Courier Swap", detail: "Courier each other a local momo-chutney kit from your own city and rate the chutney over video.", budgetNote: "₹500" },
    { title: "Sticker-Bomb Care Parcel", detail: "Post a small envelope of inside-joke stickers, a favourite tea sachet, and a blurry polaroid.", budgetNote: "₹500" },
    { title: "Surprise Street-Food Courier", detail: "Order their city's legendary chaat or biryani to their door and eat the same dish together on a call.", budgetNote: "₹2000+" },
    { title: "Virtual Heritage Walk", detail: "Book a live online walk through a monument you both want to see and dress up like tourists for it.", budgetNote: "₹2000+" },
  ],
  millennial: [
    { title: "DDLJ Watch-Party Call", detail: "Press play together on an old Yash Chopra film and text the dialogues before the actors say them.", budgetNote: "₹0" },
    { title: "Playlist Postcard Swap", detail: "Send five songs with a one-line memory each and listen in the same order on a Sunday call.", budgetNote: "₹0" },
    { title: "Cutting-Chai Courier Kit", detail: "Mail a small chai-and-bun-maska hamper from your local Irani café and brew it together on video.", budgetNote: "₹500" },
    { title: "Voice-Note Scrapbook Week", detail: "Record one minute of your day every evening and compile a week's cassette-style audio letter.", budgetNote: "₹500" },
    { title: "Long-Distance Dinner Delivery", detail: "Send their favourite home-style thali from a trusted kitchen and eat together over a candlelit call.", budgetNote: "₹2000+" },
    { title: "Virtual Museum Date", detail: "Book an online curator tour of a museum you both love and argue about your favourite paintings after.", budgetNote: "₹2000+" },
  ],
  "80s-ashiq": [
    { title: "Khat-e-Mohabbat Call", detail: "Read a hand-written letter aloud on a call, then mail the original with a pressed gulab tucked inside.", budgetNote: "₹0" },
    { title: "Cassette Side-A Listening", detail: "Both play the same Kishore-Lata track at the same time and stay silent till the antara ends.", budgetNote: "₹0" },
    { title: "Gajra & Mithai Parcel", detail: "Courier a fresh gajra and a box of jalebi from your city with a chitthi tucked under the lid.", budgetNote: "₹500" },
    { title: "Shayari Postcard Series", detail: "Post four postcards over four weeks, each with one sher and a memory of the last mulaqat.", budgetNote: "₹500" },
    { title: "Doorstep Phoolon Ka Hamper", detail: "Send a traditional genda-phool mala or taaza gulab guldasta to their doorstep with a handwritten nazm.", budgetNote: "₹2000+" },
    { title: "Heritage Album Call", detail: "Have old family albums scanned and walk each other through the stories on a long Sunday call.", budgetNote: "₹2000+" },
  ],
};

export function buildGenerationDatesPool(
  generation: GenerationVibe,
  dateMode: "in-person" | "long-distance",
  budgetTier: "₹0" | "₹500" | "₹2000+"
): Array<{ title: string; detail: string; budgetNote: string }> {
  const source: Array<{ title: string; detail: string; budgetNote: string }> =
    dateMode === "long-distance"
      ? GENERATION_LD_CALENDAR_DATES[generation]
      : GENERATION_CALENDAR_DATES[generation];

  return [...source].sort((a, b) => {
    const aMatch = a.budgetNote === budgetTier ? 0 : 1;
    const bMatch = b.budgetNote === budgetTier ? 0 : 1;
    return aMatch - bMatch;
  });
}

export const GENERATION_TIMELINES: Record<GenerationVibe, TimelineMilestone[]> = {
  "gen-z": [
    { id: "gz-1", date: "Jul 2024", place: "Cafeteria / Metro", title: "Green-Flag First Coffee", memory: "You remembered my exact iced-coffee order and gave zero dry texting energy." },
    { id: "gz-2", date: "Oct 2024", place: "Spotify Blend", title: "94% Taste Match", memory: "Stayed up trading 2 AM voice notes over Anuv Jain and chaotic meme dumps." },
    { id: "gz-3", date: "Feb 2025", place: "Sunset Park", title: "Official Soft Launch", memory: "Blurry polaroid of holding iced coffees—everyone immediately knew." },
    { id: "gz-4", date: "Jan 2026", place: "Our Apartment", title: "Main-Character Home Era", memory: "Two fairy lights, matched mugs, and still acting like total pookies daily." },
  ],
  millennial: [
    { id: "ml-1", date: "Jul 2024", place: "Sector 29, Gurugram", title: "First Monsoon Coffee", memory: "Shared one wired earphone listening to KK while waiting out heavy rain." },
    { id: "ml-2", date: "Oct 2024", place: "Lodhi Gardens, Delhi", title: "Three-Hour Bench Walk", memory: "One thermos of ginger chai and quoting Jab We Met lines back-to-back." },
    { id: "ml-3", date: "Jan 2025", place: "Bandra, Mumbai", title: "Missed The Last Train", memory: "Split bun maskas at midnight walking along Marine Drive singing Pritam tracks." },
    { id: "ml-4", date: "Jun 2025", place: "Indiranagar, Bengaluru", title: "First Shared Kitchen", memory: "Two steel tumblers, midnight butter Maggi, and zero work-emails Sundays." },
  ],
  "80s-ashiq": [
    { id: "ea-1", date: "Sawan 2024", place: "Old Bookshop Lane", title: "Aankhein Chaar Huin", memory: "Pehli hi nazar mein waqt tham gaya—aur maine usi shaam dil haar diya." },
    { id: "ea-2", date: "Kartik 2024", place: "College Courtyard", title: "Kitaab Mein Chhupa Khat", memory: "Neeli syahi se likha pehla paigham aur beech mein rakha ek sookha gulab." },
    { id: "ea-3", date: "Basant 2025", place: "Station Overbridge", title: "Kishore Da & Ek Chhatri", memory: "Bheegi shaam mein ek chhatri baant-te hue Side-A cassette saath gungunaayi." },
    { id: "ea-4", date: "2026", place: "Hamara Aangan", title: "Janam-Janam Ka Saath", memory: "Subah ki adrak chai, gajre ki khushboo aur har shaam naya afsana." },
  ],
};

export function buildStageAdaptedMilestones(
  generation: GenerationVibe,
  stage: RelationshipStage
): TimelineMilestone[] {
  const base = GENERATION_TIMELINES[generation];
  if (stage === "dating") return base;

  if (stage === "crush") {
    const byGen: Record<GenerationVibe, TimelineMilestone[]> = {
      "gen-z": [
        { ...base[0], title: "The Eye-Contact Spiral", memory: "Catching each other smiling across the room and pretending to check notifications." },
        { id: "gz-c2", date: "Week 03", place: "DM Thread", title: "Meme-to-Voice-Note Pipeline", memory: "Three reels turned into twenty-minute late-night voice notes without either noticing." },
        { id: "gz-c3", date: "Month 02", place: "Spotify Blend", title: "Suspiciously High Match", memory: "Acting totally casual while replaying that one playlist track five times." },
        { id: "gz-c4", date: "Next Up", place: "Near You", title: "Zero-Pressure Iced Coffee", memory: "One unhurried iced coffee where neither of us checks the clock." },
      ],
      millennial: [
        { ...base[0], title: "First Corridor Glance", memory: "Replaying a thirty-second conversation for the rest of the metro ride home." },
        { id: "ml-c2", date: "Week 04", place: "Café Table", title: "Shared Earphone Test", memory: "Handing over one wired bud to see if you liked the same Pritam track." },
        { id: "ml-c3", date: "Month 02", place: "Midnight Calls", title: "Running Out Of Excuses", memory: "Staying awake past 1 AM pretending we weren't specifically waiting for each other's text." },
        { id: "ml-c4", date: "Soon", place: "Tapri Corner", title: "First Proper Chai Date", memory: "No group hangout cover this time—just two cups of ginger chai." },
      ],
      "80s-ashiq": [
        { ...base[0], title: "Pehli Nazar Ka Afsana", memory: "Aapke ek baar palat kar dekhne par poori shaam roshan ho gayi." },
        { id: "ea-c2", date: "Maah 01", place: "Library Corridor", title: "Khamosh Muskurahat", memory: "Bina lafzon ke sirf nazron se salaam-dua aur dil ki dhadkan tez." },
        { id: "ea-c3", date: "Maah 02", place: "Shaam Ki Baarish", title: "Kishore Da Gungunana", memory: "Chhat par bheegte hue wohi purana naghma jab bhi aapka khayal aaye." },
        { id: "ea-c4", date: "Aage", place: "Kitaab Ki Dukaan", title: "Pehla Izhaar-e-Chai", memory: "Bas ek shaam aapke saamne baith kar dil ka haal sunaane ka intezaar." },
      ],
    };
    return byGen[generation];
  }

  if (stage === "arranged") {
    const byGen: Record<GenerationVibe, TimelineMilestone[]> = {
      "gen-z": [
        { ...base[0], title: "Anti-Biodata Coffee Meet", memory: "Ditched polite small talk in five minutes flat to roast the overpriced cafe menu." },
        { id: "gz-a2", date: "Month 01", place: "Evening Walk", title: "Families Left, Real Us Stayed", memory: "Walking outside for ice cream and realizing our playlists actually matched." },
        { id: "gz-a3", date: "Month 03", place: "Late Call", title: "Zero Mixed Signals Lock", memory: "Stopped treating calls like updates and started sending unhinged daily updates." },
        { id: "gz-a4", date: "2026", place: "Our Own Space", title: "Chosen, Not Just Introduced", memory: "Started as an introduction, stayed because every green flag checked out." },
      ],
      millennial: [
        { ...base[0], title: "First Polite Chai Table", memory: "Families watched anxiously while we bonded immediately over burnt toast and bad puns." },
        { id: "ml-a2", date: "Month 02", place: "Corner Table", title: "Beyond The Formalities", memory: "Realizing you didn't feel like a calendar appointment—you felt like comfort." },
        { id: "ml-a3", date: "Month 04", place: "Airport Pick-Up", title: "Rab Ne Bana Di Jodi Moment", memory: "Remembered my exact chai sweetness before I even asked once." },
        { id: "ml-a4", date: "Today", place: "Both Homes", title: "Chosen Every Single Day", memory: "Families introduced us, par mohabbat humne khud apni marzi se chuni." },
      ],
      "80s-ashiq": [
        { ...base[0], title: "Buzurgon Ki Razaamandi", memory: "Rasmon se shuru hui mulaqat jab pehli muskurahat mein dil ko bha gayi." },
        { id: "ea-a2", date: "Maah 02", place: "Baramda Chai", title: "Pehli Baa-Adab Guftagu", memory: "Aapki tehzeeb aur saadgi dekh kar laga jaise kismat ne khud khat likha ho." },
        { id: "ea-a3", date: "Maah 05", place: "Nayi Manzil", title: "Ek Doosre Ka Sahara", memory: "Har shaam phone par haal-chaal poochhna din ka sabse haseen hissa ban gaya." },
        { id: "ea-a4", date: "Hamesha", place: "Hamara Gharonda", title: "Dil Se Chuna Saath", memory: "Buzurgon ne haath milaya, aur humne poori zindagi bhar ke liye thaam liya." },
      ],
    };
    return byGen[generation];
  }

  if (stage === "long-distance") {
    const byGen: Record<GenerationVibe, TimelineMilestone[]> = {
      "gen-z": [
        { ...base[0], title: "Two Timezones, One Call", memory: "Started our 11:30 PM FaceTime streak where both of us fell asleep still unmuted." },
        { id: "gz-l2", date: "Month 03", place: "Airport Terminal", title: "Boarding Pass Hoarder Era", memory: "Saved every crinkled ticket and blurry station goodbye clip in Hidden Albums." },
        { id: "gz-l3", date: "Month 06", place: "Swiggy & Courier", title: "Midnight Comfort Drops", memory: "Sending surprise brownies and playlists across cities before tough exams or deadlines." },
        { id: "gz-l4", date: "Countdown", place: "Next Reunion", title: "Same City Soon", memory: "Only counting flights left until both our pins finally land on the same map." },
      ],
      millennial: [
        { ...base[0], title: "Two Cities, Same Chaand", memory: "Synced old Hindi film playlists while sitting miles apart after late shifts." },
        { id: "ml-l2", date: "Month 04", place: "Shatabdi / Terminal 2", title: "Forty-Eight-Hour Visit", memory: "Spent the whole weekend talking non-stop to make up for thirty days of buffering." },
        { id: "ml-l3", date: "Month 08", place: "Post Office Parcel", title: "Letter Inside Sweater", memory: "Mailed a handwritten card tucked neatly inside your forgotten winter hoodie." },
        { id: "ml-l4", date: "Soon", place: "One Address", title: "Distance Expiry Date", memory: "Veer-Zaara patience until the day we never have to hang up at midnight." },
      ],
      "80s-ashiq": [
        { ...base[0], title: "Faaslon Mein Bhi Qareeb", memory: "Do alag shehron ke aasmaan ke neeche ek hi chaand ko dekh kar yaad karna." },
        { id: "ea-l2", date: "Maah 03", place: "Daak-Ghar", title: "Neeli Syahi Ka Khat", memory: "Har hafte intezaar us ek lifaafe ka jismein aapke haath ki likhawat mehfooz ho." },
        { id: "ea-l3", date: "Maah 06", place: "Railway Station", title: "Chhoti Si Mulaqat", memory: "Bheed bhare platform par bas ek jhalak aur saari thakaan pal bhar mein gayab." },
        { id: "ea-l4", date: "Jald Hi", place: "Ek Aangan", title: "Intezaar Ka Sila", memory: "Woh subah door nahi jab har chithhi ki jagah saamne baith kar chai hogi." },
      ],
    };
    return byGen[generation];
  }

  // married
  const byGenMarried: Record<GenerationVibe, TimelineMilestone[]> = {
    "gen-z": [
      ...base.slice(0, 3),
      { id: "gz-m4", date: "Year 02+", place: "Home Kitchen", title: "Married & Still Pookies", memory: "Still splitting last momos, stealing hoodies, and soft-launching Sunday brunch." },
    ],
    millennial: [
      ...base.slice(0, 3),
      { id: "ml-m4", date: "Year 03+", place: "Sunday Veranda", title: "Saathiya Every Ordinary Morning", memory: "Two mismatched chai mugs, shared bills, and still flirting between grocery runs." },
    ],
    "80s-ashiq": [
      ...base.slice(0, 3),
      { id: "ea-m4", date: "Har Saal", place: "Hamara Gharonda", title: "Sindoor Shaamein & Adrak Chai", memory: "Waqt ke saath baalon mein chandi aaye par pehle ishq ki khushboo kam na ho." },
    ],
  };
  return byGenMarried[generation];
}

const GENERATION_QUESTION_FRAMING: Record<
  GenerationVibe,
  {
    prompts: readonly [string, string, string, string];
    cues: readonly [string, string, string, string];
  }
> = {
  "gen-z": {
    prompts: [
      "No-cap check — ",
      "Real-talk — ",
      "Okay, honest mode — ",
      "Vibe check — ",
    ],
    cues: [
      "Zero diplomatic answers, spill it.",
      "Say the unfiltered version.",
      "No dry replies here.",
      "Keep it 100, not polite.",
    ],
  },
  millennial: {
    prompts: [
      "Over chai, tell me — ",
      "Honestly — ",
      "No rush, but — ",
      "Between us — ",
    ],
    cues: [
      "Take your time, then tell the real story.",
      "Put the phone face down and answer.",
      "Skip the polished version.",
      "Say it like it's 2007 and nobody's watching.",
    ],
  },
  "80s-ashiq": {
    prompts: [
      "Huzoor, farmaayein — ",
      "Baa-adab — ",
      "Dil ki baat — ",
      "Aankhon mein dekh kar — ",
    ],
    cues: [
      "Koi bahana nahi, sach bayaan kijiye.",
      "Adab se, magar khul kar.",
      "Bina jhijhak, dil se farmaayein.",
      "Huzoor, sachhi baat kahiye.",
    ],
  },
};

const ERA_QUESTION_CUES: Record<GenerationVibe, Record<RelationshipStage, string>> = {
  "gen-z": {
    crush: "Keep it honest and playful—zero stiff interview energy.",
    arranged: "Families outside—answer without curated filters.",
    dating: "Answer like it's a lazy Sunday cold-brew debrief.",
    "long-distance": "Speak like timezones are temporary, not emotional.",
    married: "Drop routines for ten minutes and answer as who you are today.",
  },
  millennial: {
    crush: "Keep it butterflies-and-banter, not a polite resume check.",
    arranged: "Family pressure off; say what you actually care about.",
    dating: "Talk like a slow Sunday with nowhere urgent to be.",
    "long-distance": "Answer like distance is only geography, not mood.",
    married: "Re-meet each other beyond grocery runs and calendar invites.",
  },
  "80s-ashiq": {
    crush: "Sharam-o-lihaaz thodi kam karke dil ki sachhi baat farmaayein.",
    arranged: "Rasmon se hatkar bina jhijhak ek-doosre ko jaaniye.",
    dating: "Chhat ki chaandni aur chai ke saath aahista guftagu kijiye.",
    "long-distance": "Do shehron ki doori ko ek hi khat aur dua se bhar dijiye.",
    married: "Har saal naye adaab aur purani muskaan ke saath phir miliye.",
  },
};

const GEN_Z_AND_80S_NUDGES: Record<GenerationVibe, readonly [string, string, string, string]> = {
  "gen-z": [
    "No-cap check — ",
    "Real-talk — ",
    "Honest mode — ",
    "Vibe check — ",
  ],
  millennial: [
    "Over chai, tell me — ",
    "Honestly — ",
    "No rush, but — ",
    "Between us — ",
  ],
  "80s-ashiq": [
    "Huzoor, farmaayein — ",
    "Baa-adab — ",
    "Dil ki baat — ",
    "Aankhon mein dekh kar — ",
  ],
};

function stripBannedPhrases(text: string): string {
  return text
    .replace(/\bheart\b/gi, "dil")
    .replace(/\bsoulmate\b/gi, "person")
    .replace(/\bforever\b/gi, "for the long haul")
    .replace(/\balways\b/gi, "still");
}

export function styleQuestionsForGeneration(
  questions: CoffeeQuestion[],
  generation: GenerationVibe = "millennial",
  stage?: RelationshipStage
): CoffeeQuestion[] {
  const profile = GENERATION_PROFILES[generation];
  const framing = GENERATION_QUESTION_FRAMING[generation];
  const stageCue = stage ? ` ${ERA_QUESTION_CUES[generation][stage]}` : "";

  const openerOverride: Record<GenerationVibe, string> = {
    "gen-z": "Green-flag vibe check: what small habit instantly tells you I'm your comfort person?",
    millennial: questions[0]?.prompt ?? "What is one thing your family thinks you're terrible at?",
    "80s-ashiq": "Pehli mulaqat ki guftagu: woh kaunsi ek nazar ya baat thi jisne aapka dil chhoo liya?",
  };

  const isClassicStageDeck = !["hinge-bumble-openers", "chat-smoothers", "first-date-sparks"].includes(
    questions[0]?.deckId ?? ""
  );

  return questions.map((q, idx) => {
    const rotate = idx % 4;
    const basePrompt = idx === 0 && isClassicStageDeck ? openerOverride[generation] : q.prompt;
    const baseFollowUp =
      generation === "80s-ashiq"
        ? profile.questionFollowUpNudge
        : q.followUp
          ? `${q.followUp} • ${profile.questionFollowUpNudge}`
          : profile.questionFollowUpNudge;
    const prefix = GEN_Z_AND_80S_NUDGES[generation][rotate];

    return {
      ...q,
      prompt: stripBannedPhrases(`${prefix}${basePrompt}`),
      followUp: stripBannedPhrases(`${baseFollowUp} ${framing.cues[rotate]}${stageCue}`),
    };
  });
}
