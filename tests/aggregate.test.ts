import { describe, expect, it } from "vitest";
import { buildReport, isWinner } from "../libs/aggregate";
import { ADS } from "../libs/data";
import { readThreshold, share } from "../libs/format";
import type { Ad, Period, Totals, View, WinnerRule } from "../libs/types";

const day = (spend: number, revenue: number, purchases: number): Totals => ({
  spend,
  revenue,
  purchases,
});

const ad = (id: string, name: string, ...days: Totals[]): Ad => ({ id, name, days });

const rule: WinnerRule = { spendFloor: 100, roasTarget: 2 };

const sample: Ad[] = [
  ad("1", "BR001_CS-Maya_ED-Jon_PA_H1", day(100, 300, 3), day(100, 100, 1)),
  ad("2", "BR001_CS-Maya_ED-Ivy_PA_H2", day(300, 300, 2)),
  ad("3", "BR002_CS-Sam_ED-Jon_SA_H1", day(0, 0, 0), day(500, 1500, 10)),
  ad("4", "broken name", day(40, 80, 1)),
];

describe("buildReport", () => {
  it("computes ROAS and CPA from sums, not from averaged ratios", () => {
    const maya = buildReport(sample, "today", "strategists", rule).rows[0];
    expect(maya).toMatchObject({ label: "Maya", spend: 400, revenue: 600, purchases: 5 });
    expect(maya.roas).toBe(1.5);
    expect(maya.cpa).toBe(80);
    expect(maya).toMatchObject({ ads: 2, winners: 1, hitRate: 0.5 });
  });

  it("applies the period before the winner rule", () => {
    // Ad 1 is 3.0x today but exactly 2.0x over seven days.
    const week = buildReport(sample, "7d", "editors", rule).rows;
    expect(week.find((row) => row.label === "Jon")).toMatchObject({
      spend: 700,
      ads: 2,
      winners: 2,
    });
    const strict = buildReport(sample, "7d", "editors", { ...rule, roasTarget: 2.01 });
    expect(strict.rows.find((row) => row.label === "Jon")?.winners).toBe(1);
  });

  it("leaves ads without spend out of the hit rate", () => {
    const today = buildReport(sample, "today", "strategists", rule);
    expect(today.rows.map((row) => row.label)).toEqual(["Maya"]);
    expect(today.matched.ads).toBe(2);
  });

  it("groups by strategist and editor pair", () => {
    const labels = buildReport(sample, "7d", "pairs", rule).rows.map((row) => row.label);
    expect(labels).toEqual(["Sam + Jon", "Maya + Ivy", "Maya + Jon"]);
  });

  it("keeps unmatched ads with their spend", () => {
    const report = buildReport(sample, "today", "strategists", rule);
    expect(report.unmatched).toHaveLength(1);
    expect(report.unmatched[0]).toMatchObject({ name: "broken name", spend: 40 });
    expect(report.all.spend).toBe(440);
  });

  it("sorts CPA with the cheapest first", () => {
    const rows = buildReport(sample, "7d", "strategists", rule, "cpa").rows;
    expect(rows.map((row) => row.label)).toEqual(["Sam", "Maya"]);
  });

  const periods: Period[] = ["today", "7d", "30d"];
  const views: View[] = ["strategists", "editors", "pairs"];

  it.each(periods.flatMap((period) => views.map((view) => [period, view] as const)))(
    "loses no money in the demo data (%s, %s)",
    (period, view) => {
      const report = buildReport(ADS, period, view, rule);
      for (const field of ["spend", "revenue", "purchases"] as const) {
        const ranked = report.rows.reduce((sum, row) => sum + row[field], 0);
        const unmatched = report.unmatched.reduce((sum, row) => sum + row[field], 0);
        expect(ranked + unmatched).toBe(report.all[field]);
        expect(ranked).toBe(report.matched[field]);
      }
    },
  );
});

describe("winner rule", () => {
  it("includes both thresholds", () => {
    expect(isWinner(day(100, 200, 1), rule)).toBe(true);
    expect(isWinner(day(99, 500, 1), rule)).toBe(false);
    expect(isWinner(day(100, 199, 1), rule)).toBe(false);
  });

  it("never counts an ad that spent nothing", () => {
    expect(isWinner(day(0, 0, 0), { spendFloor: 0, roasTarget: 0 })).toBe(false);
  });
});

describe("helpers", () => {
  it("reads empty or invalid thresholds as 0", () => {
    expect(["", "-5", "abc", "2.5"].map(readThreshold)).toEqual([0, 0, 0, 2.5]);
  });

  it("does not round a real share to 0% or 100%", () => {
    expect([share(1, 1000), share(999, 1000), share(0, 0)]).toEqual(["<1%", ">99%", "0%"]);
  });
});
