import type { RegionCode } from "@/lib/regions";

export type RegionArticle = {
  code: RegionCode;
  title: string;
  headline: string;
  intro: string;
  tracks: string[];
  highlights: string[];
  sections: Array<{ heading: string; body: string }>;
};

export const REGION_CONTENT: Record<RegionCode, RegionArticle> = {
  usa: {
    code: "usa",
    title: "USA Racing",
    headline: "Dirt, turf, and the American classic circuit",
    intro:
      "United States thoroughbred racing spans coast-to-coast meetings — from California’s Santa Anita winter cards to Florida’s Gulfstream programmes and the historic Triple Crown trail. POSTTIME’s USA board follows real venues, race names, and card structure so you can read American form the way a trackside player would.",
    tracks: ["Santa Anita Park", "Gulfstream Park", "Churchill Downs", "Belmont Park", "Saratoga"],
    highlights: [
      "Dirt sprints and route handicaps sit beside turf allowances",
      "Morning-line style pricing shapes early markets",
      "Prep races feed into graded stakes seasons",
    ],
    sections: [
      {
        heading: "How a US card is built",
        body: "A typical American afternoon opens with maidens or claiming races, then climbs into allowances and stakes. Distances are often listed in furlongs or miles. Surfaces split between dirt and turf, and going notes such as Fast or Firm matter when you compare recent runs.",
      },
      {
        heading: "Santa Anita & Gulfstream on POSTTIME",
        body: "POSTTIME currently features Santa Anita and Gulfstream style meetings with cloth numbers, jockey and trainer lines, recent form strings, and Win/Place markets. Open Race 1 for the first leg of the card, then work through later races as the meeting unfolds.",
      },
      {
        heading: "What to watch",
        body: "Look for pace scenarios on dirt — early speed versus closers — and turf form that travels between California and Florida. Trainer colonies around Baffert, Mandella, Pletcher and Brown names regularly shape short-priced favourites and value overlays alike.",
      },
    ],
  },
  dubai: {
    code: "dubai",
    title: "Dubai Racing",
    headline: "Night racing under the Meydan lights",
    intro:
      "Dubai’s racing calendar centres on Meydan Racecourse, where night cards and the Carnival pathway bring international stables onto desert dirt and turf. The atmosphere is floodlit, fast, and built for big occasions — from preparatory miles to Group-level features.",
    tracks: ["Meydan Racecourse"],
    highlights: [
      "Floodlit night programmes with international riders",
      "Dirt and turf routes used in Carnival prep style races",
      "Godolphin and local yards share the same board",
    ],
    sections: [
      {
        heading: "Meydan night rhythm",
        body: "Meetings often begin in the evening local time. Distances appear in metres, purses in AED, and fields mix European, Australian, and Middle Eastern form. The Creek Mile and middle-distance listed-style contests are classic reading points on the POSTTIME Dubai tab.",
      },
      {
        heading: "Reading desert dirt",
        body: "Desert dirt can reward horses that travel strongly mid-race. Watch for proven Meydan runners, and for European turf horses adapting to the surface. Jockey bookings for Buick, Crowley, Doyle and local riders often telegraph yard intent.",
      },
      {
        heading: "On the POSTTIME board",
        body: "Dubai meetings sync with the rest of the global card. Tap into Race 1 for the early night leg, then follow later races as prices move between sync cycles.",
      },
    ],
  },
  france: {
    code: "france",
    title: "France Racing",
    headline: "Turf classics from Longchamp to Chantilly",
    intro:
      "French racing is rooted in turf, stamina, and classic preparation. ParisLongchamp and Chantilly host the sort of listed and Group contests that shape European form books — from early season trials to Arc-pathway narratives.",
    tracks: ["ParisLongchamp", "Chantilly", "Deauville", "Saint-Cloud"],
    highlights: [
      "Metric distances and France Galop style race titles",
      "Soft or good turf can rewrite pace maps",
      "Trainer strings from Fabre, Rouget, Head and Ferland",
    ],
    sections: [
      {
        heading: "Longchamp character",
        body: "ParisLongchamp’s sweeping turns reward balance and finishing kick. Races such as Prix de la Seine or Prix du Bois style contests give a clean look at classic-distance and sprint turf form before the biggest Paris weekends.",
      },
      {
        heading: "Chantilly depth",
        body: "Chantilly’s training centre and racecourse produce deep fillies’ and colts’ trials. Prix de Diane pathway races are especially useful for spotting three-year-old progression.",
      },
      {
        heading: "Using the France tab",
        body: "POSTTIME presents French cards with going notes, purse lines in euros, and decimal odds. Compare recent form strings carefully — French form often compresses around a few yard clusters.",
      },
    ],
  },
  singapore: {
    code: "singapore",
    title: "Singapore Racing",
    headline: "Kranji evenings on the ASEAN circuit",
    intro:
      "Singapore Turf Club racing at Kranji remains one of Asia’s most watchable midweek and weekend rhythms. Class handicaps into Stakes A create a natural ladder for following Lion City form under evening lights.",
    tracks: ["Singapore Turf Club (Kranji)"],
    highlights: [
      "Class 4 into Stakes A progression",
      "Metric turf distances with humid track notes",
      "Local and visiting jockey colonies",
    ],
    sections: [
      {
        heading: "How Kranji cards climb",
        body: "Many programmes open with Class 4 or Class 3 handicaps before sharper Stakes races. Distances around 1200m–1600m dominate. Going may be listed as Good or Good to Yielding, which matters for kickback and tempo.",
      },
      {
        heading: "Form that travels in ASEAN",
        body: "Singapore form often intersects with Malaysian and Australian imports. Watch for proven Kranji milers, barrier draws on tighter bends, and trainer patterns around Freedman, Burridge and Fitzsimmons style barns.",
      },
      {
        heading: "POSTTIME Singapore board",
        body: "Open the Singapore region for tonight’s Kranji meeting, then jump into individual races for cloth numbers, jockeys, and Win/Place prices in your selected currency.",
      },
    ],
  },
  macau: {
    code: "macau",
    title: "Macau Racing",
    headline: "Taipa night cards and Derby-trail energy",
    intro:
      "Macau Jockey Club racing at Taipa is a dedicated night-racing scene with Class handicaps and feature conditions races. Global odds aggregators often skip Macau — POSTTIME keeps a focused Taipa adapter so the region stays on the same board as USA, Dubai, France, and Singapore.",
    tracks: ["Macau Jockey Club (Taipa)"],
    highlights: [
      "Night racing under Taipa lights",
      "Class 2–3 handicaps plus Derby-trail style features",
      "MOP purses and local jockey colonies",
    ],
    sections: [
      {
        heading: "Taipa presentation",
        body: "Cards typically list distances in metres with Class ratings familiar to Asian form readers. Cloth numbers, draws, and trainer names follow Macau Jockey Club conventions so the board feels authentic.",
      },
      {
        heading: "Feature races",
        body: "Macau Derby trail style conditions races sit above supporting handicaps. Short-priced locals often duel with improving Class horses stepping up in trip.",
      },
      {
        heading: "Reading Macau on POSTTIME",
        body: "Because Macau rarely appears on worldwide feeds, POSTTIME refreshes Taipa meetings on the same cadence as other regions. Use the region page to learn the circuit, then open today’s races for the live card.",
      },
    ],
  },
};

export function getRegionContent(code: string): RegionArticle | null {
  if (code in REGION_CONTENT) return REGION_CONTENT[code as RegionCode];
  return null;
}
