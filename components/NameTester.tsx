"use client";

import { useState } from "react";
import { parseAdName, STAGES } from "../libs/parser";

export default function NameTester() {
  const [name, setName] = useState("BR014_CS-Maya_ED-Jon_PA_H3");
  const result = parseAdName(name);

  return (
    <section className="card" aria-label="Try a name">
      <h2>Try a name</h2>
      <p className="hint">
        Format: brief id, strategist, editor, awareness stage, hook. Stages are{" "}
        {Object.entries(STAGES)
          .map(([code, label]) => `${code} (${label.toLowerCase()})`)
          .join(", ")}
        .
      </p>
      <input
        className="name-input"
        type="text"
        aria-label="Ad name"
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      {result.ok ? (
        <dl className="parts" aria-live="polite">
          <div>
            <dt>Brief</dt>
            <dd>{result.value.briefId}</dd>
          </div>
          <div>
            <dt>Strategist</dt>
            <dd>{result.value.strategist}</dd>
          </div>
          <div>
            <dt>Editor</dt>
            <dd>{result.value.editor}</dd>
          </div>
          <div>
            <dt>Stage</dt>
            <dd>{STAGES[result.value.stage]}</dd>
          </div>
          <div>
            <dt>Hook</dt>
            <dd>{result.value.hook}</dd>
          </div>
        </dl>
      ) : (
        <p className="parse-error" aria-live="polite">
          {result.reason}
        </p>
      )}
    </section>
  );
}
