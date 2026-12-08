import { describe, expect, it } from "vitest";
import { applyChoice, availableChoices, createRuntime, goalMet, initialState } from "../src/logic";
import { generateMission } from "../src/generator";
import { defaultDataDir } from "../src/paths";
import { commandOf } from "./helpers";
import { solveMission } from "../src/solver";
import { loadWorld } from "../src/world";
import { add, missionFor, setField, worldFrom } from "./helpers";

function softLockWorld() {
  return worldFrom(
    [
      add("map", "dock", { name: "Dock", description: "A test dock.", stats: {} }),
      add("room", "jetty", { mapId: "dock", name: "Jetty", description: "A jetty.", stats: {} }),
      add("room", "store", { mapId: "dock", name: "Store", description: "The store.", stats: {} }),
      add("room", "hold", { mapId: "dock", name: "Hold", description: "The wrong hold.", stats: {} }),
      add("object", "brass-key", {
        name: "brass key",
        description: "A key that is used up.",
        obtainable: true,
        location: { kind: "player" },
        stats: {},
      }),
      add("link", "jetty-to-store", {
        from: "jetty",
        to: "store",
        name: "store door",
        condition: null,
        locked: true,
        key: "brass-key",
        consumesKey: true,
        lockGroup: "store-door",
        stats: {},
      }),
      add("link", "jetty-to-hold", {
        from: "jetty",
        to: "hold",
        name: "hold door",
        condition: null,
        locked: true,
        key: "brass-key",
        consumesKey: true,
        lockGroup: "hold-door",
        stats: {},
      }),
      add("action", "go", {
        verb: "go",
        summary: "Go through a link.",
        slots: [{ name: "link", type: "link", fromHere: true }],
        preconditions: [
          { op: "link-open", link: "$link" },
          { op: "link-condition", link: "$link" },
        ],
        effects: [{ op: "move-player", to: "$link.to" }],
        runsInteractions: false,
        requiresInteraction: false,
        costsTurn: true,
      }),
      add("action", "open", {
        verb: "open",
        summary: "Unlock a link.",
        slots: [{ name: "link", type: "link", fromHere: true, locked: true }],
        preconditions: [{ op: "has", item: "$link.key" }],
        effects: [{ op: "unlock", link: "$link" }],
        runsInteractions: false,
        requiresInteraction: false,
        costsTurn: true,
      }),
      add("action", "look", {
        verb: "look",
        summary: "Look.",
        slots: [],
        preconditions: [],
        effects: [{ op: "look" }],
        runsInteractions: false,
        requiresInteraction: false,
        costsTurn: false,
      }),
      setField("player", "player", "startRoom", "jetty"),
    ],
    { op: "in", room: "store" },
  );
}

describe("solver", () => {
  it("finds the short path and reports the soft-lock from using the key on the wrong door", () => {
    const world = softLockWorld();
    const mission = missionFor(world, { op: "in", room: "store" });
    const result = solveMission(world, mission);
    expect(result.solvable).toBe(true);
    expect(result.shortestTurns).toBe(2);
    expect(result.steps.map((step) => step.command)).toEqual(["open jetty-to-store", "go jetty-to-store"]);
    expect(result.softLocks.count).toBeGreaterThan(0);
    expect(result.softLocks.examples.some((example) => /hold/i.test(example.state) || /hold/i.test(example.enteredBy))).toBe(
      true,
    );
  });

  it("honours a time limit on the fixture and in play", () => {
    const world = softLockWorld();
    const tight = missionFor(world, { op: "in", room: "store" }, 1);
    const tightResult = solveMission(world, tight);
    expect(tightResult.solvable).toBe(false);
    expect(tightResult.reason).toBe("time-limit");
    expect(tightResult.shortestTurns).toBe(2);

    const enough = missionFor(world, { op: "in", room: "store" }, 2);
    const enoughResult = solveMission(world, enough);
    expect(enoughResult.solvable).toBe(true);
    expect(enoughResult.steps).toHaveLength(2);

    const runtime = createRuntime(world, tight);
    let state = initialState(runtime);
    const open = availableChoices(runtime, state).find((choice) => commandOf(choice) === "open jetty-to-store");
    if (!open) throw new Error("missing open");
    const first = applyChoice(runtime, state, open);
    expect(first.ok).toBe(true);
    state = first.state;
    const next = availableChoices(runtime, state).find((choice) => choice.action.id === "go");
    if (!next) throw new Error("missing go");
    const second = applyChoice(runtime, state, next);
    expect(second.ok).toBe(false);
    expect(second.error).toMatch(/no time left/i);
    expect(goalMet(runtime, state)).toBe(false);
  });

  it("honours a time limit on a generated harbour mission", () => {
    const world = loadWorld(defaultDataDir());
    const unlimited = generateMission(
      world,
      { seed: 1, depth: 1, branching: 1, mapsSpanned: 2, decoys: 0, timeLimit: null },
      "2026-12-08",
    );
    const open = solveMission(world, unlimited);
    expect(open.solvable).toBe(true);
    expect(open.shortestTurns).toBeGreaterThan(1);

    const limited = { ...unlimited, timeLimit: 1 };
    const closed = solveMission(world, limited);
    expect(closed.solvable).toBe(false);
    expect(closed.reason).toBe("time-limit");
    expect(closed.shortestTurns).toBe(open.shortestTurns);
  });
});
