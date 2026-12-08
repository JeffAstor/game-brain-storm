import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { generateMission } from "../src/generator";
import { createRuntime, goalMet } from "../src/logic";
import { enforceNecessity, requiredNodes, solutionCoversNode } from "../src/necessity";
import { defaultDataDir, packageRoot } from "../src/paths";
import { renderMermaid, taskOrder } from "../src/present";
import { replaySteps, solveMission } from "../src/solver";
import { loadWorld } from "../src/world";
import { add, missionFor, setField, worldFrom } from "./helpers";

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

  it("makes every graph task necessary for seeds 1-10", () => {
    const seeds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const settings = [
      { depth: 1, branching: 1, mapsSpanned: 2, decoys: 0 },
      { depth: 2, branching: 2, mapsSpanned: 2, decoys: 1 },
      { depth: 3, branching: 2, mapsSpanned: 2, decoys: 1 },
    ];
    for (const seed of seeds) {
      for (const setting of settings) {
        const label = `seed ${seed} ${JSON.stringify(setting)}`;
        const mission = generateMission(world, { ...setting, seed }, today);
        expect(mission.timeLimit, label).toBeNull();
        expect(mission.decoyCount, label).toBeLessThanOrEqual(setting.decoys);
        if (mission.decoyCount < setting.decoys) {
          expect(mission.warnings.join("\n"), label).toContain("Placed");
        } else {
          expect(mission.warnings, label).toEqual([]);
        }
        const solved = solveMission(world, mission);
        expect(solved.solvable, `${label} ${solved.reason}`).toBe(true);
        expect(solved.steps.length, label).toBe(solved.shortestTurns);
        const tasks = requiredNodes(mission);
        expect(tasks.length, label).toBeGreaterThan(0);
        for (const node of tasks) {
          const bypassed = solveMission(world, mission, {
            ...omitTask(world, node),
            proofOnly: true,
          });
          expect(bypassed.solvable, `${label} still wins without ${node.summary}`).toBe(false);
          expect(solutionCoversNode(world, node, solved.steps), `${label} solution skips ${node.summary}`).toBe(
            true,
          );
        }
        const end = replaySteps(world, mission, solved.steps);
        expect(goalMet(createRuntime(world, mission), end), label).toBe(true);
        if (seed === 1 && setting.depth === 3) {
          expect(solved.steps.some((step) => Object.values(step.binding).includes("lantern"))).toBe(true);
        }
        expect(renderMermaid(mission)).toContain("flowchart TD");
        expect(taskOrder(mission).some((node) => node.id === "goal")).toBe(true);
      }
    }
  }, 180_000);

  it("leaves the hand-made world files unchanged and warns when fewer decoys fit", () => {
    const before = worldFiles();
    const mission = generateMission(world, { seed: 1, depth: 3, branching: 2, mapsSpanned: 2, decoys: 5 }, today);
    expect(worldFiles()).toEqual(before);
    expect(mission.decoyCount).toBeLessThan(5);
    expect(mission.warnings).toEqual([
      `Placed ${mission.decoyCount} of 5 requested decoys. The others would open a shortcut, or there was nowhere safe to put them.`,
    ]);
    const gate = mission.extraLocks.find((lock) => lock.key === "lantern");
    expect(gate).toBeDefined();
    const worldLink = world.links.find((link) => link.id === gate?.link);
    expect(worldLink?.locked).toBe(false);
    expect(worldLink?.key).toBeNull();

    const outDir = mkdtempSync(join(tmpdir(), "mission-warn-"));
    const outFile = join(outDir, "mission.json");
    const cli = spawnSync(
      "npx",
      ["tsx", "src/cli.ts", "generate", "--seed", "1", "--decoys", "5", "--out", outFile],
      { cwd: packageRoot(), encoding: "utf8" },
    );
    expect(cli.status, cli.stderr).toBe(0);
    expect(cli.stderr).toContain("Warning: Placed");
    expect(worldFiles()).toEqual(before);
    const written = JSON.parse(readFileSync(outFile, "utf8")) as { warnings: string[]; decoyCount: number };
    expect(written.decoyCount).toBeLessThan(5);
    expect(written.warnings[0]).toContain("Placed");
  });

  it("rejects a decoy that would open a shortcut around a required key", () => {
    const fixture = shortcutWorld();
    const harmful = missionFor(fixture, { op: "in", room: "goal-room" });
    harmful.placements = [
      { object: "real-key", location: { kind: "room", id: "hall" }, role: "required" },
      { object: "shortcut-key", location: { kind: "room", id: "start" }, role: "decoy" },
    ];
    harmful.decoyCount = 1;
    harmful.graph = {
      nodes: [
        { id: "goal", kind: "goal", summary: "Reach the goal room.", produces: "in goal-room", catalogueEntry: null },
        {
          id: "n01",
          kind: "place",
          summary: "Place the real key in the hall.",
          produces: "has real-key",
          catalogueEntry: "place-real-key",
        },
        {
          id: "n02",
          kind: "decoy",
          summary: "Leave the shortcut key by the door.",
          produces: "has shortcut-key",
          catalogueEntry: "decoy-shortcut-key",
        },
      ],
      edges: [{ from: "n01", to: "goal" }],
    };
    const fixed = enforceNecessity(fixture, harmful);
    expect(fixed).not.toBeNull();
    const mission = fixed as NonNullable<typeof fixed>;
    expect(mission.placements.some((placement) => placement.object === "shortcut-key")).toBe(false);
    expect(mission.decoyCount).toBe(0);
    expect(mission.warnings).toEqual([
      "Placed 0 of 1 requested decoys. The others would open a shortcut, or there was nowhere safe to put them.",
    ]);
    const solved = solveMission(fixture, mission);
    expect(solved.solvable).toBe(true);
    expect(solved.steps.some((step) => Object.values(step.binding).includes("real-key"))).toBe(true);
    expect(solved.steps.some((step) => Object.values(step.binding).includes("shortcut-key"))).toBe(false);
    for (const node of requiredNodes(mission)) {
      const bypassed = solveMission(fixture, mission, { ...omitTask(fixture, node), proofOnly: true });
      expect(bypassed.solvable, node.summary).toBe(false);
      expect(solutionCoversNode(fixture, node, solved.steps)).toBe(true);
    }
  });
});

function worldFiles(): string[] {
  return readdirSync(defaultDataDir())
    .filter((name) => name.endsWith(".json"))
    .sort()
    .map((name) => readFileSync(join(defaultDataDir(), name), "utf8"));
}

function omitTask(world: ReturnType<typeof loadWorld>, node: ReturnType<typeof requiredNodes>[number]) {
  const entry = node.catalogueEntry ? world.catalogue.find((item) => item.id === node.catalogueEntry) : undefined;
  if (node.kind === "place" && entry?.object) return { omitObjects: [entry.object] };
  if (node.kind === "interaction" && entry?.interaction) return { omitInteractions: [entry.interaction] };
  if (node.kind === "lock" && entry?.link) return { omitLockLinks: [entry.link] };
  return {};
}

function shortcutWorld() {
  return worldFrom(
    [
      add("map", "test-map", { name: "Test map", description: "A test map.", stats: {} }),
      add("room", "start", { mapId: "test-map", name: "Start", description: "The start.", stats: {} }),
      add("room", "hall", { mapId: "test-map", name: "Hall", description: "A hall.", stats: {} }),
      add("room", "goal-room", { mapId: "test-map", name: "Goal", description: "The goal.", stats: {} }),
      add("object", "real-key", {
        name: "real key",
        description: "The key the plan requires.",
        obtainable: true,
        location: { kind: "nowhere" },
        stats: {},
      }),
      add("object", "shortcut-key", {
        name: "shortcut key",
        description: "A key that opens a side door.",
        obtainable: true,
        location: { kind: "nowhere" },
        stats: {},
      }),
      add("link", "start-to-hall", {
        from: "start",
        to: "hall",
        name: "hall door",
        condition: null,
        locked: false,
        key: null,
        consumesKey: false,
        lockGroup: "hall-door",
        stats: {},
      }),
      add("link", "hall-to-goal", {
        from: "hall",
        to: "goal-room",
        name: "goal door",
        condition: null,
        locked: true,
        key: "real-key",
        consumesKey: false,
        lockGroup: "goal-door",
        stats: {},
      }),
      add("link", "start-to-goal", {
        from: "start",
        to: "goal-room",
        name: "side door",
        condition: null,
        locked: true,
        key: "shortcut-key",
        consumesKey: false,
        lockGroup: "side-door",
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
      add("action", "take", {
        verb: "take",
        summary: "Pick up an object.",
        slots: [{ name: "object", type: "object", where: "here", obtainable: true }],
        preconditions: [],
        effects: [{ op: "move", object: "$object", to: { kind: "player" } }],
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
      add("catalogue", "place-real-key", {
        summary: "Place the real key.",
        kind: "place-object",
        produces: { op: "has", item: "real-key" },
        difficulty: 1,
        role: "core",
        consumes: [],
        object: "real-key",
        placement: "reachable-room",
      }),
      add("catalogue", "decoy-shortcut-key", {
        summary: "Leave the shortcut key by the side door.",
        kind: "place-object",
        produces: { op: "has", item: "shortcut-key" },
        difficulty: 1,
        role: "decoy",
        consumes: [],
        object: "shortcut-key",
        placement: "reachable-room",
      }),
      setField("player", "player", "startRoom", "start"),
      setField("settings", "settings", "decoys", 1),
      setField("settings", "settings", "decoyPool", ["shortcut-key"]),
      setField("goal", "fixture-goal", "condition", { op: "in", room: "goal-room" }),
    ],
    { op: "in", room: "goal-room" },
  );
}
