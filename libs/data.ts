import type { Ad, Totals } from "./types";

/** Everything here is made up. A fixed seed gives the same numbers every time. */
function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Spec = [
  name: string,
  dailySpend: number,
  roas: number,
  startedDaysAgo: number,
  stoppedDaysAgo: number,
];

const SPECS: Spec[] = [
  ["BR011_CS-Maya_ED-Jon_PA_H1", 420, 2.6, 29, 0],
  ["BR011_CS-Maya_ED-Jon_PA_H2", 180, 1.4, 29, 8],
  ["BR012_CS-Maya_ED-Ivy_SA_H1", 310, 2.2, 26, 0],
  ["BR012_CS-Maya_ED-Ivy_SA_H2", 90, 3.1, 24, 0],
  ["BR013_CS-Lena_ED-Omar_UA_H1", 510, 1.5, 29, 0],
  ["BR013_CS-Lena_ED-Omar_UA_H2", 140, 0.9, 27, 12],
  ["BR014_CS-Maya_ED-Jon_PA_H3", 560, 2.9, 18, 0],
  ["BR014_CS-Maya_ED-Omar_PA_H4", 120, 1.7, 18, 0],
  ["BR015_CS-Sam_ED-Ivy_PR_H1", 260, 2.4, 29, 0],
  ["BR015_CS-Sam_ED-Ivy_PR_H2", 340, 1.8, 22, 0],
  ["BR016_CS-Priya_ED-Theo_MA_H1", 200, 3.4, 29, 0],
  ["BR016_CS-Priya_ED-Theo_MA_H2", 75, 2.1, 20, 0],
  ["BR017_CS-Lena_ED-Jon_SA_H1", 390, 2.3, 16, 0],
  ["BR017_CS-Lena_ED-Jon_SA_H2", 220, 1.2, 16, 3],
  ["BR018_CS-Sam_ED-Theo_PA_H1", 480, 1.6, 14, 0],
  ["BR018_CS-Sam_ED-Theo_PA_H2", 130, 2.7, 14, 0],
  ["BR019_CS-Priya_ED-Omar_UA_H1", 290, 2.0, 11, 0],
  ["BR019_CS-Priya_ED-Omar_UA_H2", 95, 1.1, 11, 0],
  ["BR020_CS-Maya_ED-Theo_SA_H1", 330, 1.9, 9, 0],
  ["BR021_CS-Lena_ED-Ivy_PR_H1", 450, 2.8, 8, 0],
  ["BR022_CS-Sam_ED-Jon_MA_H1", 160, 2.5, 6, 0],
  ["BR023_CS-Priya_ED-Ivy_PA_H1", 370, 3.0, 5, 0],
  ["BR024_CS-Lena_ED-Theo_SA_H1", 240, 1.3, 3, 0],
  ["BR024_CS-Maya_ED-Jon_SA_H2", 410, 2.1, 2, 0],

  // Names that do not follow the convention, on purpose.
  ["BR014_CS-Maya_ED-Jon_PA_H3 - Copy", 380, 2.7, 10, 0],
  ["BR017_CS-Lena_SA_H3", 210, 1.9, 13, 0],
  ["BR019-CS-Priya-ED-Omar-UA-H3", 150, 1.4, 9, 0],
  ["new video test final v2", 190, 0.8, 21, 0],
  ["BR021_CS-Lena_ED-Ivy_XX_H2", 85, 2.2, 7, 0],
  ["br022_cs-sam_ed-jon_ma_h2", 70, 1.6, 6, 0],
  ["BR015_CS-Sam_ED-Ivy_PR_hook3", 110, 2.0, 28, 14],
];

const DAYS = 30;

function makeDays(spec: Spec, random: () => number): Totals[] {
  const [, dailySpend, roas, startedDaysAgo, stoppedDaysAgo] = spec;
  return Array.from({ length: DAYS }, (_, ago) => {
    if (ago > startedDaysAgo || ago < stoppedDaysAgo) {
      return { spend: 0, revenue: 0, purchases: 0 };
    }
    const spend = Math.round(dailySpend * (0.7 + random() * 0.6));
    const revenue = Math.round(spend * roas * (0.7 + random() * 0.6));
    const purchases = Math.round(revenue / (42 + random() * 20));
    return { spend, revenue, purchases };
  });
}

export const ADS: Ad[] = SPECS.map((spec, index) => ({
  id: `ad-${index + 1}`,
  name: spec[0],
  days: makeDays(spec, seeded(1000 + index)),
}));
