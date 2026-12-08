import { describe, expect, it } from "vitest";
import { generateMission } from "../src/generator";
import { createRuntime, goalMet } from "../src/logic";
import { defaultDataDir } from "../src/paths";
import { renderMermaid, taskOrder } from "../src/present";
import { replaySteps, solveMission } from "../src/solver";
import { loadWorld } from "../src/world";

const world = loadWorld(defaultDataDir());
const today = "2026-12-08";

describe("generator", () => {
  it("is deterministic for the same seed, settings, and world", () => {
    const settings = { seed: 7, depth: 3, branching: 2, mapsSpanned: 2, decoys: 1 };
    const first = generateMission(world, settings, today);
    const second = generateMission(world, settings, today);
    expect(second).toEqual(first);
  });

  it("refuses a map budget the lighthouse goal cannot fit", () => {
    expect(() =>
      generateMission(world, { seed: 1, depth: 4, branching: 1, mapsSpanned: 1, decoys: 0 }, today),
    ).toThrow(/maps spanned/);
  });

  it("builds a solvable mission for a range of seeds and complexity", () => {
    const seeds = [1, 2, 3, 4, 5];
    const settings = [
      { depth: 1, branching: 1, mapsSpanned: 2, decoys: 0 },
      { depth: 2, branching: 2, mapsSpanned: 2, decoys: 1 },
      { depth: 3, branching: 2, mapsSpanned: 2, decoys: 2 },
      { depth: 4, branching: 3, mapsSpanned: 2, decoys: 1 },
    ];
    for (const seed of seeds) {
      for (const setting of settings) {
        const mission = generateMission(world, { ...setting, seed }, today);
        expect(mission.decoyCount).toBe(setting.decoys);
        expect(mission.timeLimit).toBeNull();
        const solved = solveMission(world, mission);
        expect(solved.solvable, `${seed} ${JSON.stringify(setting)} ${solved.reason}`).toBe(true);
        expect(solved.steps.length).toBe(solved.shortestTurns);
        const end = replaySteps(world, mission, solved.steps);
        expect(goalMet(createRuntime(world, mission), end)).toBe(true);
        expect(renderMermaid(mission)).toContain("flowchart TD");
        expect(taskOrder(mission).some((node) => node.id === "goal")).toBe(true);
      }
    }
  });
});
