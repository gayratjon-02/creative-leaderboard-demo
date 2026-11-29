import { money, percent, roasText, share } from "../libs/format";
import type { Report } from "../libs/types";

export default function Coverage({ report }: { report: Report }) {
  const { all, matched, unmatched, unmatchedTotals } = report;
  const matchedWidth = all.spend > 0 ? (matched.spend / all.spend) * 100 : 0;

  return (
    <section aria-label="Spend coverage">
      <dl className="stats">
        <div className="stat">
          <dt>All spend</dt>
          <dd>{money(all.spend)}</dd>
        </div>
        <div className="stat">
          <dt>On the leaderboard</dt>
          <dd>{money(matched.spend)}</dd>
          <small>{`${share(matched.spend, all.spend)} of spend`}</small>
        </div>
        <div className="stat stat-warn">
          <dt>Unmatched</dt>
          <dd>{money(unmatchedTotals.spend)}</dd>
          <small>
            <a href="#unmatched">{`${unmatched.length} ads, see why`}</a>
          </small>
        </div>
        <div className="stat">
          <dt>Hit rate (matched)</dt>
          <dd>{percent(matched.hitRate)}</dd>
          <small>{`${matched.winners} of ${matched.ads} ads, ROAS ${roasText(matched.roas)}`}</small>
        </div>
      </dl>

      <svg
        className="bar"
        viewBox="0 0 100 4"
        preserveAspectRatio="none"
        role="img"
        aria-label={`${share(matched.spend, all.spend)} of spend is on the leaderboard`}
      >
        <rect className="bar-unmatched" width="100" height="4" />
        <rect className="bar-matched" width={matchedWidth} height="4" />
      </svg>
    </section>
  );
}
