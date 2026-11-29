import { money, share } from "../libs/format";
import type { Report } from "../libs/types";

export default function UnmatchedPanel({ report }: { report: Report }) {
  const { unmatched, unmatchedTotals, all } = report;

  return (
    <section className="card card-warn" id="unmatched" aria-label="Unmatched ads">
      <h2>Unmatched ads</h2>
      <p className="hint">
        {`${unmatched.length} ads have names that do not parse. They hold ${money(unmatchedTotals.spend)}, ${share(unmatchedTotals.spend, all.spend)} of spend in this period, and count for nobody until renamed.`}
      </p>
      <ul className="unmatched">
        {unmatched.map((ad) => (
          <li key={ad.id}>
            <div>
              <code>{ad.name}</code>
              <span className="reason">{ad.reason}</span>
            </div>
            <div className="amount">
              <strong>{money(ad.spend)}</strong>
              <span>{`${money(ad.revenue)} revenue`}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
