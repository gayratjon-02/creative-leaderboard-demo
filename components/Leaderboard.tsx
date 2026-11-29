import { cpaText, money, percent, roasText } from "../libs/format";
import type { Report, SortKey, Totals, View } from "../libs/types";
import Segmented from "./Segmented";

const VIEWS: { value: View; label: string; column: string }[] = [
  { value: "strategists", label: "Strategists", column: "Strategist" },
  { value: "editors", label: "Editors", column: "Editor" },
  { value: "pairs", label: "Pairs", column: "Strategist + editor" },
];

const SORTS: { value: SortKey; label: string }[] = [
  { value: "spend", label: "Spend" },
  { value: "revenue", label: "Revenue" },
  { value: "roas", label: "ROAS" },
  { value: "cpa", label: "CPA (lowest first)" },
  { value: "hitRate", label: "Hit rate" },
];

type Props = {
  report: Report;
  view: View;
  onView: (view: View) => void;
  sortKey: SortKey;
  onSort: (key: SortKey) => void;
};

function TotalRow({ label, totals, tone }: { label: string; totals: Totals; tone: string }) {
  const roas = totals.spend > 0 ? totals.revenue / totals.spend : null;
  const cpa = totals.purchases > 0 ? totals.spend / totals.purchases : null;
  return (
    <tr className={tone}>
      <th scope="row" colSpan={2}>
        {label}
      </th>
      <td data-label="Spend">{money(totals.spend)}</td>
      <td data-label="Revenue">{money(totals.revenue)}</td>
      <td data-label="ROAS">{roasText(roas)}</td>
      <td data-label="CPA">{cpaText(cpa)}</td>
      <td className="blank" />
    </tr>
  );
}

export default function Leaderboard({ report, view, onView, sortKey, onSort }: Props) {
  const column = VIEWS.find((item) => item.value === view)?.column ?? "";

  return (
    <section className="card" aria-label="Leaderboard">
      <div className="card-head">
        <Segmented label="View" options={VIEWS} value={view} onChange={onView} />
        <label className="sort">
          <span>Sort by</span>
          <select value={sortKey} onChange={(event) => onSort(event.target.value as SortKey)}>
            {SORTS.map((sort) => (
              <option key={sort.value} value={sort.value}>
                {sort.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <table className="board">
        <thead>
          <tr>
            <th scope="col">#</th>
            <th scope="col">{column}</th>
            <th scope="col">Spend</th>
            <th scope="col">Revenue</th>
            <th scope="col">ROAS</th>
            <th scope="col">CPA</th>
            <th scope="col">Hit rate</th>
          </tr>
        </thead>
        <tbody>
          {report.rows.map((row, index) => (
            <tr key={row.key}>
              <td className="rank">{index + 1}</td>
              <th scope="row">{row.label}</th>
              <td data-label="Spend">{money(row.spend)}</td>
              <td data-label="Revenue">{money(row.revenue)}</td>
              <td data-label="ROAS">{roasText(row.roas)}</td>
              <td data-label="CPA">{cpaText(row.cpa)}</td>
              <td data-label="Hit rate">
                {percent(row.hitRate)}
                <span className="sub">{` ${row.winners}/${row.ads}`}</span>
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <TotalRow label="Ranked above" totals={report.matched} tone="total" />
          <TotalRow
            label="Unmatched, not ranked"
            totals={report.unmatchedTotals}
            tone="total total-warn"
          />
          <TotalRow label="All ads" totals={report.all} tone="total total-all" />
        </tfoot>
      </table>
    </section>
  );
}
