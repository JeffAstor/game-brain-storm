import { describe, expect, it } from "vitest";
import { evalCondition, goalMet, initialState, createRuntime } from "../src/logic";
import { add, missionFor, play, setField, worldFrom } from "./helpers";

const yard = () =>
  worldFrom(
    [
      add("map", "yard-map", { name: "Yard map", description: "A test map.", stats: {} }),
      add("room", "hall", { mapId: "yard-map", name: "Hall", description: "A hall.", stats: {} }),
      add("room", "yard", { mapId: "yard-map", name: "Yard", description: "A yard.", stats: {} }),
      add("room", "shed", { mapId: "yard-map", name: "Shed", description: "A shed.", stats: {} }),
      add("flag", "bell", { description: "The bell is ringing.", initiallySet: false }),
      add("npc", "porter", {
        name: "the porter",
        description: "A porter.",
        location: { kind: "room", id: "hall" },
        stats: { trust: 0 },
      }),
      add("object", "coin", {
        name: "coin",
        description: "A coin.",
        obtainable: true,
        location: { kind: "room", id: "hall" },
        stats: {},
      }),
      add("object", "brass-key", {
        name: "brass key",
        description: "A key.",
        obtainable: true,
        location: { kind: "player" },
        stats: {},
      }),
      add("link", "hall-to-yard", {
        from: "hall",
        to: "yard",
        name: "yard door",
        condition: null,
        locked: false,
        key: null,
        consumesKey: false,
        lockGroup: "yard-door",
        stats: {},
      }),
      add("link", "hall-to-shed", {
        from: "hall",
        to: "shed",
        name: "shed door",
        condition: { op: "has", item: "coin" },
        locked: true,
        key: "brass-key",
        consumesKey: true,
        lockGroup: "shed-door",
        stats: {},
      }),
      add("action", "take", {
        verb: "take",
        summary: "Pick up an object.",
        slots: [{ name: "object", type: "object", where: "here", obtainable: true }],
        preconditions: [],
        effects: [{ op: "move", object: "$object", to: { kind: "player" } }],
        runsInteractions: false,
        requiresInteraction: false,
        costsTurn: true,
        templates: { command: "take {object}", prose: "Take the {object}." },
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
      setField("player", "player", "startRoom", "hall"),
      add("action", "ring", {
        verb: "ring",
        summary: "Ring the bell.",
        slots: [],
        preconditions: [],
        effects: [
          { op: "flag", id: "bell", set: true },
          {
            op: "stat",
            entity: { kind: "npc", id: "porter" },
            key: "trust",
            mode: "add",
            value: 2,
          },
        ],
        runsInteractions: false,
        requiresInteraction: false,
        costsTurn: true,
      }),
    ],
    { op: "in", room: "shed" },
  );

describe("conditions and effects", () => {
  it("evaluates has, at, in, flag, stat, all, any, and not", () => {
    const world = yard();
    const mission = missionFor(world, world.goal.condition);
    const runtime = createRuntime(world, mission);
    const state = initialState(runtime);
    const ctx = { runtime, state, binding: {} };
    expect(evalCondition({ op: "has", item: "brass-key" }, ctx)).toBe(true);
    expect(evalCondition({ op: "has", item: "coin" }, ctx)).toBe(false);
    expect(
      evalCondition({ op: "at", object: "coin", place: { kind: "room", id: "hall" } }, ctx),
    ).toBe(true);
    expect(evalCondition({ op: "in", room: "hall" }, ctx)).toBe(true);
    expect(evalCondition({ op: "flag", id: "bell", set: false }, ctx)).toBe(true);
    expect(
      evalCondition(
        { op: "stat", entity: { kind: "npc", id: "porter" }, key: "trust", cmp: "eq", value: 0 },
        ctx,
      ),
    ).toBe(true);
    expect(
      evalCondition(
        {
          op: "all",
          of: [
            { op: "has", item: "brass-key" },
            { op: "not", of: { op: "has", item: "coin" } },
          ],
        },
        ctx,
      ),
    ).toBe(true);
    expect(
      evalCondition(
        { op: "any", of: [{ op: "has", item: "coin" }, { op: "in", room: "yard" }] },
        ctx,
      ),
    ).toBe(false);
    expect(evalCondition({ op: "link-open", link: "hall-to-yard" }, ctx)).toBe(true);
    expect(evalCondition({ op: "link-open", link: "hall-to-shed" }, ctx)).toBe(false);
    expect(evalCondition({ op: "link-condition", link: "hall-to-shed" }, ctx)).toBe(false);
  });

  it("applies take, flag, stat, unlock, and movement", () => {
    const world = yard();
    const mission = missionFor(world, { op: "in", room: "shed" });
    const runtime = createRuntime(world, mission);
    let state = initialState(runtime);
    state = play(runtime, state, "take coin");
    expect(state.loc.coin).toBe("player");
    expect(evalCondition({ op: "link-condition", link: "hall-to-shed" }, { runtime, state, binding: {} })).toBe(
      true,
    );
    state = play(runtime, state, "ring");
    expect(state.flags.bell).toBe(true);
    expect(state.stats["npc:porter:trust"]).toBe(2);
    state = play(runtime, state, "open hall-to-shed");
    expect(state.locks["shed-door"]).toBe(false);
    expect(state.loc["brass-key"]).toBe("nowhere");
    state = play(runtime, state, "go hall-to-shed");
    expect(state.room).toBe("shed");
    expect(goalMet(runtime, state)).toBe(true);
    expect(state.turn).toBe(4);
  });
});
