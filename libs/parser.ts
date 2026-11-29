import type { ParseResult, Stage } from "./types";

export const STAGES: Record<Stage, string> = {
  UA: "Unaware",
  PA: "Problem aware",
  SA: "Solution aware",
  PR: "Product aware",
  MA: "Most aware",
};

const BRIEF = /^BR\d{3,}$/;
const STRATEGIST = /^CS-(\p{Lu}\p{Ll}+)$/u;
const EDITOR = /^ED-(\p{Lu}\p{Ll}+)$/u;
const HOOK = /^H([1-9]\d*)$/;

function fail(reason: string): ParseResult {
  return { ok: false, reason };
}

function isStage(value: string): value is Stage {
  return Object.hasOwn(STAGES, value);
}

/**
 * Reads a name such as BR014_CS-Maya_ED-Jon_PA_H3.
 * Strict on purpose: a name that is only close is reported with a reason
 * instead of being guessed at.
 */
export function parseAdName(raw: string): ParseResult {
  const parts = raw.trim().split("_");
  if (parts.length !== 5) {
    return fail(`Expected 5 parts separated by "_", found ${parts.length}`);
  }
  const [brief, cs, ed, stage, hook] = parts;

  if (!BRIEF.test(brief)) return fail(`Brief id "${brief}" should look like BR014`);

  const strategist = STRATEGIST.exec(cs)?.[1];
  if (!strategist) return fail(`Strategist "${cs}" should look like CS-Maya`);

  const editor = EDITOR.exec(ed)?.[1];
  if (!editor) return fail(`Editor "${ed}" should look like ED-Jon`);

  if (!isStage(stage)) {
    return fail(`Unknown stage "${stage}", use ${Object.keys(STAGES).join(", ")}`);
  }

  const hookNumber = HOOK.exec(hook)?.[1];
  if (!hookNumber) return fail(`Hook "${hook}" should look like H3`);

  return {
    ok: true,
    value: { briefId: brief, strategist, editor, stage, hook: Number(hookNumber) },
  };
}
