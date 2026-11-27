import type { Locale } from "@/i18n/config";
import type { RegionCode } from "@/lib/regions";
import { imageForRegion, type RacingImage } from "@/lib/racing-images";

export type DeskKind = "preview" | "recap";

type LocString = Partial<Record<Locale, string>> & { en: string };
type LocList = Partial<Record<Locale, string[]>> & { en: string[] };

export type DeskPiece = {
  slug: string;
  region: RegionCode;
  kind: DeskKind;
  /** ISO date anchor for calendar linking */
  date: string;
  course: string;
  title: LocString;
  excerpt: LocString;
  bullets: LocList;
  body: LocList;
};

function pick<T>(map: Partial<Record<Locale, T>> & { en: T }, locale: Locale): T {
  const hit = map[locale] as T | undefined;
  if (hit != null) return hit;
  // Chinese locales may share Simplified copy; never force Chinese onto other languages.
  if (locale === "zh-TW" || locale === "zh-CN") {
    return (map["zh-CN"] as T | undefined) ?? (map["zh-TW"] as T | undefined) ?? map.en;
  }
  return map.en;
}

export function deskText(map: LocString, locale: Locale) {
  return pick(map, locale);
}

export function deskList(map: LocList, locale: Locale) {
  return pick(map, locale);
}

/** Rolling dates relative to "today" so the desk always feels current */
function dayOffset(offset: number) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
}

export const DESK: DeskPiece[] = [
  {
    slug: "usa-preview-dirt-bias",
    region: "usa",
    kind: "preview",
    date: dayOffset(0),
    course: "Gulfstream Park",
    title: {
      en: "USA race-day brief: Gulfstream speed map",
      "zh-CN": "美国赛日导读：湾流公园速度图",
      "zh-TW": "美國賽日導讀：灣流公園速度圖",
      ja: "米国レースデー：ガルフストリーム速度図",
      ms: "Ringkasan USA: peta kelajuan Gulfstream",
    },
    excerpt: {
      en: "Three angles before the night card — rail bias, early pace, and a graded prep to watch.",
      "zh-CN": "夜赛前三个看点——内栏偏向、早段步速，以及一场值得盯的分级热身。",
      "zh-TW": "夜賽前三個看點——內欄偏向、早段步速，以及一場值得盯的分級熱身。",
      ja: "夜カード前の3視点——レールバイアス、先行ペース、注目の重賞前哨戦。",
      ms: "Tiga sudut sebelum kad malam — bias rel, pace awal, dan persediaan graded untuk ditonton.",
    },
    bullets: {
      en: [
        "Inside draws have been finishing into the stretch on dirt.",
        "Race 7 graded prep: look for a stalker if fractions heat up.",
        "Turf finale: soft early pace could crown a rail saver.",
      ],
      "zh-CN": [
        "泥地内档在直道更容易保持位置。",
        "第7场分级热身：若步速偏快，留意中后位置跟进马。",
        "草地收官：慢步速下，贴栏省力者更占优。",
      ],
    },
    body: {
      en: [
        "Gulfstream’s dirt has been rewarding horses that secure a clean pocket into the turn. On Global Race Hub’s USA board, mark runners drawn 1–4 in one-turn miles.",
        "The graded prep is the card’s form key: a strong finish here often feeds the next Florida stakes.",
        "If you only watch one turf race, make it the finale — pace meltdown scenarios have been common this meet.",
      ],
      "zh-CN": [
        "湾流泥地近来更照顾转弯前占据有利口袋的马。Global Race Hub 美国盘请留意一弯英里赛的1–4档。",
        "分级热身是全卡评分关键键：这里跑得有力，往往衔接下一步佛州锦标。",
        "草地若只看一场，选收官——本季慢步速后爆发的局面并不少见。",
      ],
    },
  },
  {
    slug: "usa-recap-churchill-split",
    region: "usa",
    kind: "recap",
    date: dayOffset(-1),
    course: "Churchill Downs",
    title: {
      en: "USA recap: Churchill fractions told the story",
      "zh-CN": "美国赛后复盘：丘吉尔分时说明一切",
      "zh-TW": "美國賽後復盤：丘吉爾分時說明一切",
      ja: "米国レース後：チャーチルのラップが物語る",
      ms: "Ulasan USA: pecahan Churchill menceritakan segalanya",
    },
    excerpt: {
      en: "Fast early splits collapsed the chalk; closers dominated the late exactas.",
      "zh-CN": "前速过快拖垮热门，后上马包办后段连赢。",
      "zh-TW": "前速過快拖垮熱門，後上馬包辦後段連贏。",
      ja: "速い先行ラップが本命を崩し、差し馬が的中を支配。",
      ms: "Pace awal terlalu pantas runtuhkan favourit; kuda belakang dominasi exacta akhir.",
    },
    bullets: {
      en: [
        "Opening half in the feature was a length too hot.",
        "Rail closers were 3-for-5 in routes after Race 4.",
        "Next: watch the same barn’s allowance follow-up Saturday.",
      ],
      "zh-CN": [
        "重头戏前半程偏快约一个马身。",
        "第4场后，长途贴栏后上马 5 战 3 胜。",
        "下仗：留意同厩让赛周六的跟进。",
      ],
    },
    body: {
      en: [
        "The feature’s opening splits forced the favourite wide and empty. Global Race Hub tickets that sided with midfield stalkers cashed.",
        "From Race 4 onward, Churchill’s rail became a closer’s friend — file that bias for the weekend card.",
      ],
      "zh-CN": [
        "重头戏前速迫使热门外甩失速。站在中后跟进一边的 Global Race Hub 注单更易兑现。",
        "第4场起内栏开始照顾后上——把这个偏向记进周末赛卡。",
      ],
    },
  },
  {
    slug: "dubai-preview-meydan-lights",
    region: "dubai",
    kind: "preview",
    date: dayOffset(1),
    course: "Meydan",
    title: {
      en: "Dubai race-day brief: Meydan under lights",
      "zh-CN": "迪拜赛日导读：梅丹灯火",
      "zh-TW": "杜拜賽日導讀：梅丹燈火",
      ja: "ドバイレースデー：メイダンの照明下",
      ms: "Ringkasan Dubai: Meydan di bawah lampu",
    },
    excerpt: {
      en: "Carnival night checklist — dirt kickback, turf rail, and Godolphin signals.",
      "zh-CN": "嘉年华夜赛清单——泥地扬沙、草地内栏，以及高多芬信号。",
      "zh-TW": "嘉年華夜賽清單——泥地揚沙、草地內欄，以及高多芬訊號。",
      ja: "カーニバル夜のチェック——ダートのキックバック、芝レール、ゴドルフィンの合図。",
      ms: "Senarai malam Carnival — tendangan pasir, rel turf, dan isyarat Godolphin.",
    },
    bullets: {
      en: [
        "Dirt: wide trips have been costly when kickback is heavy.",
        "Turf mile: look for cover until the top of the straight.",
        "Appleby / Buick bookings still the clearest stable signal.",
      ],
      "zh-CN": [
        "泥地：扬沙重时外档消耗大。",
        "草地英里：尽量有掩护跑到直道口。",
        "艾普比 / 比克配搭仍是最清晰的马房信号。",
      ],
    },
    body: {
      en: [
        "Meydan dirt at night rewards horses that avoid the worst of the kickback. Inside-to-mid draws with experienced dirt riders rate higher on Global Race Hub.",
        "On turf, patience still wins — the long straight punishes early moves.",
      ],
      "zh-CN": [
        "梅丹夜赛泥地更照顾避开最重扬沙的马。有泥地经验骑师的中内档在 Global Race Hub 评分更高。",
        "草地上耐心仍是王道——长直道会惩罚过早发力。",
      ],
    },
  },
  {
    slug: "dubai-recap-carnival-upset",
    region: "dubai",
    kind: "recap",
    date: dayOffset(-2),
    course: "Meydan",
    title: {
      en: "Dubai recap: cold favourite, hot closer",
      "zh-CN": "迪拜赛后复盘：热门失温，后上爆冷",
      "zh-TW": "杜拜賽後復盤：熱門失溫，後上爆冷",
      ja: "ドバイレース後：本命失速、差しの波乱",
      ms: "Ulasan Dubai: favourit sejuk, penutup panas",
    },
    excerpt: {
      en: "The night’s headline Group race went to a patient closer off a contested pace.",
      "zh-CN": "夜赛重头分组赛由一匹耐心后上马在争夺步速后取胜。",
      "zh-TW": "夜賽重頭分組賽由一匹耐心後上馬在爭奪步速後取勝。",
      ja: "メイン重賞は競ったペースの後、我慢した差し馬が勝利。",
      ms: "Lumba Group utama malam itu dimenangi kuda belakang yang sabar selepas pace dipertandingkan.",
    },
    bullets: {
      en: [
        "Favourite pressed too soon at the 600m pole.",
        "Place market held up better than win for the second favourite.",
        "Next Carnival card: same pace shape likely if the rail stays true.",
      ],
      "zh-CN": [
        "热门在600米杆过早发力。",
        "第二热门的位置盘比独赢更站得住。",
        "下一场嘉年华：若内栏稳定，步速结构或相似。",
      ],
    },
    body: {
      en: [
        "A contested lead set up the closer exactly as the sectional map suggested. Global Race Hub’s pace notes for Meydan remain the first filter.",
        "Keep the second favourite in mind for upcoming Group assignments — the run was better than the beaten margin.",
      ],
      "zh-CN": [
        "争夺领先恰好成全后上，与分时图一致。Global Race Hub 的梅丹步速笔记仍是第一滤镜。",
        "第二热门的后续分组赛仍值得跟——内容好过负的马位。",
      ],
    },
  },
  {
    slug: "france-preview-longchamp",
    region: "france",
    kind: "preview",
    date: dayOffset(0),
    course: "ParisLongchamp",
    title: {
      en: "France race-day brief: Longchamp soft-ground map",
      "zh-CN": "法国赛日导读：隆尚软地地图",
      "zh-TW": "法國賽日導讀：隆尚軟地地圖",
      ja: "フランスレースデー：ロンシャン軟芝マップ",
      ms: "Ringkasan Perancis: peta tanah lembut Longchamp",
    },
    excerpt: {
      en: "Going soft — stamina, cover, and which French yards thrive when the turf rides deep.",
      "zh-CN": "场地偏软——耐力、掩护，以及哪些法国马房更吃深草。",
      "zh-TW": "場地偏軟——耐力、掩護，以及哪些法國馬房更吃深草。",
      ja: "馬場軟め——スタミナ、カバー、深い芝で強い厩舎。",
      ms: "Track lembut — stamina, perlindungan, dan stable Perancis yang kuat di turf dalam.",
    },
    bullets: {
      en: [
        "Proven soft-ground form outranks raw speed figures today.",
        "Fabre / Barzalona remain the clearest Group signal.",
        "Wide trips into the false straight are expensive on soft.",
      ],
      "zh-CN": [
        "今日已证实的软地表现优先于单纯速度数字。",
        "法布尔 / 巴萨洛纳仍是最清晰的分组赛信号。",
        "软地上进入假直道的大外档消耗极大。",
      ],
    },
    body: {
      en: [
        "When Longchamp rides soft, European stamina genes matter more than dirt-style speed. Global Race Hub France readers should filter for prior soft wins.",
        "Save ground to the false straight; the final rise punishes wide, early moves.",
      ],
      "zh-CN": [
        "隆尚偏软时，欧洲耐力血统比泥地式速度更重要。Global Race Hub 法国读者请先筛软地胜绩。",
        "假直道前尽量省步；终点前爬升会惩罚外甩早攻。",
      ],
    },
  },
  {
    slug: "france-recap-chantilly-trial",
    region: "france",
    kind: "recap",
    date: dayOffset(-3),
    course: "Chantilly",
    title: {
      en: "France recap: Chantilly trial reshuffled the classic picture",
      "zh-CN": "法国赛后复盘：尚蒂伊预赛重排经典赛图景",
      "zh-TW": "法國賽後復盤：尚蒂伊預賽重排經典賽圖景",
      ja: "フランスレース後：シャンティイ前哨戦がクラシック再編",
      ms: "Ulasan Perancis: percubaan Chantilly menyusun semula klasik",
    },
    excerpt: {
      en: "A patient ride turned a 6/1 shot into the new Guineas conversation piece.",
      "zh-CN": "一记耐心骑术把 6 倍马送进新的一哩经典赛讨论。",
      "zh-TW": "一記耐心騎術把 6 倍馬送進新的一哩經典賽討論。",
      ja: "我慢した騎乗が6倍馬をギニー戦線の新星に。",
      ms: "Tunggangan sabar menjadikan kuda 6/1 bahan perbualan Guineas baharu.",
    },
    bullets: {
      en: [
        "Sectionals: strongest final 400m of the meeting.",
        "Beaten favourite can rebound with a stronger pace.",
        "Next map: ParisLongchamp classic prep in two weeks.",
      ],
      "zh-CN": [
        "分时：全会最强的最后400米。",
        "落败热门若遇更快步速仍可翻身。",
        "下一图：两周后隆尚经典赛热身。",
      ],
    },
    body: {
      en: [
        "The winner’s closing sectionals put them firmly on the classic shortlist. Global Race Hub will track the same connections into Longchamp.",
        "The favourite’s trip was awkward — don’t abandon ship after one messy run.",
      ],
      "zh-CN": [
        "胜方的末段分时已把它写进经典赛短名单。Global Race Hub 会跟同一班人马进隆尚。",
        "热门行程别扭——一次混乱不代表要弃号。",
      ],
    },
  },
  {
    slug: "singapore-preview-kranji",
    region: "singapore",
    kind: "preview",
    date: dayOffset(2),
    course: "Kranji",
    title: {
      en: "Singapore race-day brief: Kranji humidity & pace",
      "zh-CN": "新加坡赛日导读：克兰芝湿度与步速",
      "zh-TW": "新加坡賽日導讀：克蘭芝濕度與步速",
      ja: "シンガポールレースデー：クランジの湿度とペース",
      ms: "Ringkasan Singapura: kelembapan & pace Kranji",
    },
    excerpt: {
      en: "Evening turf under humidity — late kickers vs gate speeders on a Class-to-Stakes ladder.",
      "zh-CN": "湿热夜赛草地——分级到锦标阶梯上，末段爆发对起步速度。",
      "zh-TW": "濕熱夜賽草地——分級到錦標階梯上，末段爆發對起步速度。",
      ja: "湿度の高い夜芝——クラスからステークスへ、差しと逃げの対比。",
      ms: "Turf malam berkelembapan — tendangan akhir lawan kelajuan pintu di tangga Class ke Stakes.",
    },
    bullets: {
      en: [
        "Wide draws need luck if the rail is true early.",
        "Fitzsimmons feature runners are the card’s quality marker.",
        "Class 3 mile: expect a stop-start tempo.",
      ],
      "zh-CN": [
        "若早段内栏有利，外档需要运气。",
        "菲茨西蒙斯的重头马是全卡质量标尺。",
        "三级一哩：预计步速停停走走。",
      ],
    },
    body: {
      en: [
        "Kranji evenings punish horses that over-race in the humidity. Global Race Hub Singapore angles favour settled midfield trips in miles.",
        "When Fitzsimmons and a top rider combine on a Stakes night, treat it as a quality signal.",
      ],
      "zh-CN": [
        "克兰芝夜赛惩罚在湿热中过度用力的马。Global Race Hub 新加坡更看好一哩赛里能安定居中的行程。",
        "菲茨西蒙斯搭配顶尖骑师出现在锦标夜，可视作质量信号。",
      ],
    },
  },
  {
    slug: "singapore-recap-stakes-a",
    region: "singapore",
    kind: "recap",
    date: dayOffset(-1),
    course: "Kranji",
    title: {
      en: "Singapore recap: Stakes A went to the rail saver",
      "zh-CN": "新加坡赛后复盘：A 级锦标归贴栏省力者",
      "zh-TW": "新加坡賽後復盤：A 級錦標歸貼欄省力者",
      ja: "シンガポールレース後：ステークスAはレール節約馬",
      ms: "Ulasan Singapura: Stakes A kepada penjimatan rel",
    },
    excerpt: {
      en: "A perfect pocket beat a wide favourite; exacta paid for patience.",
      "zh-CN": "完美口袋击败外档热门；连赢奖励耐心。",
      "zh-TW": "完美口袋擊敗外檔熱門；連贏獎勵耐心。",
      ja: "完璧なポケットが外々の本命を撃破。馬連は我慢に報いた。",
      ms: "Poket sempurna kalahkan favourit luar; exacta bayar kesabaran.",
    },
    bullets: {
      en: [
        "Favourite lost 2–3 lengths turning for home.",
        "Winning barn targets the same slot next month.",
        "Supporting Class 4: speed held better than the feature.",
      ],
      "zh-CN": [
        "热门转直道时吃亏约2–3个马身。",
        "胜方马房下月或再瞄准同一级别。",
        "配套四级赛：前速比重头戏更站得住。",
      ],
    },
    body: {
      en: [
        "The favourite’s wide trip was the whole story. Global Race Hub tickets that backed the rail saver were rewarded.",
        "Keep the winner’s connections marked — they often reload in the same grade quickly.",
      ],
      "zh-CN": [
        "热门外甩就是全部故事。支持贴栏省力的 Global Race Hub 注单得到回报。",
        "记下胜方班底——他们常很快在同级再战。",
      ],
    },
  },
  {
    slug: "macau-preview-taipa-night",
    region: "macau",
    kind: "preview",
    date: dayOffset(0),
    course: "Taipa",
    title: {
      en: "Macau race-day brief: Taipa night geometry",
      "zh-CN": "澳门赛日导读：氹仔夜赛几何",
      "zh-TW": "澳門賽日導讀：氹仔夜賽幾何",
      ja: "マカオレースデー：タイパ夜のコース形状",
      ms: "Ringkasan Makau: geometri malam Taipa",
    },
    excerpt: {
      en: "Short straights, early position, and which Class races set up for closers.",
      "zh-CN": "短直道、早段位置，以及哪些分级赛更适合后上。",
      "zh-TW": "短直道、早段位置，以及哪些分級賽更適合後上。",
      ja: "短い直線、先行位置、差しが決まるクラス戦。",
      ms: "Lurus pendek, posisi awal, dan lumba Class mana yang sesuai untuk penutup.",
    },
    bullets: {
      en: [
        "Early speed still matters into the short stretch.",
        "Class 2 feature: watch draw 1–5 first.",
        "If pace is contested, late runners become overlays.",
      ],
      "zh-CN": [
        "进入短直道前，早段速度仍关键。",
        "二级重头：先看1–5档。",
        "若步速争夺激烈，后上马易成高赔价值。",
      ],
    },
    body: {
      en: [
        "Taipa’s geometry rewards horses that are not hopelessly wide turning in. Global Race Hub Macau pace maps start with gate speed.",
        "When two speed horses collide in Class 2, the closer’s win price often balloons.",
      ],
      "zh-CN": [
        "氹仔赛道几何照顾转弯不至于大外的马。Global Race Hub 澳门步速图从起步速度开始。",
        "二级赛若两匹前速对撼，后上独赢赔率常被抬高。",
      ],
    },
  },
  {
    slug: "macau-recap-class2",
    region: "macau",
    kind: "recap",
    date: dayOffset(-2),
    course: "Taipa",
    title: {
      en: "Macau recap: Class 2 speed duel paid the stalker",
      "zh-CN": "澳门赛后复盘：二级赛速度对决成就跟前马",
      "zh-TW": "澳門賽後復盤：二級賽速度對決成就跟前馬",
      ja: "マカオレース後：クラス2の逃げ争いが差しを生む",
      ms: "Ulasan Makau: duel kelajuan Class 2 bayar stalker",
    },
    excerpt: {
      en: "Two leaders cooked each other; the pocket horse stole the night.",
      "zh-CN": "两匹领放互耗；口袋马偷得一夜。",
      "zh-TW": "兩匹領放互耗；口袋馬偷得一夜。",
      ja: "二頭の逃げが消耗し、ポケット馬が夜を盗んだ。",
      ms: "Dua leader saling melemahkan; kuda poket curi malam itu.",
    },
    bullets: {
      en: [
        "First 400m too quick for both leaders.",
        "Winning trainer reloads in conditions company next week.",
        "Place market on the runner-up still looks fair next out.",
      ],
      "zh-CN": [
        "前400米对两匹领放都偏快。",
        "胜方练马师下周或再战条件赛。",
        "亚军下仗的位置盘仍算合理。",
      ],
    },
    body: {
      en: [
        "The sectional story was simple: contested speed, pocket theft. Global Race Hub Macau will flag similar shapes on the next Class 2 card.",
        "The runner-up’s effort was honest — keep for place angles next week.",
      ],
      "zh-CN": [
        "分时故事很简单：争夺速度，口袋偷袭。Global Race Hub 澳门会在下一场二级赛标出类似结构。",
        "亚军内容诚实——下周位置盘仍可跟。",
      ],
    },
  },
];

export function getDeskPiece(slug: string) {
  return DESK.find((p) => p.slug === slug) ?? null;
}

export function deskByFilter(opts?: { region?: RegionCode; kind?: DeskKind }) {
  return DESK.filter((p) => {
    if (opts?.region && p.region !== opts.region) return false;
    if (opts?.kind && p.kind !== opts.kind) return false;
    return true;
  }).sort((a, b) => b.date.localeCompare(a.date) || a.region.localeCompare(b.region));
}

export function deskImage(region: RegionCode): RacingImage {
  return imageForRegion(region);
}

export function latestDesk(limit = 6, homeRegion?: RegionCode | null) {
  const sorted = [...DESK].sort((a, b) => b.date.localeCompare(a.date));
  if (!homeRegion) return sorted.slice(0, limit);
  const home = sorted.filter((p) => p.region === homeRegion);
  const other = sorted.filter((p) => p.region !== homeRegion);
  return [...home, ...other].slice(0, limit);
}
