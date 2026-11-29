import { money } from "../libs/format";
import type { Period } from "../libs/types";
import Segmented from "./Segmented";

const PERIODS: { value: Period; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
];

type Props = {
  period: Period;
  onPeriod: (period: Period) => void;
  floorText: string;
  onFloor: (text: string) => void;
  targetText: string;
  onTarget: (text: string) => void;
  spendFloor: number;
  roasTarget: number;
};

export default function Controls(props: Props) {
  return (
    <section className="card controls" aria-label="Filters">
      <div className="field">
        <span className="field-label">Period</span>
        <Segmented
          label="Period"
          options={PERIODS}
          value={props.period}
          onChange={props.onPeriod}
        />
      </div>

      <label className="field">
        <span className="field-label">Spend floor ($)</span>
        <input
          type="number"
          inputMode="decimal"
          min="0"
          step="50"
          value={props.floorText}
          onChange={(event) => props.onFloor(event.target.value)}
        />
      </label>

      <label className="field">
        <span className="field-label">ROAS target (x)</span>
        <input
          type="number"
          inputMode="decimal"
          min="0"
          step="0.1"
          value={props.targetText}
          onChange={(event) => props.onTarget(event.target.value)}
        />
      </label>

      <p className="rule">
        {`A winner spent at least ${money(props.spendFloor)} in the period and returned at least ${props.roasTarget}x. Hit rate is winners out of ads that spent in the period.`}
      </p>
    </section>
  );
}
