import { parseAdName } from "./parser";
import type {
  Ad,
  LeaderRow,
  ParsedName,
  Period,
  Report,
  SortKey,
  Summary,
  Totals,
  UnmatchedRow,
  View,
  WinnerRule,
} from "./types";

export const PERIOD_DAYS: Record<Period, number> = { today: 1, "7d": 7, "30d": 30 };

const zero = (): Totals => ({ spend: 0, revenue: 0, purchases: 0 });

function add(into: Totals, value: Totals): void {
  into.spend += value.spend;
  into.revenue += value.revenue;
  into.purchases += value.purchases;
}

export function totalsForPeriod(ad: Ad, period: Period): Totals {
  const sum = zero();
  for (const day of ad.days.slice(0, PERIOD_DAYS[period])) add(sum, day);
  return sum;
}

export function isWinner(totals: Totals, rule: WinnerRule): boolean {
  if (totals.spend <= 0 || totals.spend < rule.spendFloor) return false;
  return totals.revenue / totals.spend >= rule.roasTarget;
}

function groupOf(name: ParsedName, view: View): string {
  if (view === "strategists") return name.strategist;
  if (view === "editors") return name.editor;
  return `${name.strategist} + ${name.editor}`;
}

type Bucket = Totals & { ads: number; winners: number };

const bucket = (): Bucket => ({ ...zero(), ads: 0, winners: 0 });

function count(into: Bucket, totals: Totals, rule: WinnerRule): void {
  add(into, totals);
  // Hit rate only counts ads that actually spent in the period.
  if (totals.spend > 0) into.ads += 1;
  if (isWinner(totals, rule)) into.winners += 1;
}

function finish(value: Bucket): Summary {
  return {
    ...value,
    roas: value.spend > 0 ? value.revenue / value.spend : null,
    cpa: value.purchases > 0 ? value.spend / value.purchases : null,
    hitRate: value.ads > 0 ? value.winners / value.ads : null,
  };
}

/** Best first. A lower CPA is better, and missing values always go last. */
export function sortRows(rows: LeaderRow[], key: SortKey): LeaderRow[] {
  const direction = key === "cpa" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const x = a[key];
    const y = b[key];
    if (x !== y) {
      if (x === null) return 1;
      if (y === null) return -1;
      return (x - y) * direction;
    }
    return b.spend - a.spend || a.label.localeCompare(b.label);
  });
}

export function buildReport(
  ads: Ad[],
  period: Period,
  view: View,
  rule: WinnerRule,
  sortKey: SortKey = "spend",
): Report {
  const groups = new Map<string, Bucket>();
  const matched = bucket();
  const unmatchedTotals = zero();
  const all = zero();
  const unmatched: UnmatchedRow[] = [];

  for (const ad of ads) {
    const totals = totalsForPeriod(ad, period);
    const parsed = parseAdName(ad.name);
    add(all, totals);

    if (!parsed.ok) {
      // Listed even with no spend, so a bad name is never hidden.
      add(unmatchedTotals, totals);
      unmatched.push({ id: ad.id, name: ad.name, reason: parsed.reason, ...totals });
      continue;
    }

    if (totals.spend === 0 && totals.revenue === 0 && totals.purchases === 0) continue;

    const label = groupOf(parsed.value, view);
    const group = groups.get(label) ?? bucket();
    groups.set(label, group);
    count(group, totals, rule);
    count(matched, totals, rule);
  }

  const rows: LeaderRow[] = [...groups].map(([label, value]) => ({
    key: label,
    label,
    ...finish(value),
  }));

  return {
    rows: sortRows(rows, sortKey),
    unmatched: unmatched.sort((a, b) => b.spend - a.spend || a.name.localeCompare(b.name)),
    matched: finish(matched),
    unmatchedTotals,
    all,
  };
}
