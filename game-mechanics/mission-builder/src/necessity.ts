import { createRuntime, evalCondition, initialState } from "./logic";
import type { CatalogueEntry, ExtraLock, GraphNode, Mission, World } from "./model";
import { solveMission, type SolutionStep } from "./solver";
import { indexWorld } from "./world";

const MAX_REPAIRS = 24;
const MAX_GATE_ROUNDS = 4;

/** Tasks the graph claims are required. The goal and red herrings are not tasks. */
export function requiredNodes(mission: Mission): GraphNode[] {
  return mission.graph.nodes
    .filter((node) => node.kind !== "goal" && node.kind !== "decoy")
    .sort((a, b) => a.id.localeCompare(b.id) || a.summary.localeCompare(b.summary));
}

/**
 * Drop or gate anything that lets the player win without a graph task, and
 * drop decoys that shorten the route or make a required task skippable.
 * Returns null when the mission cannot be repaired.
 */
export function enforceNecessity(world: World, mission: Mission): Mission | null {
  let current = decoysHarmful(world, mission) ? stripDecoys(world, mission) : mission;
  for (let repair = 0; repair < MAX_REPAIRS; repair += 1) {
    const nodes = requiredNodes(current);
    const unnecessary = nodes.filter((node) => !isNecessary(world, current, node));
    if (unnecessary.length === 0) {
      if (decoysHarmful(world, current)) {
        current = stripDecoys(world, current);
        continue;
      }
      const solved = solveMission(world, current, { proofOnly: true });
      if (!solved.solvable || solved.reason === "search-cap") return null;
      if (!nodes.every((node) => solutionCoversNode(world, node, solved.steps))) return null;
      return finish(current);
    }
    const node = unnecessary[0] as GraphNode;
    const gated = tryGate(world, current, node);
    if (gated && isNecessary(world, gated, node)) {
      current = gated;
      continue;
    }
    const dropped = dropNode(world, current, node);
    const still = solveMission(world, dropped, { proofOnly: true });
    if (!still.solvable || still.reason === "search-cap") return null;
    current = dropped;
  }
  return null;
}

export function solutionCoversNode(world: World, node: GraphNode, steps: readonly SolutionStep[]): boolean {
  const entry = catalogueEntry(world, node);
  if (node.kind === "place" && entry?.object) {
    return steps.some((step) => Object.values(step.binding).includes(entry.object as string));
  }
  if (node.kind === "interaction" && entry?.interaction) {
    const interaction = world.interactions.find((item) => item.id === entry.interaction);
    if (!interaction) return false;
    return steps.some(
      (step) =>
        step.action === interaction.action &&
        Object.entries(interaction.match).every(([slot, id]) => step.binding[slot] === id),
    );
  }
  if (node.kind === "lock" && entry?.link) {
    const ids = lockGroupIds(world, entry.link);
    return steps.some((step) => step.binding.link !== undefined && ids.has(step.binding.link));
  }
  return false;
}

function isNecessary(world: World, mission: Mission, node: GraphNode): boolean {
  const result = solveMission(world, mission, { ...omitFor(world, node), proofOnly: true });
  return !result.solvable && result.reason !== "search-cap";
}

function omitFor(world: World, node: GraphNode): {
  omitObjects?: string[];
  omitInteractions?: string[];
  omitLockLinks?: string[];
} {
  const entry = catalogueEntry(world, node);
  if (node.kind === "place" && entry?.object) return { omitObjects: [entry.object] };
  if (node.kind === "interaction" && entry?.interaction) return { omitInteractions: [entry.interaction] };
  if (node.kind === "lock" && entry?.link) return { omitLockLinks: [...lockGroupIds(world, entry.link)] };
  return {};
}

function tryGate(world: World, mission: Mission, node: GraphNode): Mission | null {
  const entry = catalogueEntry(world, node);
  if (node.kind !== "place" || !entry?.object) return null;
  const roomId = placementRoom(mission, entry.object);
  if (!roomId) return null;
  const protect = linksToRoom(world, mission, roomId);
  let current = mission;
  for (let round = 0; round < MAX_GATE_ROUNDS; round += 1) {
    const avoided = solveMission(world, current, { omitObjects: [entry.object], proofOnly: true });
    if (!avoided.solvable) {
      const withItem = solveMission(world, current, { proofOnly: true });
      return withItem.solvable ? current : null;
    }
    const used = [
      ...new Set(avoided.steps.map((step) => step.binding.link).filter((id): id is string => Boolean(id))),
    ]
      .filter((id) => !protect.has(id) && !initiallyPassable(world, current, id))
      .sort();
    const next = addGateLocks(world, current, used, entry.object, protect);
    if (next.extraLocks.length === current.extraLocks.length) return null;
    const check = solveMission(world, next, { proofOnly: true });
    if (!check.solvable) return null;
    current = next;
  }
  return isNecessary(world, current, node) ? current : null;
}

function addGateLocks(
  world: World,
  mission: Mission,
  linkIds: readonly string[],
  key: string,
  protect: ReadonlySet<string>,
): Mission {
  const index = indexWorld(world);
  const extras = [...mission.extraLocks];
  for (const linkId of linkIds) {
    const link = index.links.get(linkId);
    if (!link) continue;
    if (link.locked && link.key && link.key !== key) continue;
    const grouped = index.linksByGroup.get(link.lockGroup) ?? [link];
    if (grouped.some((item) => protect.has(item.id))) continue;
    if (extras.some((lock) => grouped.some((item) => item.id === lock.link))) continue;
    extras.push({ link: linkId, key, consumesKey: false });
  }
  extras.sort((a, b) => a.link.localeCompare(b.link) || a.key.localeCompare(b.key));
  return { ...mission, extraLocks: extras };
}

function initiallyPassable(world: World, mission: Mission, linkId: string): boolean {
  const link = world.links.find((item) => item.id === linkId);
  if (!link) return false;
  const runtime = createRuntime(world, mission);
  const state = initialState(runtime);
  if (state.locks[link.lockGroup]) return false;
  if (link.condition && !evalCondition(link.condition, { runtime, state, binding: {} })) return false;
  return true;
}

function linksToRoom(world: World, mission: Mission, roomId: string): Set<string> {
  const runtime = createRuntime(world, mission);
  const state = initialState(runtime);
  const parent = new Map<string, string>();
  const seen = new Set<string>([state.room]);
  const queue = [state.room];
  while (queue.length > 0) {
    const room = queue.shift() as string;
    const outgoing = world.links
      .filter((link) => link.from === room)
      .sort((a, b) => a.id.localeCompare(b.id));
    for (const link of outgoing) {
      if (seen.has(link.to)) continue;
      if (state.locks[link.lockGroup]) continue;
      if (link.condition && !evalCondition(link.condition, { runtime, state, binding: {} })) continue;
      seen.add(link.to);
      parent.set(link.to, link.id);
      queue.push(link.to);
    }
  }
  const keep = new Set<string>();
  let cursor: string | undefined = roomId;
  const guard = new Set<string>();
  while (cursor && cursor !== state.room && !guard.has(cursor)) {
    guard.add(cursor);
    const linkId = parent.get(cursor);
    if (!linkId) break;
    keep.add(linkId);
    const link = world.links.find((item) => item.id === linkId);
    cursor = link?.from;
  }
  return keep;
}

function dropNode(world: World, mission: Mission, node: GraphNode): Mission {
  const entry = catalogueEntry(world, node);
  let placements = mission.placements;
  let activeInteractions = mission.activeInteractions;
  let extraLocks = mission.extraLocks;
  if (entry?.kind === "place-object" && entry.object) {
    placements = placements.filter((placement) => !(placement.object === entry.object && placement.role === "required"));
  }
  if (entry?.kind === "activate-interaction" && entry.interaction) {
    activeInteractions = activeInteractions.filter((id) => id !== entry.interaction);
  }
  if (entry?.kind === "lock-link" && entry.link) {
    const ids = lockGroupIds(world, entry.link);
    extraLocks = extraLocks.filter((lock) => !ids.has(lock.link));
  }
  return tidy({
    ...mission,
    placements,
    activeInteractions,
    extraLocks,
    graph: {
      nodes: mission.graph.nodes.filter((item) => item.id !== node.id),
      edges: mission.graph.edges.filter((edge) => edge.from !== node.id && edge.to !== node.id),
    },
  });
}

function decoysHarmful(world: World, mission: Mission): boolean {
  if (!hasDecoy(mission)) return false;
  const baseline = stripDecoys(world, mission);
  const withDecoys = solveMission(world, mission, { proofOnly: true });
  const without = solveMission(world, baseline, { proofOnly: true });
  if (!without.solvable || without.reason === "search-cap") return true;
  if (!withDecoys.solvable || withDecoys.reason === "search-cap") return true;
  if ((withDecoys.shortestTurns ?? 0) < (without.shortestTurns ?? 0)) return true;
  for (const node of requiredNodes(baseline)) {
    const neededWithout = isNecessary(world, baseline, node);
    const neededWith = isNecessary(world, mission, node);
    if (neededWithout && !neededWith) return true;
  }
  return false;
}

function hasDecoy(mission: Mission): boolean {
  return mission.decoyCount > 0 || mission.placements.some((placement) => placement.role === "decoy") || mission.graph.nodes.some((node) => node.kind === "decoy");
}

function stripDecoys(world: World, mission: Mission): Mission {
  const decoyNodes = new Set(mission.graph.nodes.filter((node) => node.kind === "decoy").map((node) => node.id));
  return tidy({
    ...mission,
    placements: mission.placements.filter((placement) => placement.role !== "decoy"),
    extraLocks: mission.extraLocks.filter((lock) => !isDecoyLock(world, mission, lock)),
    decoyCount: 0,
    graph: {
      nodes: mission.graph.nodes.filter((node) => node.kind !== "decoy"),
      edges: mission.graph.edges.filter((edge) => !decoyNodes.has(edge.from) && !decoyNodes.has(edge.to)),
    },
  });
}

function isDecoyLock(world: World, mission: Mission, lock: ExtraLock): boolean {
  const placement = mission.placements.find((item) => item.object === lock.key);
  if (placement?.role === "decoy") return true;
  return mission.graph.nodes.some((node) => {
    if (node.kind !== "decoy") return false;
    const entry = catalogueEntry(world, node);
    return entry?.kind === "lock-link" && entry.link === lock.link;
  });
}

function catalogueEntry(world: World, node: GraphNode): CatalogueEntry | undefined {
  if (!node.catalogueEntry) return undefined;
  return world.catalogue.find((entry) => entry.id === node.catalogueEntry);
}

function lockGroupIds(world: World, linkId: string): Set<string> {
  const link = world.links.find((item) => item.id === linkId);
  if (!link) return new Set([linkId]);
  return new Set(world.links.filter((item) => item.lockGroup === link.lockGroup).map((item) => item.id));
}

function placementRoom(mission: Mission, objectId: string): string | null {
  const placement = mission.placements.find((item) => item.object === objectId && item.role === "required");
  if (!placement || placement.location.kind !== "room") return null;
  return placement.location.id;
}

/** One warning when the mission keeps fewer decoys than settings asked for. */
export function decoyShortfallWarning(requested: number, placed: number): string {
  return `Placed ${placed} of ${requested} requested decoys. The others would open a shortcut, or there was nowhere safe to put them.`;
}

function finish(mission: Mission): Mission {
  const tidied = tidy(mission);
  const requested = tidied.settings.decoys;
  const placed = tidied.decoyCount;
  const warnings = tidied.warnings.filter((warning) => !warning.startsWith("Placed "));
  if (placed < requested) warnings.push(decoyShortfallWarning(requested, placed));
  return { ...tidied, warnings };
}

function tidy(mission: Mission): Mission {
  return {
    ...mission,
    placements: [...mission.placements].sort((a, b) => a.object.localeCompare(b.object) || a.role.localeCompare(b.role)),
    activeInteractions: [...mission.activeInteractions].sort(),
    extraLocks: [...mission.extraLocks].sort((a, b) => a.link.localeCompare(b.link) || a.key.localeCompare(b.key)),
    graph: {
      nodes: mission.graph.nodes,
      edges: [...mission.graph.edges].sort((a, b) => a.from.localeCompare(b.from) || a.to.localeCompare(b.to)),
    },
  };
}
