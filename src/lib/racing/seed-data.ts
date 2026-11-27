import { addDays, addHours, addMinutes, formatISO, setHours, setMinutes, startOfDay } from "date-fns";
import type { ProviderMeeting } from "@/lib/racing/types";
import type { RegionCode } from "@/lib/regions";

function dayOffset(offset: number) {
  return formatISO(startOfDay(addDays(new Date(), offset)), { representation: "date" });
}

function atLocal(dayOffsetNum: number, hour: number, minute: number) {
  const base = startOfDay(addDays(new Date(), dayOffsetNum));
  return setMinutes(setHours(base, hour), minute);
}

/** Always-open virtual tote times — rebuild relative to "now" so buttons stay bettable. */
function toteTime(raceNumber: number, meetingSlot = 0) {
  return addMinutes(addHours(new Date(), 1 + meetingSlot * 4), (raceNumber - 1) * 28);
}

function runners(
  entries: Array<{
    number: number;
    horse: string;
    jockey: string;
    trainer: string;
    draw: number;
    form: string;
    win: number;
    place?: number;
  }>,
) {
  return entries.map((e) => ({
    number: e.number,
    horseName: e.horse,
    jockeyName: e.jockey,
    trainerName: e.trainer,
    draw: e.draw,
    form: e.form,
    weight: "126",
    age: 4 + (e.number % 3),
    winOdds: e.win,
    placeOdds: e.place ?? Math.max(1.2, Number((e.win * 0.38).toFixed(2))),
    morningLine: e.win,
  }));
}

/** Real venues + realistic cards for demo / offline sync. */
export function buildSeedMeetings(): ProviderMeeting[] {
  const meetings: ProviderMeeting[] = [
    {
      region: "usa",
      courseName: "Santa Anita Park",
      date: dayOffset(0),
      going: "Fast",
      source: "seed",
      races: [
        {
          raceNumber: 1,
          name: "Maiden Special Weight",
          distance: "6f",
          raceClass: "MSW",
          purse: "$65,000",
          status: "NS",
          startTime: toteTime(1, 0),
          surface: "Dirt",
          runners: runners([
            { number: 1, horse: "Coastal Signal", jockey: "J. Hernandez", trainer: "B. Baffert", draw: 1, form: "3-2-1", win: 3.4 },
            { number: 2, horse: "Pacific Ledger", jockey: "F. Prat", trainer: "R. Mandella", draw: 2, form: "4-1-2", win: 5.5 },
            { number: 3, horse: "San Gabriel Fire", jockey: "I. Ortiz Jr.", trainer: "C. McGaughey", draw: 3, form: "2-5-3", win: 4.2 },
            { number: 4, horse: "Arroyo Flash", jockey: "U. Rispoli", trainer: "P. D'Amato", draw: 4, form: "6-4-1", win: 8.0 },
            { number: 5, horse: "Westwood Dream", jockey: "K. Kimura", trainer: "J. Sadler", draw: 5, form: "5-3-4", win: 12.0 },
            { number: 6, horse: "Golden State Line", jockey: "A. Cedillo", trainer: "M. McCarthy", draw: 6, form: "1-7-2", win: 6.5 },
          ]),
        },
        {
          raceNumber: 2,
          name: "Allowance Optional Claiming",
          distance: "1 1/16m",
          raceClass: "AOC",
          purse: "$72,000",
          status: "NS",
          startTime: toteTime(2, 0),
          surface: "Turf",
          runners: runners([
            { number: 1, horse: "Emerald Mile", jockey: "F. Prat", trainer: "C. Dollase", draw: 1, form: "1-1-3", win: 2.9 },
            { number: 2, horse: "Turf Conspiracy", jockey: "J. Rosario", trainer: "R. Baltas", draw: 2, form: "2-4-1", win: 4.8 },
            { number: 3, horse: "Seabreeze King", jockey: "H. Berrios", trainer: "J. Shirreffs", draw: 3, form: "3-2-5", win: 7.5 },
            { number: 4, horse: "Huntington Bay", jockey: "T. Pereira", trainer: "M. Glatt", draw: 4, form: "4-6-2", win: 9.0 },
            { number: 5, horse: "Citrus Blitz", jockey: "A. Fresu", trainer: "P. Miller", draw: 5, form: "5-1-4", win: 5.2 },
          ]),
        },
        {
          raceNumber: 3,
          name: "Santa Anita Handicap Prep",
          distance: "1 1/8m",
          raceClass: "Stakes",
          purse: "$150,000",
          status: "NS",
          startTime: toteTime(3, 0),
          surface: "Dirt",
          runners: runners([
            { number: 1, horse: "Desert Mandate", jockey: "I. Ortiz Jr.", trainer: "B. Baffert", draw: 1, form: "1-2-1", win: 2.6 },
            { number: 2, horse: "Midnight Auction", jockey: "F. Prat", trainer: "J. Sadler", draw: 2, form: "2-1-3", win: 4.0 },
            { number: 3, horse: "Iron Canon", jockey: "J. Hernandez", trainer: "R. Mandella", draw: 3, form: "3-3-2", win: 6.0 },
            { number: 4, horse: "Sierra Dividend", jockey: "U. Rispoli", trainer: "P. D'Amato", draw: 4, form: "4-2-4", win: 11.0 },
            { number: 5, horse: "Rough Draft", jockey: "K. Frey", trainer: "M. McCarthy", draw: 5, form: "5-4-1", win: 15.0 },
            { number: 6, horse: "Claiming Crown", jockey: "A. Cedillo", trainer: "D. O'Neill", draw: 6, form: "2-5-3", win: 8.5 },
            { number: 7, horse: "Pasadena Pulse", jockey: "E. Maldonado", trainer: "V. Cerin", draw: 7, form: "6-3-5", win: 22.0 },
          ]),
        },
      ],
    },
    {
      region: "usa",
      courseName: "Gulfstream Park",
      date: dayOffset(1),
      going: "Firm",
      source: "seed",
      races: [
        {
          raceNumber: 1,
          name: "Florida Allowance",
          distance: "7f",
          raceClass: "ALW",
          purse: "$58,000",
          status: "NS",
          startTime: toteTime(1, 1),
          surface: "Dirt",
          runners: runners([
            { number: 1, horse: "Atlantic Margin", jockey: "L. Saez", trainer: "T. Pletcher", draw: 1, form: "1-3-2", win: 3.1 },
            { number: 2, horse: "Miami Ledger", jockey: "I. Ortiz Jr.", trainer: "C. Brown", draw: 2, form: "2-1-4", win: 4.6 },
            { number: 3, horse: "Everglades Run", jockey: "J. Castellano", trainer: "B. Lynch", draw: 3, form: "4-2-1", win: 7.0 },
            { number: 4, horse: "Palm Current", jockey: "T. Gaffalione", trainer: "S. Joseph Jr.", draw: 4, form: "3-5-2", win: 9.5 },
            { number: 5, horse: "Hialeah Shadow", jockey: "E. Jaramillo", trainer: "J. Casse", draw: 5, form: "5-4-3", win: 13.0 },
          ]),
        },
        {
          raceNumber: 2,
          name: "Optional Claiming",
          distance: "1m",
          raceClass: "OCL",
          purse: "$52,000",
          status: "NS",
          startTime: toteTime(2, 1),
          surface: "Turf",
          runners: runners([
            { number: 1, horse: "Coral Gables", jockey: "L. Saez", trainer: "T. Pletcher", draw: 1, form: "1-2-1", win: 2.8 },
            { number: 2, horse: "Biscayne Bay", jockey: "I. Ortiz Jr.", trainer: "C. Brown", draw: 2, form: "2-1-3", win: 4.4 },
            { number: 3, horse: "Key West Form", jockey: "J. Castellano", trainer: "B. Lynch", draw: 3, form: "3-4-2", win: 6.6 },
            { number: 4, horse: "Sunrise Strip", jockey: "T. Gaffalione", trainer: "S. Joseph Jr.", draw: 4, form: "4-2-5", win: 9.0 },
            { number: 5, horse: "Aventura Flash", jockey: "E. Jaramillo", trainer: "J. Casse", draw: 5, form: "5-3-1", win: 14.0 },
            { number: 6, horse: "Gulf Breeze", jockey: "P. Lopez", trainer: "M. Maker", draw: 6, form: "6-5-4", win: 18.0 },
          ]),
        },
        {
          raceNumber: 3,
          name: "Allowance",
          distance: "6f",
          raceClass: "ALW",
          purse: "$48,000",
          status: "NS",
          startTime: toteTime(3, 1),
          surface: "Dirt",
          runners: runners([
            { number: 1, horse: "Sprint Ledger", jockey: "L. Saez", trainer: "T. Pletcher", draw: 1, form: "1-1-2", win: 3.0 },
            { number: 2, horse: "Dirt Dividend", jockey: "I. Ortiz Jr.", trainer: "C. Brown", draw: 2, form: "2-3-1", win: 4.2 },
            { number: 3, horse: "Fast Claim", jockey: "J. Rosario", trainer: "B. Lynch", draw: 3, form: "3-2-4", win: 7.1 },
            { number: 4, horse: "Wire to Wire", jockey: "T. Gaffalione", trainer: "S. Joseph Jr.", draw: 4, form: "4-5-2", win: 11.0 },
            { number: 5, horse: "Late Kick", jockey: "M. Franco", trainer: "J. Casse", draw: 5, form: "5-4-3", win: 16.0 },
          ]),
        },
        {
          raceNumber: 4,
          name: "Maiden Claiming",
          distance: "5 1/2f",
          raceClass: "MCL",
          purse: "$35,000",
          status: "NS",
          startTime: toteTime(4, 1),
          surface: "Dirt",
          runners: runners([
            { number: 1, horse: "First Timer", jockey: "L. Saez", trainer: "T. Pletcher", draw: 1, form: "—", win: 3.6 },
            { number: 2, horse: "Gate Break", jockey: "I. Ortiz Jr.", trainer: "C. Brown", draw: 2, form: "4-3", win: 5.0 },
            { number: 3, horse: "Claiming Path", jockey: "J. Castellano", trainer: "B. Lynch", draw: 3, form: "5-2", win: 6.8 },
            { number: 4, horse: "Paddock Noise", jockey: "T. Gaffalione", trainer: "S. Joseph Jr.", draw: 4, form: "6-1", win: 9.5 },
            { number: 5, horse: "Rail Trip", jockey: "E. Jaramillo", trainer: "J. Casse", draw: 5, form: "7-4", win: 13.0 },
            { number: 6, horse: "Longshot Lane", jockey: "P. Lopez", trainer: "M. Maker", draw: 6, form: "8-5", win: 22.0 },
          ]),
        },
        {
          raceNumber: 5,
          name: "Stakes Prep",
          distance: "1 1/16m",
          raceClass: "STK",
          purse: "$100,000",
          status: "NS",
          startTime: toteTime(5, 1),
          surface: "Turf",
          runners: runners([
            { number: 1, horse: "Feature Horse", jockey: "L. Saez", trainer: "T. Pletcher", draw: 1, form: "1-1-1", win: 2.4 },
            { number: 2, horse: "Turf Specialist", jockey: "I. Ortiz Jr.", trainer: "C. Brown", draw: 2, form: "1-2-1", win: 3.8 },
            { number: 3, horse: "Closer's Chance", jockey: "J. Rosario", trainer: "B. Lynch", draw: 3, form: "2-1-3", win: 6.0 },
            { number: 4, horse: "Pace Presser", jockey: "T. Gaffalione", trainer: "S. Joseph Jr.", draw: 4, form: "3-2-2", win: 9.0 },
            { number: 5, horse: "Value Play", jockey: "M. Franco", trainer: "J. Casse", draw: 5, form: "4-3-1", win: 15.0 },
          ]),
        },
      ],
    },
    {
      region: "dubai",
      courseName: "Meydan Racecourse",
      date: dayOffset(0),
      going: "Good",
      source: "seed",
      races: [
        {
          raceNumber: 1,
          name: "Dubai Creek Mile",
          distance: "1600m",
          raceClass: "Conditions",
          purse: "AED 150,000",
          status: "NS",
          startTime: toteTime(1, 2),
          surface: "Dirt",
          runners: runners([
            { number: 1, horse: "Desert Crown Jewel", jockey: "W. Buick", trainer: "C. Appleby", draw: 1, form: "1-1-2", win: 2.4 },
            { number: 2, horse: "Burj Express", jockey: "J. Doyle", trainer: "S. bin Suroor", draw: 2, form: "2-3-1", win: 4.5 },
            { number: 3, horse: "Palm Jumeirah", jockey: "C. Soumillon", trainer: "A. bin Huzaim", draw: 3, form: "3-2-4", win: 6.8 },
            { number: 4, horse: "Falcon of Al Qouz", jockey: "P. Dobbs", trainer: "D. Watson", draw: 4, form: "4-1-3", win: 9.0 },
            { number: 5, horse: "Night Souk", jockey: "R. Mullen", trainer: "M. Al Mheiri", draw: 5, form: "5-4-2", win: 14.0 },
            { number: 6, horse: "Sandstorm Protocol", jockey: "T. O'Shea", trainer: "B. Seemar", draw: 6, form: "2-5-1", win: 7.2 },
          ]),
        },
        {
          raceNumber: 2,
          name: "Al Maktoum Challenge Style",
          distance: "1900m",
          raceClass: "Listed",
          purse: "AED 250,000",
          status: "NS",
          startTime: toteTime(2, 2),
          surface: "Dirt",
          runners: runners([
            { number: 1, horse: "Godolphin Relay", jockey: "W. Buick", trainer: "C. Appleby", draw: 1, form: "1-2-1", win: 2.8 },
            { number: 2, horse: "Nad Al Sheba Star", jockey: "J. Crowley", trainer: "S. bin Suroor", draw: 2, form: "2-1-2", win: 3.9 },
            { number: 3, horse: "Creek Bridge", jockey: "O. Murphy", trainer: "F. Nass", draw: 3, form: "3-3-1", win: 8.0 },
            { number: 4, horse: "Sheikh Zayed Path", jockey: "A. de Vries", trainer: "A. Al Rayhi", draw: 4, form: "4-2-5", win: 12.0 },
            { number: 5, horse: "Turf of Arabia", jockey: "B. Pinheiro", trainer: "M. Costa", draw: 5, form: "5-4-3", win: 16.0 },
          ]),
        },
      ],
    },
    {
      region: "dubai",
      courseName: "Meydan Racecourse",
      date: dayOffset(2),
      going: "Good to Firm",
      source: "seed",
      races: [
        {
          raceNumber: 1,
          name: "Carnival Preview Handicap",
          distance: "1400m",
          raceClass: "Handicap",
          purse: "AED 120,000",
          status: "NS",
          startTime: toteTime(1, 3),
          surface: "Turf",
          runners: runners([
            { number: 1, horse: "Marina Blue", jockey: "J. Doyle", trainer: "C. Appleby", draw: 1, form: "1-3-1", win: 3.3 },
            { number: 2, horse: "Dunes Dividend", jockey: "W. Buick", trainer: "S. bin Suroor", draw: 2, form: "2-2-4", win: 4.1 },
            { number: 3, horse: "Emirates Form", jockey: "C. Soumillon", trainer: "D. Watson", draw: 3, form: "3-1-2", win: 5.8 },
            { number: 4, horse: "Gold Souk Girl", jockey: "P. Dobbs", trainer: "B. Seemar", draw: 4, form: "4-5-1", win: 10.0 },
          ]),
        },
      ],
    },
    {
      region: "france",
      courseName: "ParisLongchamp",
      date: dayOffset(0),
      going: "Souple",
      source: "seed",
      races: [
        {
          raceNumber: 1,
          name: "Prix de la Seine",
          distance: "2000m",
          raceClass: "Listed",
          purse: "€55,000",
          status: "NS",
          startTime: toteTime(1, 4),
          surface: "Turf",
          runners: runners([
            { number: 1, horse: "Chantilly Velvet", jockey: "M. Barzalona", trainer: "A. Fabre", draw: 1, form: "1-2-1", win: 2.7 },
            { number: 2, horse: "Bois de Boulogne", jockey: "C. Soumillon", trainer: "J-C. Rouget", draw: 2, form: "2-1-3", win: 4.4 },
            { number: 3, horse: "Seine Current", jockey: "S. Pasquier", trainer: "F. Head", draw: 3, form: "3-4-2", win: 7.5 },
            { number: 4, horse: "Arc Preview", jockey: "M. Guyon", trainer: "C. Ferland", draw: 4, form: "4-2-1", win: 9.0 },
            { number: 5, horse: "Auteuil Shadow", jockey: "G. Benoist", trainer: "P. Bary", draw: 5, form: "5-3-4", win: 15.0 },
            { number: 6, horse: "Normandy Line", jockey: "T. Bachelot", trainer: "H-A. Pantall", draw: 6, form: "2-5-3", win: 6.2 },
          ]),
        },
        {
          raceNumber: 2,
          name: "Prix du Bois",
          distance: "1400m",
          raceClass: "Group 3",
          purse: "€80,000",
          status: "NS",
          startTime: toteTime(2, 4),
          surface: "Turf",
          runners: runners([
            { number: 1, horse: "French Formbook", jockey: "C. Soumillon", trainer: "A. Fabre", draw: 1, form: "1-1-2", win: 2.5 },
            { number: 2, horse: "Deauville Breeze", jockey: "M. Barzalona", trainer: "F. Graffard", draw: 2, form: "2-3-1", win: 3.8 },
            { number: 3, horse: "Chantilly Cadence", jockey: "S. Pasquier", trainer: "J-C. Rouget", draw: 3, form: "3-2-4", win: 6.5 },
            { number: 4, horse: "Lyon Sprint", jockey: "M. Guyon", trainer: "Y. Barberot", draw: 4, form: "4-1-5", win: 11.0 },
            { number: 5, horse: "Marseille Pulse", jockey: "A. Lemaitre", trainer: "C. Ferland", draw: 5, form: "5-4-2", win: 18.0 },
          ]),
        },
      ],
    },
    {
      region: "france",
      courseName: "Chantilly",
      date: dayOffset(1),
      going: "Bon",
      source: "seed",
      races: [
        {
          raceNumber: 1,
          name: "Prix de Diane Trial Style",
          distance: "2100m",
          raceClass: "Conditions",
          purse: "€40,000",
          status: "NS",
          startTime: toteTime(1, 5),
          surface: "Turf",
          runners: runners([
            { number: 1, horse: "Filly of Oise", jockey: "M. Barzalona", trainer: "A. Fabre", draw: 1, form: "1-2-1", win: 2.9 },
            { number: 2, horse: "Rose de Chantilly", jockey: "C. Soumillon", trainer: "F. Head", draw: 2, form: "2-1-3", win: 4.2 },
            { number: 3, horse: "Castle Grounds", jockey: "S. Pasquier", trainer: "P. Bary", draw: 3, form: "3-4-2", win: 7.0 },
            { number: 4, horse: "Northern France", jockey: "M. Guyon", trainer: "C. Ferland", draw: 4, form: "4-3-1", win: 10.5 },
          ]),
        },
        {
          raceNumber: 2,
          name: "Prix du Jardin",
          distance: "1600m",
          raceClass: "Listed",
          purse: "€48,000",
          status: "NS",
          startTime: toteTime(2, 5),
          surface: "Turf",
          runners: runners([
            { number: 1, horse: "Garden Filly", jockey: "M. Barzalona", trainer: "A. Fabre", draw: 1, form: "1-1-2", win: 2.7 },
            { number: 2, horse: "Oise Current", jockey: "C. Soumillon", trainer: "F. Head", draw: 2, form: "2-2-1", win: 4.0 },
            { number: 3, horse: "Stable Star", jockey: "S. Pasquier", trainer: "P. Bary", draw: 3, form: "3-1-3", win: 6.5 },
            { number: 4, horse: "Trial Winner", jockey: "M. Guyon", trainer: "C. Ferland", draw: 4, form: "4-3-2", win: 9.5 },
            { number: 5, horse: "Soft Ground", jockey: "G. Benoist", trainer: "J-C. Rouget", draw: 5, form: "5-4-1", win: 14.0 },
          ]),
        },
        {
          raceNumber: 3,
          name: "Conditions Mile",
          distance: "1600m",
          raceClass: "Conditions",
          purse: "€35,000",
          status: "NS",
          startTime: toteTime(3, 5),
          surface: "Turf",
          runners: runners([
            { number: 1, horse: "Mile Specialist", jockey: "M. Barzalona", trainer: "A. Fabre", draw: 1, form: "1-2-2", win: 3.1 },
            { number: 2, horse: "French Classic", jockey: "C. Soumillon", trainer: "F. Head", draw: 2, form: "2-1-1", win: 4.5 },
            { number: 3, horse: "Longchamp Line", jockey: "S. Pasquier", trainer: "P. Bary", draw: 3, form: "3-3-2", win: 7.2 },
            { number: 4, horse: "Value Filly", jockey: "M. Guyon", trainer: "C. Ferland", draw: 4, form: "4-2-4", win: 11.0 },
          ]),
        },
        {
          raceNumber: 4,
          name: "Handicap 2400",
          distance: "2400m",
          raceClass: "Handicap",
          purse: "€42,000",
          status: "NS",
          startTime: toteTime(4, 5),
          surface: "Turf",
          runners: runners([
            { number: 1, horse: "Stayer's Pride", jockey: "M. Barzalona", trainer: "A. Fabre", draw: 1, form: "1-1-3", win: 2.9 },
            { number: 2, horse: "Distance King", jockey: "C. Soumillon", trainer: "F. Head", draw: 2, form: "2-2-2", win: 4.3 },
            { number: 3, horse: "Late Surge", jockey: "S. Pasquier", trainer: "P. Bary", draw: 3, form: "3-1-4", win: 6.8 },
            { number: 4, horse: "Rail Hugger", jockey: "M. Guyon", trainer: "C. Ferland", draw: 4, form: "4-4-1", win: 10.0 },
            { number: 5, horse: "Outsider", jockey: "T. Bachelot", trainer: "H-A. Pantall", draw: 5, form: "5-3-5", win: 18.0 },
          ]),
        },
      ],
    },
    {
      region: "singapore",
      courseName: "Singapore Turf Club (Kranji)",
      date: dayOffset(0),
      going: "Good",
      source: "seed",
      races: [
        {
          raceNumber: 1,
          name: "Class 4 Handicap",
          distance: "1200m",
          raceClass: "Class 4",
          purse: "S$50,000",
          status: "NS",
          startTime: toteTime(1, 6),
          surface: "Turf",
          runners: runners([
            { number: 1, horse: "Kranji Current", jockey: "V. Duric", trainer: "M. Freedman", draw: 1, form: "1-2-3", win: 3.2 },
            { number: 2, horse: "Marina Bay Bolt", jockey: "R. Woodworth", trainer: "S. Burridge", draw: 2, form: "2-1-4", win: 4.9 },
            { number: 3, horse: "Lion City Form", jockey: "L. Beuzelin", trainer: "T. Fitzsimmons", draw: 3, form: "3-3-1", win: 6.0 },
            { number: 4, horse: "Orchid Sprint", jockey: "K. A'Isisuhairi", trainer: "D. Meagher", draw: 4, form: "4-5-2", win: 9.5 },
            { number: 5, horse: "Sentosa Tide", jockey: "M. Lerner", trainer: "J. Ong", draw: 5, form: "5-2-4", win: 12.0 },
            { number: 6, horse: "Jurong Flash", jockey: "C. Wong", trainer: "R. Lim", draw: 6, form: "6-4-1", win: 18.0 },
          ]),
        },
        {
          raceNumber: 2,
          name: "Kranji Stakes A",
          distance: "1600m",
          raceClass: "Stakes A",
          purse: "S$100,000",
          status: "NS",
          startTime: toteTime(2, 6),
          surface: "Turf",
          runners: runners([
            { number: 1, horse: "Merlion Mandate", jockey: "V. Duric", trainer: "M. Freedman", draw: 1, form: "1-1-2", win: 2.6 },
            { number: 2, horse: "Straits Dividend", jockey: "R. Woodworth", trainer: "S. Gray", draw: 2, form: "2-3-1", win: 4.0 },
            { number: 3, horse: "Garden City", jockey: "L. Beuzelin", trainer: "T. Fitzsimmons", draw: 3, form: "3-2-4", win: 7.8 },
            { number: 4, horse: "East Coast Express", jockey: "K. Toh", trainer: "D. Kok", draw: 4, form: "4-1-5", win: 11.0 },
            { number: 5, horse: "Changi Charge", jockey: "M. Lerner", trainer: "J. Peters", draw: 5, form: "5-4-2", win: 16.0 },
          ]),
        },
      ],
    },
    {
      region: "singapore",
      courseName: "Singapore Turf Club (Kranji)",
      date: dayOffset(3),
      going: "Good to Yielding",
      source: "seed",
      races: [
        {
          raceNumber: 1,
          name: "Class 3 Mile",
          distance: "1600m",
          raceClass: "Class 3",
          purse: "S$70,000",
          status: "NS",
          startTime: toteTime(1, 7),
          surface: "Turf",
          runners: runners([
            { number: 1, horse: "Bukit Timah", jockey: "V. Duric", trainer: "M. Freedman", draw: 1, form: "1-4-1", win: 3.5 },
            { number: 2, horse: "Harbour Front", jockey: "R. Woodworth", trainer: "S. Burridge", draw: 2, form: "2-2-3", win: 4.7 },
            { number: 3, horse: "Raffles Pace", jockey: "L. Beuzelin", trainer: "T. Fitzsimmons", draw: 3, form: "3-1-2", win: 6.4 },
            { number: 4, horse: "Keppel Current", jockey: "C. Wong", trainer: "R. Lim", draw: 4, form: "4-5-4", win: 13.0 },
          ]),
        },
      ],
    },
    {
      region: "macau",
      courseName: "Macau Jockey Club (Taipa)",
      date: dayOffset(0),
      going: "Good",
      source: "seed",
      races: [
        {
          raceNumber: 1,
          name: "Class 2 Handicap",
          distance: "1350m",
          raceClass: "Class 2",
          purse: "MOP 320,000",
          status: "NS",
          startTime: toteTime(1, 8),
          surface: "Turf",
          runners: runners([
            { number: 1, horse: "Taipa Thunder", jockey: "W. L. Ho", trainer: "K. C. Wong", draw: 1, form: "1-2-1", win: 3.0 },
            { number: 2, horse: "Cotai Express", jockey: "L. Corrales", trainer: "Y. C. Fung", draw: 2, form: "2-1-3", win: 4.3 },
            { number: 3, horse: "Lotus Bridge", jockey: "K. H. Yu", trainer: "S. H. Cheong", draw: 3, form: "3-4-2", win: 6.8 },
            { number: 4, horse: "Peninsula Pride", jockey: "C. L. Cheung", trainer: "W. H. Tse", draw: 4, form: "4-2-5", win: 9.5 },
            { number: 5, horse: "Pearl River Star", jockey: "H. Lam", trainer: "K. M. Chin", draw: 5, form: "5-3-1", win: 12.0 },
            { number: 6, horse: "Sands Sprint", jockey: "M. W. Chiang", trainer: "C. F. Chan", draw: 6, form: "6-5-4", win: 18.0 },
          ]),
        },
        {
          raceNumber: 2,
          name: "Macau Derby Trail",
          distance: "1500m",
          raceClass: "Conditions",
          purse: "MOP 450,000",
          status: "NS",
          startTime: toteTime(2, 8),
          surface: "Turf",
          runners: runners([
            { number: 1, horse: "Golden Lotus", jockey: "L. Corrales", trainer: "K. C. Wong", draw: 1, form: "1-1-2", win: 2.5 },
            { number: 2, horse: "Taipa Crown", jockey: "W. L. Ho", trainer: "Y. C. Fung", draw: 2, form: "2-3-1", win: 3.7 },
            { number: 3, horse: "Coloane Force", jockey: "K. H. Yu", trainer: "S. H. Cheong", draw: 3, form: "3-2-4", win: 7.0 },
            { number: 4, horse: "Harbour View", jockey: "C. L. Cheung", trainer: "W. H. Tse", draw: 4, form: "4-1-3", win: 10.0 },
            { number: 5, horse: "Macau Mandate", jockey: "H. Lam", trainer: "K. M. Chin", draw: 5, form: "5-4-2", win: 14.0 },
          ]),
        },
      ],
    },
    {
      region: "macau",
      courseName: "Macau Jockey Club (Taipa)",
      date: dayOffset(2),
      going: "Yielding",
      source: "seed",
      races: [
        {
          raceNumber: 1,
          name: "Class 3 1200m",
          distance: "1200m",
          raceClass: "Class 3",
          purse: "MOP 250,000",
          status: "NS",
          startTime: toteTime(1, 9),
          surface: "Turf",
          runners: runners([
            { number: 1, horse: "Night Racing Star", jockey: "W. L. Ho", trainer: "K. C. Wong", draw: 1, form: "1-3-2", win: 3.4 },
            { number: 2, horse: "Taipa Nightline", jockey: "L. Corrales", trainer: "Y. C. Fung", draw: 2, form: "2-1-4", win: 4.8 },
            { number: 3, horse: "Jade Gate", jockey: "K. H. Yu", trainer: "S. H. Cheong", draw: 3, form: "3-2-1", win: 6.2 },
            { number: 4, horse: "Ferry Terminal", jockey: "C. L. Cheung", trainer: "W. H. Tse", draw: 4, form: "4-5-3", win: 11.0 },
          ]),
        },
      ],
    },
  ];

  return meetings;
}

/** Mild market drift so odds feel alive between syncs. */
export function driftOdds(winOdds: number, seed: number) {
  const wobble = Math.sin(seed) * 0.08 + (seed % 7) * 0.01 - 0.03;
  const next = Math.max(1.4, Number((winOdds * (1 + wobble)).toFixed(2)));
  return {
    winOdds: next,
    placeOdds: Math.max(1.15, Number((next * 0.38).toFixed(2))),
  };
}

export function markFinishedIfPast(meetings: ProviderMeeting[]): ProviderMeeting[] {
  const now = new Date();
  return meetings.map((m) => ({
    ...m,
    races: m.races.map((r) => {
      if (!r.startTime) return r;
      const finishAt = addHours(r.startTime, 0.25);
      if (now < r.startTime) return { ...r, status: "NS" };
      if (now < finishAt) return { ...r, status: "live" };
      const sorted = [...r.runners].sort((a, b) => a.winOdds - b.winOdds);
      return {
        ...r,
        status: "FT",
        runners: r.runners.map((runner) => {
          const pos = sorted.findIndex((s) => s.number === runner.number) + 1;
          return { ...runner, finishPos: pos };
        }),
      };
    }),
  }));
}

export const LIVE_REGIONS: RegionCode[] = ["usa", "dubai", "france", "singapore"];

