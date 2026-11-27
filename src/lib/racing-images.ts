import type { RegionCode } from "@/lib/regions";
import type { MessageKey } from "@/i18n/messages/en";

export type RacingImage = {
  src: string;
  alt: string;
  altKey?: MessageKey;
};

/** Local race photography (no landmark / city symbols). */
export const HERO_IMAGE: RacingImage = {
  src: "/racing/action-1.jpg",
  alt: "Thoroughbreds racing into the home stretch",
  altKey: "img.hero",
};

type HeroAd = RacingImage & { region?: RegionCode | "global" };

/**
 * Ten distinct hero frames (unique photos only — no duplicate region copies).
 * Region tags let IP home lead the carousel order.
 */
export const HERO_ADS: HeroAd[] = [
  {
    src: "/racing/action-1.jpg",
    alt: "Thoroughbreds racing into the home stretch",
    altKey: "img.hero",
    region: "global",
  },
  {
    src: "/racing/action-2.jpg",
    alt: "Racehorse and jockey surging past the finish",
    altKey: "img.hero",
    region: "global",
  },
  {
    src: "/racing/usa.jpg",
    alt: "American dirt racing with jockeys in silks",
    altKey: "img.usa",
    region: "usa",
  },
  {
    src: "/racing/dubai.jpg",
    alt: "Night racing under floodlights",
    altKey: "img.dubai",
    region: "dubai",
  },
  {
    src: "/racing/france.jpg",
    alt: "European turf racing on lush grass",
    altKey: "img.france",
    region: "france",
  },
  {
    src: "/racing/singapore.jpg",
    alt: "Evening turf racing under stadium lights",
    altKey: "img.singapore",
    region: "singapore",
  },
  {
    src: "/racing/macau.jpg",
    alt: "Night thoroughbred racing",
    altKey: "img.macau",
    region: "macau",
  },
  {
    // Use -sm so the tunnel/dev server is not crushed by 1MB originals.
    src: "/racing/ads/ad-08-sm.jpg",
    alt: "Jockey in racing silks before the race",
    altKey: "img.hero",
    region: "global",
  },
  {
    src: "/racing/ads/ad-09-sm.jpg",
    alt: "Champion jockey portrait at the track",
    altKey: "img.hero",
    region: "global",
  },
  {
    src: "/racing/ads/ad-10.jpg",
    alt: "Jockey ready under race-day lights",
    altKey: "img.hero",
    region: "global",
  },
];

const HERO_SLIDE_COUNT = 10;

/** Lead with home-region track photo, then globals / other regions — always 10 unique frames. */
export function heroAdsForHome(home: RegionCode | null | undefined): RacingImage[] {
  const homeAds = home ? HERO_ADS.filter((a) => a.region === home) : [];
  const globalAds = HERO_ADS.filter((a) => a.region === "global");
  const otherAds = HERO_ADS.filter(
    (a) => a.region && a.region !== "global" && a.region !== home,
  );

  const ordered: RacingImage[] = [];
  const seen = new Set<string>();
  const push = (img: RacingImage) => {
    if (seen.has(img.src)) return;
    seen.add(img.src);
    ordered.push(img);
  };

  for (const ad of homeAds) push(ad);
  for (const ad of globalAds) push(ad);
  for (const ad of otherAds) push(ad);
  for (const ad of HERO_ADS) push(ad);

  return ordered.slice(0, HERO_SLIDE_COUNT);
}

export const REGION_IMAGES: Record<RegionCode, RacingImage> = {
  usa: {
    src: "/racing/usa.jpg",
    alt: "American dirt racing with jockeys in silks",
    altKey: "img.usa",
  },
  dubai: {
    src: "/racing/dubai.jpg",
    alt: "Night racing under floodlights at a desert track",
    altKey: "img.dubai",
  },
  france: {
    src: "/racing/france.jpg",
    alt: "European turf racing on lush grass",
    altKey: "img.france",
  },
  singapore: {
    src: "/racing/singapore.jpg",
    alt: "Evening turf racing under stadium lights",
    altKey: "img.singapore",
  },
  macau: {
    src: "/racing/macau.jpg",
    alt: "Night thoroughbred racing at Taipa",
    altKey: "img.macau",
  },
};

const ACTION_2: RacingImage = {
  src: "/racing/action-2.jpg",
  alt: "Racehorse and jockey surging past the finish area",
  altKey: "img.hero",
};

export const COURSE_IMAGES: Array<{ match: RegExp; image: RacingImage }> = [
  { match: /santa anita/i, image: REGION_IMAGES.usa },
  { match: /gulfstream/i, image: ACTION_2 },
  { match: /meydan/i, image: REGION_IMAGES.dubai },
  { match: /longchamp|paris/i, image: REGION_IMAGES.france },
  { match: /chantilly/i, image: HERO_IMAGE },
  { match: /kranji|singapore/i, image: REGION_IMAGES.singapore },
  { match: /macau|taipa/i, image: REGION_IMAGES.macau },
];

export const RACE_ACTION_IMAGES: RacingImage[] = [
  HERO_IMAGE,
  ACTION_2,
  REGION_IMAGES.usa,
  REGION_IMAGES.dubai,
  REGION_IMAGES.france,
  REGION_IMAGES.singapore,
  REGION_IMAGES.macau,
];

export const NEWS_IMAGES: Record<string, RacingImage> = {
  dirt: REGION_IMAGES.usa,
  night: REGION_IMAGES.dubai,
  turf: REGION_IMAGES.france,
  evening: REGION_IMAGES.singapore,
  guide: ACTION_2,
};

export function imageForRegion(region: string): RacingImage {
  if (region in REGION_IMAGES) return REGION_IMAGES[region as RegionCode];
  return HERO_IMAGE;
}

export function imageForMeeting(courseName: string, region: string): RacingImage {
  const hit = COURSE_IMAGES.find((c) => c.match.test(courseName));
  if (hit) return hit.image;
  return imageForRegion(region);
}

export function imageForRace(raceId: string, courseName: string, region: string): RacingImage {
  let hash = 0;
  for (let i = 0; i < raceId.length; i += 1) hash = (hash + raceId.charCodeAt(i) * (i + 1)) % 997;
  if (hash % 3 === 0) return RACE_ACTION_IMAGES[hash % RACE_ACTION_IMAGES.length];
  return imageForMeeting(courseName, region);
}

export function imageForNews(region: string, coverHint?: string | null): RacingImage {
  if (coverHint && coverHint in NEWS_IMAGES) return NEWS_IMAGES[coverHint];
  return imageForRegion(region);
}

export function localizeImage(
  image: RacingImage,
  t: (key: MessageKey) => string,
): RacingImage {
  if (!image.altKey) return image;
  return { ...image, alt: t(image.altKey) };
}
