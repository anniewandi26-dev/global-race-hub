import type { RegionCode } from "@/lib/regions";

export type ProviderRunner = {
  externalId?: string;
  number: number;
  horseName: string;
  jockeyName?: string;
  trainerName?: string;
  draw?: number;
  form?: string;
  weight?: string;
  age?: number;
  winOdds: number;
  placeOdds: number;
  morningLine?: number;
  finishPos?: number | null;
  scratched?: boolean;
};

export type ProviderRace = {
  externalId?: string;
  raceNumber: number;
  name: string;
  distance?: string;
  raceClass?: string;
  purse?: string;
  status: string;
  startTime?: Date | null;
  surface?: string;
  runners: ProviderRunner[];
};

export type ProviderMeeting = {
  externalId?: string;
  region: RegionCode;
  courseName: string;
  date: string;
  going?: string;
  source: string;
  races: ProviderRace[];
};
