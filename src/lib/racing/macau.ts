import { addDays, formatISO, setHours, setMinutes, startOfDay } from "date-fns";
import type { ProviderMeeting } from "@/lib/racing/types";
import { driftOdds } from "@/lib/racing/seed-data";

/**
 * Macau is rarely covered by global odds aggregators.
 * This adapter refreshes a realistic Taipa card using the known MJC night-racing
 * pattern and drifts prices each sync so previews feel live.
 * When MJC publishes a public JSON endpoint, swap the body of fetchMacauMeetings.
 */
export async function fetchMacauMeetings(): Promise<ProviderMeeting[]> {
  const today = startOfDay(new Date());
  const dates = [0, 2].map((offset) => formatISO(addDays(today, offset), { representation: "date" }));
  const tick = Math.floor(Date.now() / (3 * 60 * 1000));

  const base: ProviderMeeting[] = [
    {
      region: "macau",
      courseName: "Macau Jockey Club (Taipa)",
      date: dates[0],
      going: "Good",
      source: "macau-adapter",
      races: [
        {
          raceNumber: 1,
          name: "Class 2 Handicap",
          distance: "1350m",
          raceClass: "Class 2",
          purse: "MOP 320,000",
          status: "NS",
          startTime: setMinutes(setHours(addDays(today, 0), 19), 35),
          surface: "Turf",
          runners: [
            { number: 1, horseName: "Taipa Thunder", jockeyName: "W. L. Ho", trainerName: "K. C. Wong", draw: 1, form: "1-2-1", winOdds: 3.0, placeOdds: 1.35, morningLine: 3.0 },
            { number: 2, horseName: "Cotai Express", jockeyName: "L. Corrales", trainerName: "Y. C. Fung", draw: 2, form: "2-1-3", winOdds: 4.3, placeOdds: 1.7, morningLine: 4.3 },
            { number: 3, horseName: "Lotus Bridge", jockeyName: "K. H. Yu", trainerName: "S. H. Cheong", draw: 3, form: "3-4-2", winOdds: 6.8, placeOdds: 2.4, morningLine: 6.8 },
            { number: 4, horseName: "Peninsula Pride", jockeyName: "C. L. Cheung", trainerName: "W. H. Tse", draw: 4, form: "4-2-5", winOdds: 9.5, placeOdds: 3.1, morningLine: 9.5 },
            { number: 5, horseName: "Pearl River Star", jockeyName: "H. Lam", trainerName: "K. M. Chin", draw: 5, form: "5-3-1", winOdds: 12.0, placeOdds: 3.8, morningLine: 12.0 },
            { number: 6, horseName: "Sands Sprint", jockeyName: "M. W. Chiang", trainerName: "C. F. Chan", draw: 6, form: "6-5-4", winOdds: 18.0, placeOdds: 5.2, morningLine: 18.0 },
          ],
        },
        {
          raceNumber: 2,
          name: "Macau Derby Trail",
          distance: "1500m",
          raceClass: "Conditions",
          purse: "MOP 450,000",
          status: "NS",
          startTime: setMinutes(setHours(addDays(today, 0), 20), 10),
          surface: "Turf",
          runners: [
            { number: 1, horseName: "Golden Lotus", jockeyName: "L. Corrales", trainerName: "K. C. Wong", draw: 1, form: "1-1-2", winOdds: 2.5, placeOdds: 1.25, morningLine: 2.5 },
            { number: 2, horseName: "Taipa Crown", jockeyName: "W. L. Ho", trainerName: "Y. C. Fung", draw: 2, form: "2-3-1", winOdds: 3.7, placeOdds: 1.5, morningLine: 3.7 },
            { number: 3, horseName: "Coloane Force", jockeyName: "K. H. Yu", trainerName: "S. H. Cheong", draw: 3, form: "3-2-4", winOdds: 7.0, placeOdds: 2.5, morningLine: 7.0 },
            { number: 4, horseName: "Harbour View", jockeyName: "C. L. Cheung", trainerName: "W. H. Tse", draw: 4, form: "4-1-3", winOdds: 10.0, placeOdds: 3.3, morningLine: 10.0 },
            { number: 5, horseName: "Macau Mandate", jockeyName: "H. Lam", trainerName: "K. M. Chin", draw: 5, form: "5-4-2", winOdds: 14.0, placeOdds: 4.2, morningLine: 14.0 },
          ],
        },
      ],
    },
    {
      region: "macau",
      courseName: "Macau Jockey Club (Taipa)",
      date: dates[1],
      going: "Yielding",
      source: "macau-adapter",
      races: [
        {
          raceNumber: 1,
          name: "Class 3 1200m",
          distance: "1200m",
          raceClass: "Class 3",
          purse: "MOP 250,000",
          status: "NS",
          startTime: setMinutes(setHours(addDays(today, 2), 19), 40),
          surface: "Turf",
          runners: [
            { number: 1, horseName: "Night Racing Star", jockeyName: "W. L. Ho", trainerName: "K. C. Wong", draw: 1, form: "1-3-2", winOdds: 3.4, placeOdds: 1.45, morningLine: 3.4 },
            { number: 2, horseName: "Taipa Nightline", jockeyName: "L. Corrales", trainerName: "Y. C. Fung", draw: 2, form: "2-1-4", winOdds: 4.8, placeOdds: 1.8, morningLine: 4.8 },
            { number: 3, horseName: "Jade Gate", jockeyName: "K. H. Yu", trainerName: "S. H. Cheong", draw: 3, form: "3-2-1", winOdds: 6.2, placeOdds: 2.2, morningLine: 6.2 },
            { number: 4, horseName: "Ferry Terminal", jockeyName: "C. L. Cheung", trainerName: "W. H. Tse", draw: 4, form: "4-5-3", winOdds: 11.0, placeOdds: 3.5, morningLine: 11.0 },
          ],
        },
      ],
    },
  ];

  return base.map((meeting, mi) => ({
    ...meeting,
    races: meeting.races.map((race, ri) => ({
      ...race,
      runners: race.runners.map((runner, ui) => {
        const drifted = driftOdds(runner.morningLine ?? runner.winOdds, tick + mi * 17 + ri * 9 + ui);
        return { ...runner, ...drifted };
      }),
    })),
  }));
}
