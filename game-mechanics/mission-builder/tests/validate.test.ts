import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { loadWorld, validateWorld } from "../src/world";
import { defaultDataDir, packageRoot } from "../src/paths";
import { buildHarbourWorld } from "../tools/seed-harbour";
import { stableStringify } from "../../shared/src/stable-json";

describe("harbour data validation", () => {
  const world = loadWorld(defaultDataDir());

  it("accepts the seeded world and matches the seed script", () => {
    expect(validateWorld(world)).toEqual([]);
    expect(validateWorld(buildHarbourWorld())).toEqual([]);
    expect(stableStringify(normalise(buildHarbourWorld()))).toBe(stableStringify(normalise(world)));
  });

  it("contains the harbour scenario", () => {
    expect(world.maps.map((item) => item.id).sort()).toEqual(["harbour-town", "the-cliffs"]);
    expect(world.rooms.map((item) => item.id).sort()).toEqual([
      "chapel",
      "cliff-path",
      "fish-alley",
      "harbourmasters-office",
      "lamp-room",
      "lighthouse-base",
      "quayside",
      "sea-cave",
      "smugglers-cellar",
      "the-drowned-man",
    ]);
    expect(world.npcs.map((item) => item.id).sort()).toEqual([
      "customs-officer",
      "fisherman",
      "innkeeper",
      "lighthouse-keeper",
      "vicar",
    ]);
    expect(world.objects.map((item) => item.id).sort()).toEqual([
      "chapel-bell",
      "coins",
      "lamp-room-key",
      "lantern",
      "ledger",
      "lens",
      "medicine",
      "oil",
      "quay-crane",
      "rope",
      "tide-table",
    ]);
    expect(world.flags.map((item) => item.id).sort()).toEqual([
      "alarm-bell-rung",
      "customs-officer-distracted",
      "debt-collected",
      "lighthouse-lit",
      "low-tide",
      "storm-worsening",
    ]);
    expect(world.player.startRoom).toBe("the-drowned-man");
    expect(world.goal.condition).toEqual({ op: "flag", id: "lighthouse-lit", set: true });
    expect(world.settings.timeLimit).toBeNull();
    expect(world.actions.find((action) => action.id === "look")?.costsTurn).toBe(false);
  });

  it("rejects a room that points at a missing map", () => {
    const broken = structuredClone(world);
    const room = broken.rooms.find((item) => item.id === "quayside");
    if (!room) throw new Error("missing room");
    room.mapId = "no-such-map";
    expect(validateWorld(broken).join("\n")).toMatch(/no-such-map/);
  });

  it("rejects a link to an unknown room and a condition that names an unknown object", () => {
    const broken = structuredClone(world);
    const link = broken.links.find((item) => item.id === "inn-to-quay");
    if (!link) throw new Error("missing link");
    link.to = "no-such-room";
    expect(validateWorld(broken).join("\n")).toMatch(/no-such-room/);

    const conditioned = structuredClone(world);
    const gate = conditioned.links.find((item) => item.id === "quay-to-cliff");
    if (!gate?.condition || gate.condition.op !== "has") throw new Error("missing gate");
    gate.condition = { op: "has", item: "no-such-object" };
    expect(validateWorld(conditioned).join("\n")).toMatch(/no-such-object/);
  });

  it("rejects access() outside the catalogue", () => {
    const broken = structuredClone(world);
    broken.goal.condition = { op: "access", room: "quayside" };
    expect(validateWorld(broken).join("\n")).toMatch(/access\(\)/);
  });

  it("keeps game content out of the engine sources", () => {
    const roots = [join(packageRoot(), "src"), join(packageRoot(), "../shared/src")];
    const banned = ["lantern", "harbour", "innkeeper", "vicar", "quayside", "smuggler"];
    for (const root of roots) {
      for (const file of readdirSync(root).filter((name) => name.endsWith(".ts"))) {
        const text = readFileSync(join(root, file), "utf8").toLowerCase();
        for (const word of banned) {
          expect(text, `${file} contains ${word}`).not.toContain(word);
        }
      }
    }
  });
});

function normalise(world: ReturnType<typeof loadWorld>): unknown {
  const sort = <T extends { id: string }>(items: T[]) =>
    [...items].sort((a, b) => a.id.localeCompare(b.id));
  return {
    actions: sort(world.actions),
    catalogue: sort(world.catalogue),
    flags: sort(world.flags),
    goal: world.goal,
    interactions: sort(world.interactions),
    links: sort(world.links),
    maps: sort(world.maps),
    npcs: sort(world.npcs),
    objects: sort(world.objects),
    player: world.player,
    rooms: sort(world.rooms),
    settings: world.settings,
  };
}
