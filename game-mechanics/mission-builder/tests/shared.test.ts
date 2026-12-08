import { describe, expect, it } from "vitest";
import { duplicateIds, isId } from "../../shared/src/ids";
import { mulberry32, shuffle } from "../../shared/src/rng";
import { stableStringify } from "../../shared/src/stable-json";

describe("shared routines", () => {
  it("writes sorted keys, two-space indent, and a trailing newline", () => {
    const text = stableStringify({ b: 1, a: { d: 2, c: [3, 1] } });
    expect(text).toBe('{\n  "a": {\n    "c": [\n      3,\n      1\n    ],\n    "d": 2\n  },\n  "b": 1\n}\n');
  });

  it("keeps array order while sorting object keys", () => {
    const text = stableStringify([{ z: 1, a: 2 }, { m: 3 }]);
    expect(text.indexOf('"z"')).toBeGreaterThan(text.indexOf('"a"'));
    expect(text.endsWith("\n")).toBe(true);
  });

  it("repeats a seeded sequence and shuffles stably", () => {
    const first = [mulberry32(4)(), mulberry32(4)(), mulberry32(4)()];
    const again = [mulberry32(4)(), mulberry32(4)(), mulberry32(4)()];
    expect(again).toEqual(first);
    expect(mulberry32(5)()).not.toBe(first[0]);
    const rng = mulberry32(9);
    expect(shuffle(["c", "a", "b"], rng)).toEqual(shuffle(["c", "a", "b"], mulberry32(9)));
  });

  it("finds duplicate ids and kebab-case", () => {
    expect(duplicateIds(["b", "a", "b"])).toEqual(["b"]);
    expect(isId("lamp-room")).toBe(true);
    expect(isId("Lamp")).toBe(false);
    expect(isId("has space")).toBe(false);
  });
});
