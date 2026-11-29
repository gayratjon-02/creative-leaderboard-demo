"use client";

import { useMemo, useState } from "react";
import { buildReport } from "../libs/aggregate";
import { ADS } from "../libs/data";
import { readThreshold } from "../libs/format";
import type { Period, SortKey, View } from "../libs/types";
import Controls from "./Controls";
import Coverage from "./Coverage";
import Leaderboard from "./Leaderboard";
import NameTester from "./NameTester";
import UnmatchedPanel from "./UnmatchedPanel";

export default function Dashboard() {
  const [period, setPeriod] = useState<Period>("7d");
  const [view, setView] = useState<View>("strategists");
  const [sortKey, setSortKey] = useState<SortKey>("spend");
  const [floorText, setFloorText] = useState("300");
  const [targetText, setTargetText] = useState("2.2");

  const spendFloor = readThreshold(floorText);
  const roasTarget = readThreshold(targetText);

  const report = useMemo(
    () => buildReport(ADS, period, view, { spendFloor, roasTarget }, sortKey),
    [period, view, spendFloor, roasTarget, sortKey],
  );

  return (
    <main className="page">
      <header className="header">
        <p className="notice">Demo with made up data. Not a full product.</p>
        <h1>Creative leaderboard</h1>
        <p className="lead">
          Who is behind the ads that work, read from the ad names. Names that cannot be read
          are listed with their spend, not dropped.
        </p>
      </header>

      <Controls
        period={period}
        onPeriod={setPeriod}
        floorText={floorText}
        onFloor={setFloorText}
        targetText={targetText}
        onTarget={setTargetText}
        spendFloor={spendFloor}
        roasTarget={roasTarget}
      />

      <Coverage report={report} />

      <Leaderboard
        report={report}
        view={view}
        onView={setView}
        sortKey={sortKey}
        onSort={setSortKey}
      />

      <UnmatchedPanel report={report} />

      <NameTester />
    </main>
  );
}
