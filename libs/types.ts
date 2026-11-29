export type Stage = "UA" | "PA" | "SA" | "PR" | "MA";

export type ParsedName = {
  briefId: string;
  strategist: string;
  editor: string;
  stage: Stage;
  hook: number;
};

export type ParseResult =
  | { ok: true; value: ParsedName }
  | { ok: false; reason: string };

export type Totals = {
  spend: number;
  revenue: number;
  purchases: number;
};

/** days[0] is today, days[1] is yesterday, and so on. */
export type Ad = {
  id: string;
  name: string;
  days: Totals[];
};

export type Period = "today" | "7d" | "30d";

export type View = "strategists" | "editors" | "pairs";

export type SortKey = "spend" | "revenue" | "roas" | "cpa" | "hitRate";

export type WinnerRule = {
  spendFloor: number;
  roasTarget: number;
};

export type LeaderRow = Totals & {
  key: string;
  label: string;
  ads: number;
  winners: number;
  roas: number | null;
  cpa: number | null;
  hitRate: number | null;
};

export type UnmatchedRow = Totals & {
  id: string;
  name: string;
  reason: string;
};

export type Summary = Totals & {
  ads: number;
  winners: number;
  roas: number | null;
  cpa: number | null;
  hitRate: number | null;
};

export type Report = {
  rows: LeaderRow[];
  unmatched: UnmatchedRow[];
  matched: Summary;
  unmatchedTotals: Totals;
  all: Totals;
};
