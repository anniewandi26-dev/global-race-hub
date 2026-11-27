import { prisma } from "@/lib/prisma";
import { buildSeedMeetings, driftOdds, markFinishedIfPast } from "@/lib/racing/seed-data";
import { fetchMacauMeetings } from "@/lib/racing/macau";
import { fetchSportStatsMeetings } from "@/lib/racing/sportstats";
import type { ProviderMeeting } from "@/lib/racing/types";
import { settleBetsForRace } from "@/lib/racing/settle";

async function upsertMeeting(meeting: ProviderMeeting) {
  const row = await prisma.meeting.upsert({
    where: {
      region_courseName_date: {
        region: meeting.region,
        courseName: meeting.courseName,
        date: meeting.date,
      },
    },
    create: {
      externalId: meeting.externalId,
      region: meeting.region,
      courseName: meeting.courseName,
      date: meeting.date,
      going: meeting.going,
      source: meeting.source,
    },
    update: {
      externalId: meeting.externalId,
      going: meeting.going,
      source: meeting.source,
    },
  });

  for (const race of meeting.races) {
    const externalId =
      race.externalId ??
      `${meeting.region}:${meeting.courseName}:${meeting.date}:R${race.raceNumber}`;

    const raceRow = await prisma.race.upsert({
      where: { externalId },
      create: {
        externalId,
        meetingId: row.id,
        raceNumber: race.raceNumber,
        name: race.name,
        distance: race.distance,
        raceClass: race.raceClass,
        purse: race.purse,
        status: race.status,
        startTime: race.startTime ?? undefined,
        surface: race.surface,
      },
      update: {
        meetingId: row.id,
        raceNumber: race.raceNumber,
        name: race.name,
        distance: race.distance,
        raceClass: race.raceClass,
        purse: race.purse,
        status: race.status,
        startTime: race.startTime ?? undefined,
        surface: race.surface,
      },
    });

    for (const runner of race.runners) {
      await prisma.runner.upsert({
        where: {
          raceId_number: {
            raceId: raceRow.id,
            number: runner.number,
          },
        },
        create: {
          externalId: runner.externalId,
          raceId: raceRow.id,
          number: runner.number,
          horseName: runner.horseName,
          jockeyName: runner.jockeyName,
          trainerName: runner.trainerName,
          draw: runner.draw,
          form: runner.form,
          weight: runner.weight,
          age: runner.age,
          winOdds: runner.winOdds,
          placeOdds: runner.placeOdds,
          morningLine: runner.morningLine,
          finishPos: runner.finishPos ?? undefined,
          scratched: runner.scratched ?? false,
        },
        update: {
          externalId: runner.externalId,
          horseName: runner.horseName,
          jockeyName: runner.jockeyName,
          trainerName: runner.trainerName,
          draw: runner.draw,
          form: runner.form,
          weight: runner.weight,
          age: runner.age,
          winOdds: runner.winOdds,
          placeOdds: runner.placeOdds,
          morningLine: runner.morningLine,
          finishPos: runner.finishPos ?? undefined,
          scratched: runner.scratched ?? false,
        },
      });
    }

    if (race.status === "FT") {
      await settleBetsForRace(raceRow.id);
    }
  }
}

function applyDrift(meetings: ProviderMeeting[]): ProviderMeeting[] {
  const tick = Math.floor(Date.now() / (3 * 60 * 1000));
  return meetings.map((m, mi) => ({
    ...m,
    races: m.races.map((r, ri) => ({
      ...r,
      runners: r.runners.map((runner, ui) => {
        if (r.status === "FT") return runner;
        const drifted = driftOdds(runner.morningLine ?? runner.winOdds, tick + mi * 13 + ri * 7 + ui);
        return { ...runner, ...drifted };
      }),
    })),
  }));
}

export async function syncRacingData() {
  const live = await fetchSportStatsMeetings();
  const macau = await fetchMacauMeetings();

  let meetings: ProviderMeeting[] = [];
  let source = "seed";

  if (live.length > 0) {
    const liveRegions = new Set(live.map((m) => m.region));
    const seedFallback = markFinishedIfPast(buildSeedMeetings()).filter(
      (m) => m.region === "macau" || !liveRegions.has(m.region),
    );
    meetings = [...live, ...macau, ...seedFallback.filter((m) => m.region !== "macau")];
    source = "sportstats+macau";
  } else {
    const seeded = markFinishedIfPast(buildSeedMeetings());
    const withoutMacau = seeded.filter((m) => m.region !== "macau");
    meetings = applyDrift([...withoutMacau, ...macau]);
    source = "seed+macau";
  }

  for (const meeting of meetings) {
    await upsertMeeting(meeting);
  }

  await prisma.syncState.upsert({
    where: { id: "global" },
    create: {
      id: "global",
      lastSync: new Date(),
      source,
      lastError: null,
    },
    update: {
      lastSync: new Date(),
      source,
      lastError: null,
    },
  });

  return {
    meetings: meetings.length,
    races: meetings.reduce((n, m) => n + m.races.length, 0),
    source,
  };
}
