import { describe, expect, it } from "vitest";
import { parseAdName } from "../libs/parser";

const reasonFor = (name: string) => {
  const result = parseAdName(name);
  return result.ok ? null : result.reason;
};

describe("parseAdName", () => {
  it("reads all five parts", () => {
    expect(parseAdName("BR014_CS-Maya_ED-Jon_PA_H3")).toEqual({
      ok: true,
      value: { briefId: "BR014", strategist: "Maya", editor: "Jon", stage: "PA", hook: 3 },
    });
  });

  it("ignores spaces around the name", () => {
    expect(parseAdName("  BR014_CS-Maya_ED-Jon_PA_H12 ").ok).toBe(true);
  });

  it.each([
    ["new video test final v2", /found 1/],
    ["BR017_CS-Lena_SA_H3", /found 4/],
    ["br014_CS-Maya_ED-Jon_PA_H3", /Brief id/],
    ["BR014_Maya_ED-Jon_PA_H3", /Strategist/],
    ["BR014_CS-maya_ED-Jon_PA_H3", /Strategist/],
    ["BR014_CS-Maya_ED-_PA_H3", /Editor/],
    ["BR014_CS-Maya_ED-Jon_XX_H3", /Unknown stage/],
    ["BR014_CS-Maya_ED-Jon_toString_H3", /Unknown stage/],
    ["BR014_CS-Maya_ED-Jon_PA_H0", /Hook/],
    ["BR014_CS-Maya_ED-Jon_PA_H3 - Copy", /Hook/],
    ["", /found 1/],
  ])("rejects %j with a reason", (name, reason) => {
    expect(reasonFor(name)).toMatch(reason);
  });
});
