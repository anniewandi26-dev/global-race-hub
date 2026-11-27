export const REGIONS = [
  {
    code: "usa",
    label: "USA",
    flag: "🇺🇸",
    courseHint: "Belmont / Santa Anita / Churchill",
    landmark: "/landmarks/usa.jpg",
    landmarkAlt: "Statue of Liberty",
  },
  {
    code: "dubai",
    label: "Dubai",
    flag: "🇦🇪",
    courseHint: "Meydan",
    landmark: "/landmarks/dubai.jpg",
    landmarkAlt: "Burj Khalifa skyline",
  },
  {
    code: "france",
    label: "France",
    flag: "🇫🇷",
    courseHint: "Longchamp / Chantilly",
    landmark: "/landmarks/france.jpg",
    landmarkAlt: "Eiffel Tower",
  },
  {
    code: "singapore",
    label: "Singapore",
    flag: "🇸🇬",
    courseHint: "Kranji",
    landmark: "/landmarks/singapore.jpg",
    landmarkAlt: "Marina Bay Sands",
  },
  {
    code: "macau",
    label: "Macau",
    flag: "🇲🇴",
    courseHint: "Taipa",
    landmark: "/landmarks/macau.jpg",
    landmarkAlt: "Ruins of St. Paul’s",
  },
] as const;

export type RegionCode = (typeof REGIONS)[number]["code"];

export function isRegionCode(value: string): value is RegionCode {
  return REGIONS.some((r) => r.code === value);
}

export function regionLabel(code: string) {
  return REGIONS.find((r) => r.code === code)?.label ?? code.toUpperCase();
}

export function regionLandmark(code: string) {
  return REGIONS.find((r) => r.code === code) ?? null;
}
