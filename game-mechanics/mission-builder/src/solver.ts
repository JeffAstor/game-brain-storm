import { DataError } from "./errors";
import {
  applyChoice,
  availableChoices,
  changesWorld,
  createRuntime,
  entityName,
  goalMet,
  initialState,
  resolveString,
  stateKey,
  type Choice,
  type GameState,
  type Runtime,
} from "./logic";
import type { Condition, Effect, EntityRef, Interaction, Mission, World } from "./model";
import { commandId, commandProse } from "./text";
import { validateMission } from "./world";

export interface SolutionStep {
  command: string;
  prose: string;
  action: string;
  binding: Record<string, string>;
}

export interface SoftLockExample {
  turn: number;
  enteredBy: string;
  state: string;
}

export interface SolveResult {
  solvable: boolean;
  reason: "goal-reached" | "time-limit" | "unsolvable" | "search-cap";
  /** Shortest number of turns that reach the goal, even when a time limit rejects it. */
  shortestTurns: number | null;
  steps: SolutionStep[];
  softLocks: { count: number; examples: SoftLockExample[] };
  statesExplored: number;
  timeLimit: number | null;
  capped: boolean;
}

interface Seen {
  turn: number;
  goal: boolean;
  prevKey?: string;
  step?: SolutionStep;
  label: string;
}

const DEFAULT_CAP = 200_000;

export interface SolveOptions {
  stateCap?: number;
  /** Stop at the first goal. Used when only solvability and one path are needed. */
  proofOnly?: boolean;
  /** Ignore these placements, as if the objects had not been placed. */
  omitObjects?: readonly string[];
  /** Treat these interactions as unavailable, including ones marked always active. */
  omitInteractions?: readonly string[];
  /** Ignore mission locks on these links. */
  omitLockLinks?: readonly string[];
}

export function solveMission(world: World, mission: Mission, options?: SolveOptions): SolveResult {
  const errors = validateMission(world, mission);
  if (errors.length > 0) throw new DataError(errors);
  const omitted = applyOmissions(mission, options);
  // Search the whole graph, then apply the time limit to the shortest path.
  // That separates "too slow" from "no path at all".
  const runtime = createRuntime(
    world,
    { ...omitted, timeLimit: null },
    options?.omitInteractions ?? [],
  );
  const relevant = relevantSet(runtime);
  const cap = options?.stateCap ?? DEFAULT_CAP;
  const start = initialState(runtime);
  const queue: GameState[] = [start];
  const seen = new Map<string, Seen>();
  const edges = new Map<string, string[]>();
  const expanded = new Set<string>();
  const startKey = stateKey(start);
  seen.set(startKey, {
    turn: 0,
    goal: goalMet(runtime, start),
    label: labelState(runtime, start),
  });

  let capped = false;
  let stopEarly = false;
  while (queue.length > 0 && !stopEarly) {
    const state = queue.shift() as GameState;
    const key = stateKey(state);
    const info = seen.get(key) as Seen;
    if (info.goal) continue;
    if (seen.size > cap) {
      capped = true;
      break;
    }
    expanded.add(key);
    for (const choice of solverChoices(runtime, state, relevant)) {
      const applied = applyChoice(runtime, state, choice);
      if (!applied.ok) continue;
      const nextKey = stateKey(applied.state);
      if (nextKey === key) continue;
      const list = edges.get(key) ?? [];
      list.push(nextKey);
      edges.set(key, list);
      const step: SolutionStep = {
        command: commandId(choice),
        prose: commandProse(choice, runtime),
        action: choice.action.id,
        binding: { ...choice.binding },
      };
      const previous = seen.get(nextKey);
      if (!previous) {
        const won = goalMet(runtime, applied.state);
        seen.set(nextKey, {
          turn: applied.state.turn,
          goal: won,
          prevKey: key,
          step,
          label: labelState(runtime, applied.state),
        });
        if (options?.proofOnly && won) {
          stopEarly = true;
          break;
        }
        queue.push(applied.state);
      }
    }
  }

  let goalKey: string | null = null;
  let shortestTurns: number | null = null;
  for (const [key, info] of seen) {
    if (!info.goal) continue;
    if (shortestTurns === null || info.turn < shortestTurns) {
      shortestTurns = info.turn;
      goalKey = key;
    }
  }

  const canWin = options?.proofOnly ? new Set<string>() : winningStates(seen, edges);
  const softKeys = options?.proofOnly ? [] : [...expanded].filter((key) => !canWin.has(key));
  softKeys.sort((a, b) => {
    const left = seen.get(a) as Seen;
    const right = seen.get(b) as Seen;
    return left.turn - right.turn || left.label.localeCompare(right.label);
  });
  const examples: SoftLockExample[] = softKeys.slice(0, 3).map((key) => {
    const info = seen.get(key) as Seen;
    return {
      turn: info.turn,
      enteredBy: info.step?.prose ?? "the starting state",
      state: info.label,
    };
  });

  const limit = mission.timeLimit;
  let solvable = false;
  let reason: SolveResult["reason"] = "unsolvable";
  if (capped && shortestTurns === null) {
    reason = "search-cap";
  } else if (shortestTurns === null) {
    reason = "unsolvable";
  } else if (limit !== null && shortestTurns > limit) {
    reason = "time-limit";
  } else {
    solvable = true;
    reason = "goal-reached";
  }

  return {
    solvable,
    reason,
    shortestTurns,
    steps: solvable && goalKey ? reconstruct(goalKey, seen) : [],
    softLocks: { count: softKeys.length, examples },
    statesExplored: seen.size,
    timeLimit: limit,
    capped,
  };
}

function reconstruct(goalKey: string, seen: Map<string, Seen>): SolutionStep[] {
  const steps: SolutionStep[] = [];
  let cursor: string | undefined = goalKey;
  const guard = new Set<string>();
  while (cursor && !guard.has(cursor)) {
    guard.add(cursor);
    const info = seen.get(cursor);
    if (!info?.step || !info.prevKey) break;
    steps.push(info.step);
    cursor = info.prevKey;
  }
  steps.reverse();
  return steps;
}

function winningStates(seen: Map<string, Seen>, edges: Map<string, string[]>): Set<string> {
  const canWin = new Set<string>();
  for (const [key, info] of seen) {
    if (info.goal) canWin.add(key);
  }
  let changed = true;
  while (changed) {
    changed = false;
    for (const [from, tos] of edges) {
      if (canWin.has(from)) continue;
      if (tos.some((to) => canWin.has(to))) {
        canWin.add(from);
        changed = true;
      }
    }
  }
  return canWin;
}

function solverChoices(
  runtime: Runtime,
  state: GameState,
  relevant: { objects: Set<string>; interactions: Set<string> },
): Choice[] {
  return availableChoices(runtime, state).filter((choice) => {
    if (!choice.action.costsTurn || !changesWorld(choice)) return false;
    if (choice.action.runsInteractions) {
      if (!choice.interaction || !relevant.interactions.has(choice.interaction.id)) return false;
    }
    return !movesIrrelevantObject(runtime, state, choice, relevant.objects);
  });
}

function movesIrrelevantObject(
  runtime: Runtime,
  state: GameState,
  choice: Choice,
  objects: Set<string>,
): boolean {
  for (const effect of choice.action.effects) {
    if (effect.op !== "move" || effect.to.kind !== "player") continue;
    const id = resolveString(effect.object, { runtime, state, binding: choice.binding });
    if (!objects.has(id)) return true;
  }
  return false;
}

function relevantSet(runtime: Runtime): { objects: Set<string>; interactions: Set<string> } {
  const objects = new Set<string>();
  const flags = new Set<string>();
  const stats = new Set<string>();
  const consider = (condition: Condition | null | undefined): void => {
    if (!condition) return;
    switch (condition.op) {
      case "has":
        objects.add(condition.item);
        return;
      case "at":
        objects.add(condition.object);
        return;
      case "flag":
        flags.add(condition.id);
        return;
      case "stat":
        stats.add(statId(condition.entity, condition.key));
        return;
      case "all":
      case "any":
        for (const child of condition.of) consider(child);
        return;
      case "not":
        consider(condition.of);
        return;
      case "link-open":
      case "link-condition": {
        const link = runtime.index.links.get(condition.link);
        if (link?.key) objects.add(link.key);
        if (link?.condition) consider(link.condition);
        return;
      }
      default:
        return;
    }
  };

  consider(runtime.mission.goal);
  for (const link of runtime.world.links) {
    if (link.condition) consider(link.condition);
    if (link.locked && link.key) objects.add(link.key);
  }
  for (const extra of runtime.mission.extraLocks) objects.add(extra.key);

  const interactions = new Set<string>();
  let changed = true;
  while (changed) {
    changed = false;
    for (const interaction of runtime.world.interactions) {
      if (interactions.has(interaction.id) || !isActive(runtime, interaction)) continue;
      if (!touchesRelevant(interaction, objects, flags, stats)) continue;
      interactions.add(interaction.id);
      changed = true;
      for (const condition of interaction.preconditions) consider(condition);
      for (const id of Object.values(interaction.match)) {
        if (runtime.index.objects.has(id)) objects.add(id);
      }
      for (const effect of interaction.effects) collectEffect(effect, objects, flags, stats);
    }
  }
  return { objects, interactions };
}

function isActive(runtime: Runtime, interaction: Interaction): boolean {
  if (runtime.disabledInteractions.has(interaction.id)) return false;
  return interaction.alwaysActive || runtime.mission.activeInteractions.includes(interaction.id);
}

function applyOmissions(mission: Mission, options: SolveOptions | undefined): Mission {
  if (!options) return mission;
  const objects = new Set(options.omitObjects ?? []);
  const locks = new Set(options.omitLockLinks ?? []);
  const interactions = new Set(options.omitInteractions ?? []);
  if (objects.size === 0 && locks.size === 0 && interactions.size === 0) return mission;
  return {
    ...mission,
    placements: mission.placements.filter((placement) => !objects.has(placement.object)),
    extraLocks: mission.extraLocks.filter((lock) => !locks.has(lock.link)),
    activeInteractions: mission.activeInteractions.filter((id) => !interactions.has(id)),
  };
}

function touchesRelevant(
  interaction: Interaction,
  objects: Set<string>,
  flags: Set<string>,
  stats: Set<string>,
): boolean {
  return interaction.effects.some((effect) => {
    if (effect.op === "flag") return flags.has(effect.id);
    if (effect.op === "move") return objects.has(effect.object);
    if (effect.op === "stat") return stats.has(statId(effect.entity, effect.key));
    return false;
  });
}

function collectEffect(
  effect: Effect,
  objects: Set<string>,
  flags: Set<string>,
  stats: Set<string>,
): void {
  if (effect.op === "move" && !effect.object.startsWith("$")) objects.add(effect.object);
  if (effect.op === "flag" && !effect.id.startsWith("$")) flags.add(effect.id);
  if (effect.op === "stat") stats.add(statId(effect.entity, effect.key));
}

function statId(entity: EntityRef, key: string): string {
  if (entity.kind === "player") return `player:player:${key}`;
  return `${entity.kind}:${entity.id}:${key}`;
}

function labelState(runtime: Runtime, state: GameState): string {
  const room = entityName(runtime, state.room);
  const carrying = runtime.world.objects
    .filter((object) => state.loc[object.id] === "player")
    .map((object) => object.name)
    .sort();
  const flags = runtime.world.flags
    .filter((flag) => state.flags[flag.id])
    .map((flag) => flag.id)
    .sort();
  const carryingText = carrying.length > 0 ? carrying.join(", ") : "nothing";
  const flagText = flags.length > 0 ? flags.join(", ") : "no flags";
  return `${room}; carrying ${carryingText}; ${flagText}`;
}

/** Replay a solution through the same engine the player uses. */
export function replaySteps(world: World, mission: Mission, steps: readonly SolutionStep[]): GameState {
  const runtime = createRuntime(world, mission);
  let state = initialState(runtime);
  for (const step of steps) {
    const choice = availableChoices(runtime, state).find(
      (candidate) =>
        candidate.action.id === step.action && sameBinding(candidate.binding, step.binding),
    );
    if (!choice) {
      throw new DataError([`Could not replay "${step.command}" from ${state.room}.`]);
    }
    const applied = applyChoice(runtime, state, choice);
    if (!applied.ok) throw new DataError([applied.error ?? `Replay refused "${step.command}".`]);
    state = applied.state;
  }
  return state;
}

function sameBinding(left: Record<string, string>, right: Record<string, string>): boolean {
  const keys = new Set([...Object.keys(left), ...Object.keys(right)]);
  for (const key of keys) {
    if (left[key] !== right[key]) return false;
  }
  return true;
}
