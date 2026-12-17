import type { BudgetTier, DateMode } from "@/types/lovekarlo";

export type DateVibe =
  | "Monsoon"
  | "Midnight Chai"
  | "Quiet Café & Books"
  | "Art & Heritage"
  | "Home Cozy"
  | "Playful Outing";

export interface IndianDateIdea {
  id: string;
  title: string;
  detail: string;
  mode: DateMode;
  budget: BudgetTier;
  vibe: DateVibe;
}

export const INDIAN_DATE_IDEAS: IndianDateIdea[] = [
  // IN-PERSON • ₹0 (12)
  { id: "ip-0-1", title: "Sunset Terrace Chai & Old Songs", detail: "Two steel tumblers of ginger chai on the terrace 20 minutes before dusk, phones in airplane mode.", mode: "in-person", budget: "₹0", vibe: "Monsoon" },
  { id: "ip-0-2", title: "Walk With No Destination", detail: "Pick one tree-lined lane in your neighbourhood and turn only when you spot a sleeping dog or a bakery.", mode: "in-person", budget: "₹0", vibe: "Playful Outing" },
  { id: "ip-0-3", title: "Five-Photo Film Walk", detail: "You only get 5 intentional camera shots of the evening—review them together on a park bench.", mode: "in-person", budget: "₹0", vibe: "Art & Heritage" },
  { id: "ip-0-4", title: "Sunday Newspaper Crossword Swap", detail: "Split one print newspaper over morning chai and race through the puzzle without Googling.", mode: "in-person", budget: "₹0", vibe: "Quiet Café & Books" },
  { id: "ip-0-5", title: "Balcony Monsoon Listening Session", detail: "Turn off every ceiling light, open the windows during rain, and trade 4 tracks that never fail you.", mode: "in-person", budget: "₹0", vibe: "Monsoon" },
  { id: "ip-0-6", title: "Free Gallery or Stepwell Hour", detail: "Visit a free local heritage courtyard or public museum and invent absurd backstories for the quietest exhibits.", mode: "in-person", budget: "₹0", vibe: "Art & Heritage" },
  { id: "ip-0-7", title: "Living Room Blanket Fort & Documentary", detail: "Drag cushions to the floor, switch off overhead lights, and watch an Indian indie short film.", mode: "in-person", budget: "₹0", vibe: "Home Cozy" },
  { id: "ip-0-8", title: "Two-Song Slow Dance in the Kitchen", detail: "Put water on to boil for chai and slow-dance before it whistles or boils over.", mode: "in-person", budget: "₹0", vibe: "Home Cozy" },
  { id: "ip-0-9", title: "Old Photo Album Roast", detail: "Pull up embarrassing 2014–2018 photos on your phones and explain the haircuts.", mode: "in-person", budget: "₹0", vibe: "Home Cozy" },
  { id: "ip-0-10", title: "Midnight Walk to the Corner Tapri", detail: "Step out after dinner just for fresh air and empty-road quiet.", mode: "in-person", budget: "₹0", vibe: "Midnight Chai" },
  { id: "ip-0-11", title: "Bookstore Window Shopping Only", detail: "Browse an independent bookstore for 40 minutes and pitch one book to each other without buying anything yet.", mode: "in-person", budget: "₹0", vibe: "Quiet Café & Books" },
  { id: "ip-0-12", title: "Two-Truths & Childhood Map", detail: "Sit with Google Maps zoomed into your childhood neighbourhoods and point out your exact tuition routes.", mode: "in-person", budget: "₹0", vibe: "Home Cozy" },

  // IN-PERSON • ₹500 (14)
  { id: "ip-500-1", title: "Cutting Chai & Bun Maska Run", detail: "Find the oldest Irani or corner café nearby, order bun maska, and split the last crispy bite.", mode: "in-person", budget: "₹500", vibe: "Midnight Chai" },
  { id: "ip-500-2", title: "Filter Coffee & First-Page Test", detail: "Order two filter coffees, pick two paperbacks off the shelf, and read each other the opening paragraphs.", mode: "in-person", budget: "₹500", vibe: "Quiet Café & Books" },
  { id: "ip-500-3", title: "Monsoon Bhutta & Drive", detail: "Roll the windows down an inch for rain air, stop for roasted corn with lemon-chilli, and keep the queue acoustic.", mode: "in-person", budget: "₹500", vibe: "Monsoon" },
  { id: "ip-500-4", title: "₹500 Street-Food Relay", detail: "Share ₹500 across three different stalls—pani puri, momos, and a kulfi at the end.", mode: "in-person", budget: "₹500", vibe: "Playful Outing" },
  { id: "ip-500-5", title: "Midnight Ice Cream in Slippers", detail: "No dressing up—head out at 11:15 PM purely for two scoops and a slow drive back.", mode: "in-person", budget: "₹500", vibe: "Midnight Chai" },
  { id: "ip-500-6", title: "Four-Ingredient Maggi Upgrade Off", detail: "Spend ₹300 on random pantry upgrades and judge whose midnight Maggi wins on plating.", mode: "in-person", budget: "₹500", vibe: "Home Cozy" },
  { id: "ip-500-7", title: "Metro Loop & Old-City Walk", detail: "Take the metro end-to-end at an off-peak hour and stop at one old sweet shop on the way back.", mode: "in-person", budget: "₹500", vibe: "Art & Heritage" },
  { id: "ip-500-8", title: "Second-Hand Book Treasure Hunt", detail: "Give each other ₹250 at a pavement bookstall and pick one book the other person would never pick alone.", mode: "in-person", budget: "₹500", vibe: "Quiet Café & Books" },
  { id: "ip-500-9", title: "Breakfast Dosa at 8 AM", detail: "Beat weekend crowds with an early-morning masala dosa and filter kaapi before the city wakes up.", mode: "in-person", budget: "₹500", vibe: "Playful Outing" },
  { id: "ip-500-10", title: "Botanical Garden & Nimbu Pani", detail: "Walk the shaded trails before noon, carry a thermos or grab fresh nimbu soda outside the gate.", mode: "in-person", budget: "₹500", vibe: "Monsoon" },
  { id: "ip-500-11", title: "Single-Screen Matinee + Samosa", detail: "Catch an afternoon screening at an old-school single-screen theatre just for the interval samosas.", mode: "in-person", budget: "₹500", vibe: "Art & Heritage" },
  { id: "ip-500-12", title: "Homemade Cold Coffee & Board Game", detail: "Whip cold coffee thick in a jar and settle an old Ludo, Carrom, or Sequence score.", mode: "in-person", budget: "₹500", vibe: "Home Cozy" },
  { id: "ip-500-13", title: "Pottery / Terracotta Chai Cup Stop", detail: "Find a local kulhad tea stall during drizzle and sit on plastic stools watching traffic blur.", mode: "in-person", budget: "₹500", vibe: "Monsoon" },
  { id: "ip-500-14", title: "Postcard Writing From a Café", detail: "Buy two ₹10 postcards, write each other a note across the table, and actually drop them in a red postbox.", mode: "in-person", budget: "₹500", vibe: "Quiet Café & Books" },

  // IN-PERSON • ₹2000+ (12)
  { id: "ip-2k-1", title: "Unhurried Tasting Menu or Regional Thali", detail: "Book a quiet corner table somewhere regional neither of you has tried—zero rushing the bill.", mode: "in-person", budget: "₹2000+", vibe: "Playful Outing" },
  { id: "ip-2k-2", title: "Pottery Wheel & Espresso Afternoon", detail: "Spend two messy hours throwing crooked clay bowls, then grab good coffee nearby.", mode: "in-person", budget: "₹2000+", vibe: "Art & Heritage" },
  { id: "ip-2k-3", title: "Outstation Rain Highway Brunch", detail: "Leave at 7 AM for a nearby hill/lake dhaba or heritage café and drive back before dark.", mode: "in-person", budget: "₹2000+", vibe: "Monsoon" },
  { id: "ip-2k-4", title: "Jazz / Acoustic Live Set & Late Walk", detail: "Book two seats at an intimate acoustic gig, followed by midnight chai on the way home.", mode: "in-person", budget: "₹2000+", vibe: "Midnight Chai" },
  { id: "ip-2k-5", title: "Home Wine & Cheese Board Experiment", detail: "Assemble an over-ambitious grazing board at home with candles and zero phone notifications.", mode: "in-person", budget: "₹2000+", vibe: "Home Cozy" },
  { id: "ip-2k-6", title: "Bookstore Shopping Spree (One Each)", detail: "Pick one hardcover and one coffee each, then trade tables to read in companionable silence.", mode: "in-person", budget: "₹2000+", vibe: "Quiet Café & Books" },
  { id: "ip-2k-7", title: "Heritage Walk + Sit-Down Courtyard Lunch", detail: "Join a morning architectural walk in the old quarters and linger over lunch afterward.", mode: "in-person", budget: "₹2000+", vibe: "Art & Heritage" },
  { id: "ip-2k-8", title: "Cooking Class or Couples Bake-Off", detail: "Learn handmade pasta or croissants together just to laugh at how uneven yours turn out.", mode: "in-person", budget: "₹2000+", vibe: "Playful Outing" },
  { id: "ip-2k-9", title: "Disposable Film Camera Weekend", detail: "Buy a film roll/camera, shoot one full weekend unedited, and get prints developed together.", mode: "in-person", budget: "₹2000+", vibe: "Art & Heritage" },
  { id: "ip-2k-10", title: "Boutique Staycation Night-In", detail: "Check into a quiet heritage stay nearby with room-service breakfast and zero itinerary.", mode: "in-person", budget: "₹2000+", vibe: "Home Cozy" },
  { id: "ip-2k-11", title: "Rooftop Monsoon Dinner Under Cover", detail: "Sit under a sheltered verandah during evening rain with warm soup and dry humor.", mode: "in-person", budget: "₹2000+", vibe: "Monsoon" },
  { id: "ip-2k-12", title: "Late-Night Vinyl / Listening Bar", detail: "Order one slow dessert or mocktail and listen through an entire album side without skipping.", mode: "in-person", budget: "₹2000+", vibe: "Midnight Chai" },

  // LONG-DISTANCE • ₹0 (10)
  { id: "ld-0-1", title: "Synced 9 PM Masala Chai Call", detail: "Both brew chai at the exact same minute and rate each other's froth over video.", mode: "long-distance", budget: "₹0", vibe: "Midnight Chai" },
  { id: "ld-0-2", title: "Two-City Evening Walk", detail: "Walk around your own blocks at dusk on earbuds and narrate the weirdest thing you pass.", mode: "long-distance", budget: "₹0", vibe: "Playful Outing" },
  { id: "ld-0-3", title: "10-Track Liner Notes Exchange", detail: "Send a 10-song playlist where every track must carry a 1-line memory or excuse.", mode: "long-distance", budget: "₹0", vibe: "Monsoon" },
  { id: "ld-0-4", title: "Simultaneous Same-Page Reading", detail: "Hop on a quiet muted video call for 30 minutes while both read your own books in separate cities.", mode: "long-distance", budget: "₹0", vibe: "Quiet Café & Books" },
  { id: "ld-0-5", title: "Google Street View Childhood Tour", detail: "Share screens and walk each other past your school gates, favourite golgappa stall, and college hangouts.", mode: "long-distance", budget: "₹0", vibe: "Art & Heritage" },
  { id: "ld-0-6", title: "PowerPoint Night: Mildly Unhinged", detail: "Give each other a 5-minute slide deck on a niche obsession (e.g., why your city's metro beats theirs).", mode: "long-distance", budget: "₹0", vibe: "Playful Outing" },
  { id: "ld-0-7", title: "Rain Window Audio Note", detail: "Record 2 minutes of rain + street noise from your window and send a sleepy voice note over it.", mode: "long-distance", budget: "₹0", vibe: "Monsoon" },
  { id: "ld-0-8", title: "Cook the Same Recipe on FaceTime", detail: "Prop the phone against a jar and make identical dal-chawal or pasta together.", mode: "long-distance", budget: "₹0", vibe: "Home Cozy" },
  { id: "ld-0-9", title: "Next-Meetup Boring Errand Plan", detail: "Plan the first totally mundane errand and the first celebratory snack for when you're in one room.", mode: "long-distance", budget: "₹0", vibe: "Home Cozy" },
  { id: "ld-0-10", title: "2 AM Voice-Only Confessions", detail: "Turn off cameras, dim the room, and answer 5 questions from the Love Karlo Coffee Deck.", mode: "long-distance", budget: "₹0", vibe: "Midnight Chai" },

  // LONG-DISTANCE • ₹500 (8)
  { id: "ld-500-1", title: "Blind Dessert Delivery Swap", detail: "Order a ₹350 dessert or filter coffee to each other's door without revealing what's arriving.", mode: "long-distance", budget: "₹500", vibe: "Midnight Chai" },
  { id: "ld-500-2", title: "Handwritten Letter by Speed Post", detail: "Write two real pages on paper, stamp it, and wait for the actual physical envelope.", mode: "long-distance", budget: "₹500", vibe: "Quiet Café & Books" },
  { id: "ld-500-3", title: "Watch-Party + Same Popcorn", detail: "Order the same snack in both cities and press play at 3-2-1 on a comfort Bollywood classic.", mode: "long-distance", budget: "₹500", vibe: "Home Cozy" },
  { id: "ld-500-4", title: "Co-Op Indie Game + Cold Coffee", detail: "Grab iced coffees and play an hour of chess, Scribbl, or a 2-player puzzle game on call.", mode: "long-distance", budget: "₹500", vibe: "Playful Outing" },
  { id: "ld-500-5", title: "Same Short Story / Magazine Club", detail: "Pick one essay or short story under ₹500, read it over the week, and dissect it over Sunday coffee.", mode: "long-distance", budget: "₹500", vibe: "Quiet Café & Books" },
  { id: "ld-500-6", title: "Rainy Evening Pakora & Chai Sync", detail: "Order hot pakoras in one city, brew masala chai in the other, and debate whose weather wins.", mode: "long-distance", budget: "₹500", vibe: "Monsoon" },
  { id: "ld-500-7", title: "Virtual Museum Walk + Espresso", detail: "Browse a curated online art archive together over Saturday morning coffee.", mode: "long-distance", budget: "₹500", vibe: "Art & Heritage" },
  { id: "ld-500-8", title: "Midnight Maggi + Late-Night Drive Audio", detail: "One person makes Maggi, the other takes a late call—zero pressure to keep talking.", mode: "long-distance", budget: "₹500", vibe: "Midnight Chai" },

  // LONG-DISTANCE • ₹2000+ (8)
  { id: "ld-2k-1", title: "Parallel Chef Dinner Date", detail: "Order matching meals from a great local spot in both cities, light one candle, and dress up anyway.", mode: "long-distance", budget: "₹2000+", vibe: "Home Cozy" },
  { id: "ld-2k-2", title: "Surprise Care Package Box", detail: "Mail their favourite local snacks, a small book, and a printed Love Karlo letter in one parcel.", mode: "long-distance", budget: "₹2000+", vibe: "Quiet Café & Books" },
  { id: "ld-2k-3", title: "Simultaneous Clay or Paint Kit", detail: "Ship identical mini canvas/clay kits to both houses and reveal your masterpieces at minute 45.", mode: "long-distance", budget: "₹2000+", vibe: "Art & Heritage" },
  { id: "ld-2k-4", title: "Halfway-City Weekend Sketch", detail: "Pick a neutral city neither of you lives in, book train/flight ideas, and plan 48 unhurried hours.", mode: "long-distance", budget: "₹2000+", vibe: "Playful Outing" },
  { id: "ld-2k-5", title: "Live Online Comedy or Acoustic Show", detail: "Stream a ticketed acoustic set or stand-up special together with good takeout.", mode: "long-distance", budget: "₹2000+", vibe: "Midnight Chai" },
  { id: "ld-2k-6", title: "Custom Scent & Monsoon Candle Swap", detail: "Send each other an earthy petrichor/sandalwood candle to light on rainy call nights.", mode: "long-distance", budget: "₹2000+", vibe: "Monsoon" },
  { id: "ld-2k-7", title: "Two-City Same-Author Book Box", detail: "Send the same hardcover with sticky-note bookmarks pre-placed at your favourite lines.", mode: "long-distance", budget: "₹2000+", vibe: "Quiet Café & Books" },
  { id: "ld-2k-8", title: "Next Flight Countdown Dinner", detail: "Lock the next reunion dates over a proper celebratory dinner on video.", mode: "long-distance", budget: "₹2000+", vibe: "Home Cozy" },
  // BONUS FILMY & SHAYARI NIGHTS
  { id: "ip-0-13", title: "DDLJ 'Palat' Evening Walk", detail: "Walk ahead a few steps in the park just to catch them turning back with a cheesy filmi smile.", mode: "in-person", budget: "₹0", vibe: "Playful Outing" },
  { id: "ip-500-15", title: "Tum Se Hi Rain & Bhutta Drive", detail: "Play 'Tum Se Hi' on loop while sharing one masala bhutta and holding hands at red lights.", mode: "in-person", budget: "₹500", vibe: "Monsoon" },
  { id: "ip-2k-13", title: "Yash Chopra Candlelight & Ghazals Night", detail: "Dress up in traditional Indian outfits, light diyas on the balcony, and trade favourite couplets.", mode: "in-person", budget: "₹2000+", vibe: "Art & Heritage" },
  { id: "ld-0-11", title: "Veer-Zaara Same-Chaand Shayari Call", detail: "Step to your windows under the moonlight and dedicate one Hindi love poem or song to each other.", mode: "long-distance", budget: "₹0", vibe: "Midnight Chai" },
];

export function getSwapDateIdea(params: {
  mode: DateMode;
  budget: BudgetTier;
  currentTitle: string;
  vibe?: DateVibe;
}): IndianDateIdea {
  const pool = INDIAN_DATE_IDEAS.filter(
    (idea) =>
      idea.mode === params.mode &&
      idea.budget === params.budget &&
      (!params.vibe || idea.vibe === params.vibe)
  );
  const fallbackPool =
    pool.length > 0
      ? pool
      : INDIAN_DATE_IDEAS.filter((idea) => idea.mode === params.mode);

  const currentIdx = fallbackPool.findIndex((i) => i.title === params.currentTitle);
  const nextIdx = currentIdx >= 0 ? (currentIdx + 1) % fallbackPool.length : 0;
  return fallbackPool[nextIdx];
}
