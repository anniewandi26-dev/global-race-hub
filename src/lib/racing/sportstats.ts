import type { ProviderMeeting, ProviderRace, ProviderRunner } from "@/lib/racing/types";
import type { RegionCode } from "@/lib/regions";
import { LIVE_REGIONS } from "@/lib/racing/seed-data";

const BASE = "https://sportstatsapi.com/v1";

type ApiRace = {
  id?: number | string;
  race_id?: string;
  name?: string;
  race_name?: string;
  distance?: string;
  race_class?: string;
  purse?: string;
  status?: string;
  start_time?: string;
  race_date?: string;
  surface?: string;
  meeting?: {
    id?: number;
    name?: string;
    date?: string;
    going?: string;
    region?: string;
  };
  runners?: ApiRunner[];
};

type ApiRunner = {
  id?: number;
  number?: string | number;
  horse_name?: string;
  name?: string;
  jockey?: { name?: string } | string;
  trainer?: { name?: string } | string;
  draw?: number;
  recent_form?: string;
  form?: string;
  weight?: string;
  age?: number;
  morning_line?: { decimal?: number };
  odds?: { best?: { decimal?: number } };
  finish_position?: number;
  scratched?: boolean;
};

function jockeyName(value: ApiRunner["jockey"]) {
  if (!value) return undefined;
  if (typeof value === "string") return value;
  return value.name;
}

function mapRunner(r: ApiRunner, index: number): ProviderRunner {
  const win =
    r.odds?.best?.decimal ??
    r.morning_line?.decimal ??
    Number((3 + index * 1.4).toFixed(2));
  return {
    externalId: r.id != null ? String(r.id) : undefined,
    number: Number(r.number ?? index + 1),
    horseName: r.horse_name ?? r.name ?? `Runner ${index + 1}`,
    jockeyName: jockeyName(r.jockey),
    trainerName: typeof r.trainer === "string" ? r.trainer : r.trainer?.name,
    draw: r.draw,
    form: r.recent_form ?? r.form,
    weight: r.weight,
    age: r.age,
    winOdds: win,
    placeOdds: Math.max(1.15, Number((win * 0.38).toFixed(2))),
    morningLine: r.morning_line?.decimal,
    finishPos: r.finish_position ?? null,
    scratched: Boolean(r.scratched),
  };
}

function mapRace(race: ApiRace, index: number): ProviderRace {
  return {
    externalId: String(race.race_id ?? race.id ?? `ss-${index}`),
    raceNumber: index + 1,
    name: race.name ?? race.race_name ?? `Race ${index + 1}`,
    distance: race.distance,
    raceClass: race.race_class,
    purse: race.purse,
    status: race.status ?? "NS",
    startTime: race.start_time ? new Date(race.start_time) : null,
    surface: race.surface,
    runners: (race.runners ?? []).map(mapRunner),
  };
}

async function fetchRegion(region: RegionCode, apiKey: string): Promise<ProviderMeeting[]> {
  const url = new URL(`${BASE}/horse-racing/races`);
  url.searchParams.set("region", region);
  url.searchParams.set("future", "true");
  url.searchParams.set("limit", "100");

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: "application/json",
    },
    next: { revalidate: 0 },
    signal: AbortSignal.timeout(4000),
  });

  if (!res.ok) {
    throw new Error(`SportStats ${region} failed: ${res.status}`);
  }

  const json = (await res.json()) as { data?: ApiRace[] };
  const races = json.data ?? [];
  const byMeeting = new Map<string, ProviderMeeting>();

  races.forEach((race, idx) => {
    const courseName = race.meeting?.name ?? `${region.toUpperCase()} Meeting`;
    const date =
      race.meeting?.date ??
      (race.race_date ? race.race_date.slice(0, 10) : new Date().toISOString().slice(0, 10));
    const key = `${region}|${courseName}|${date}`;
    if (!byMeeting.has(key)) {
      byMeeting.set(key, {
        externalId: race.meeting?.id != null ? String(race.meeting.id) : undefined,
        region,
        courseName,
        date,
        going: race.meeting?.going,
        source: "sportstats",
        races: [],
      });
    }
    const meeting = byMeeting.get(key)!;
    const mapped = mapRace(race, meeting.races.length || idx);
    if (mapped.runners.length === 0) return;
    meeting.races.push(mapped);
  });

  return [...byMeeting.values()];
}

export async function fetchSportStatsMeetings(): Promise<ProviderMeeting[]> {
  const apiKey = process.env.SPORTSTATS_API_KEY?.trim();
  if (!apiKey) return [];

  const chunks = await Promise.allSettled(
    LIVE_REGIONS.map((region) => fetchRegion(region, apiKey)),
  );

  const meetings: ProviderMeeting[] = [];
  for (const chunk of chunks) {
    if (chunk.status === "fulfilled") meetings.push(...chunk.value);
  }
  return meetings;
}
