import { applyEdit, emptyWorld, type Edit } from "../src/edit";
import { applyChoice, availableChoices, type Choice, type GameState, type Runtime } from "../src/logic";
import type { Condition, Mission, World } from "../src/model";
import { validateWorld } from "../src/world";

export function worldFrom(edits: readonly Edit[], goal?: Condition): World {
  const world = emptyWorld();
  world.goal = {
    id: "fixture-goal",
    summary: "Fixture goal.",
    condition: goal ?? { op: "true" },
  };
  for (const edit of edits) applyEdit(world, edit, { validate: false });
  if (goal) world.goal.condition = goal;
  const errors = validateWorld(world);
  if (errors.length > 0) throw new Error(errors.join("\n"));
  return world;
}

export function missionFor(world: World, goal: Condition, timeLimit: number | null = null): Mission {
  return {
    id: "fixture",
    seed: 1,
    generatedOn: "2026-12-08",
    timeLimit,
    settings: { ...world.settings, timeLimit },
    goal,
    goalSummary: world.goal.summary,
    placements: [],
    activeInteractions: [],
    extraLocks: [],
    decoyCount: 0,
    warnings: [],
    graph: { nodes: [], edges: [] },
  };
}

export function add(type: Edit["type"], id: string, value: Record<string, unknown>): Edit {
  return { op: "add", type, id, value };
}

export function setField(type: Edit["type"], id: string, field: string, value: unknown): Edit {
  return { op: "set", type, id, field, value };
}

export function commandOf(item: Choice): string {
  const parts = [item.action.verb];
  for (const slot of item.action.slots) {
    const id = item.binding[slot.name];
    if (id) parts.push(id);
  }
  return parts.join(" ");
}

export function play(runtime: Runtime, state: GameState, command: string): GameState {
  const matches = availableChoices(runtime, state).filter((item) => commandOf(item) === command);
  if (matches.length !== 1) {
    const offered = availableChoices(runtime, state).map((item) => commandOf(item)).join(", ");
    throw new Error(`Expected one choice for "${command}", found ${matches.length}. Offered: ${offered}`);
  }
  const applied = applyChoice(runtime, state, matches[0] as Choice);
  if (!applied.ok) throw new Error(applied.error ?? `Refused ${command}`);
  return applied.state;
}
