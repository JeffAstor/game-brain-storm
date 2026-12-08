import { shuffle } from "../../shared/src/rng";
import { mulberry32 } from "../../shared/src/rng";
import { DataError } from "./errors";
import { describeCondition, factKey } from "./logic";
import {
  SettingsSchema,
  type CatalogueEntry,
  type Cmp,
  type Condition,
  type Effect,
  type ExtraLock,
  type GraphEdge,
  type GraphNode,
  type Interaction,
  type Link,
  type Mission,
  type Place,
  type Placement,
  type Settings,
  type World,
} from "./model";
import { enforceNecessity } from "./necessity";
import { indexWorld, saveMission, validateMission } from "./world";

interface Plan {
  placements: Placement[];
  active: string[];
  extraLocks: ExtraLock[];
  obtained: Set<string>;
  consumed: Set<string>;
  usedObjects: Set<string>;
  maps: Set<string>;
  nodes: GraphNode[];
  edges: GraphEdge[];
  factNode: Map<string, string>;
  criticalLinks: Set<string>;
  seq: number;
  decoyCount: number;
}

interface PathChoice {
  rooms: string[];
  links: Link[];
}

const MAX_ATTEMPTS = 6;

/**
 * Build a mission backwards from the goal. The world map is taken as given;
 * only catalogue content (placements, trades, locks, triggers) is added.
 * The same seed, settings, and world always produce the same mission.
 * Every task left in the graph is necessary: the goal is unreachable without it.
 */
export function generateMission(
  world: World,
  overrides: Partial<Settings> = {},
  today = new Date().toISOString().slice(0, 10),
): Mission {
  const requested = SettingsSchema.parse({ ...world.settings, ...overrides });
  let lastError: DataError | null = null;
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    const seed = attempt === 0 ? requested.seed : mixSeed(requested.seed, attempt);
    try {
      const built = buildMission(world, { ...requested, seed }, today);
      const published: Mission = {
        ...built,
        id: missionId(world.goal.id, requested),
        seed: requested.seed,
        settings: requested,
      };
      const fixed = enforceNecessity(world, published);
      if (!fixed) continue;
      const errors = validateMission(world, fixed);
      if (errors.length > 0) {
        lastError = new DataError(errors);
        continue;
      }
      return fixed;
    } catch (error) {
      if (error instanceof DataError) {
        lastError = error;
        continue;
      }
      throw error;
    }
  }
  throw (
    lastError ??
    new DataError([
      "Could not build a mission in which every task is necessary.",
      "Try a different seed, a greater depth, or more maps.",
    ])
  );
}

function mixSeed(seed: number, attempt: number): number {
  return (Math.imul(seed ^ Math.imul(attempt, 0x9e3779b1), 0x85ebca6b) + attempt) >>> 0;
}

function buildMission(
  world: World,
  overrides: Partial<Settings>,
  today: string,
): Mission {
  const settings = SettingsSchema.parse({ ...world.settings, ...overrides });
  const index = indexWorld(world);
  const rng = mulberry32(settings.seed);
  const startRoom = world.player.startRoom;
  const startMap = index.rooms.get(startRoom)?.mapId;
  if (!startMap) {
    throw new DataError([`Player start room "${startRoom}" does not exist.`]);
  }

  let plan: Plan = {
    placements: [],
    active: [],
    extraLocks: [],
    obtained: new Set<string>(),
    consumed: new Set<string>(),
    usedObjects: new Set<string>(),
    maps: new Set<string>([startMap]),
    nodes: [],
    edges: [],
    factNode: new Map<string, string>(),
    criticalLinks: new Set<string>(),
    seq: 0,
    decoyCount: 0,
  };

  const producers = new Map<string, CatalogueEntry[]>();
  for (const entry of [...world.catalogue].sort((a, b) => a.id.localeCompare(b.id))) {
    if (entry.role === "decoy") continue;
    const key = factKey(entry.produces);
    const list = producers.get(key) ?? [];
    list.push(entry);
    producers.set(key, list);
  }

  const snapshot = (): Plan => structuredClone(plan);
  const restore = (snap: Plan): void => {
    plan = structuredClone(snap);
  };
  const nextId = (): string => {
    plan.seq += 1;
    return `n${String(plan.seq).padStart(2, "0")}`;
  };
  const addEdge = (from: string, to: string): void => {
    if (!from || !to || from === to) return;
    if (plan.edges.some((edge) => edge.from === from && edge.to === to)) return;
    plan.edges.push({ from, to });
  };

  const locationOf = (objectId: string): Place => {
    const placement = [...plan.placements].reverse().find((item) => item.object === objectId);
    if (placement) return placement.location;
    return index.objects.get(objectId)?.location ?? { kind: "nowhere" };
  };

  const initialStat = (entity: Condition & { op: "stat" }): number => {
    if (entity.entity.kind === "player") return world.player.stats[entity.key] ?? 0;
    const table =
      entity.entity.kind === "npc"
        ? index.npcs.get(entity.entity.id)?.stats
        : entity.entity.kind === "object"
          ? index.objects.get(entity.entity.id)?.stats
          : entity.entity.kind === "link"
            ? index.links.get(entity.entity.id)?.stats
            : entity.entity.kind === "map"
              ? index.maps.get(entity.entity.id)?.stats
              : index.rooms.get(entity.entity.id)?.stats;
    return table?.[entity.key] ?? 0;
  };

  const flagOn = (id: string): boolean => {
    if (plan.obtained.has(factKey({ op: "flag", id, set: true }))) return true;
    return index.flags.get(id)?.initiallySet === true;
  };

  const isPlanLocked = (link: Link): boolean => {
    if (link.locked) return true;
    return plan.extraLocks.some((extra) => {
      if (extra.link === link.id) return true;
      return index.links.get(extra.link)?.lockGroup === link.lockGroup;
    });
  };

  const planKey = (link: Link): string | null => {
    const extra = plan.extraLocks.find((item) => {
      if (item.link === link.id) return true;
      return index.links.get(item.link)?.lockGroup === link.lockGroup;
    });
    return extra ? extra.key : link.key;
  };

  const planHolds = (condition: Condition): boolean => {
    switch (condition.op) {
      case "true":
        return true;
      case "has":
        return plan.obtained.has(factKey(condition));
      case "access":
        return plan.obtained.has(factKey(condition));
      case "in":
        return planHolds({ op: "access", room: condition.room });
      case "at":
        return (
          plan.obtained.has(factKey(condition)) ||
          samePlace(locationOf(condition.object), condition.place)
        );
      case "flag":
        return flagOn(condition.id) === condition.set;
      case "stat":
        return (
          plan.obtained.has(factKey(condition)) ||
          compare(initialStat(condition), condition.cmp, condition.value)
        );
      case "all":
        return condition.of.every((child) => planHolds(child));
      case "any":
        return condition.of.some((child) => planHolds(child));
      case "not":
        return !planHolds(condition.of);
      case "link-condition": {
        const link = index.links.get(condition.link);
        if (!link?.condition) return true;
        return planHolds(link.condition);
      }
      case "link-open": {
        const link = index.links.get(condition.link);
        if (!link) return false;
        if (plan.obtained.has(factKey(condition))) return true;
        const locked = isPlanLocked(link);
        const conditionHolds = !link.condition || planHolds(link.condition);
        if (!locked && conditionHolds) return true;
        const key = planKey(link);
        return Boolean(
          locked &&
            key &&
            planHolds({ op: "has", item: key }) &&
            planHolds({ op: "access", room: link.from }) &&
            conditionHolds,
        );
      }
      default: {
        const never: never = condition;
        return Boolean(never);
      }
    }
  };

  const canTraverse = (link: Link): boolean => {
    if (isPlanLocked(link)) {
      const key = planKey(link);
      if (!key || !planHolds({ op: "has", item: key })) return false;
    }
    if (link.condition && !planHolds(link.condition)) return false;
    return true;
  };

  const reachableNow = (): { rooms: Set<string>; linkIds: Set<string>; parent: Map<string, string> } => {
    const rooms = new Set<string>([startRoom]);
    const linkIds = new Set<string>();
    const parent = new Map<string, string>();
    const queue = [startRoom];
    while (queue.length > 0) {
      const room = queue.shift() as string;
      const outgoing = [...(index.linksFrom.get(room) ?? [])].sort((a, b) =>
        a.id.localeCompare(b.id),
      );
      for (const link of outgoing) {
        if (rooms.has(link.to) || !canTraverse(link)) continue;
        rooms.add(link.to);
        linkIds.add(link.id);
        parent.set(link.to, link.id);
        queue.push(link.to);
      }
    }
    return { rooms, linkIds, parent };
  };

  const refreshAccess = (): void => {
    for (const room of reachableNow().rooms) {
      plan.obtained.add(factKey({ op: "access", room }));
    }
  };

  const seedStart = (): void => {
    for (const flag of world.flags) {
      if (flag.initiallySet) plan.obtained.add(factKey({ op: "flag", id: flag.id, set: true }));
    }
    for (let guard = 0; guard < 8; guard += 1) {
      const before = plan.obtained.size;
      refreshAccess();
      for (const object of world.objects) {
        if (!object.obtainable) continue;
        const place = object.location;
        const inReach =
          place.kind === "player" ||
          (place.kind === "room" && plan.obtained.has(factKey({ op: "access", room: place.id })));
        if (!inReach) continue;
        plan.obtained.add(factKey({ op: "has", item: object.id }));
        plan.obtained.add(factKey({ op: "at", object: object.id, place }));
      }
      if (plan.obtained.size === before) break;
    }
  };

  seedStart();
  const freeLinks = reachableNow().linkIds;
  const freeRooms = [...reachableNow().rooms].sort();

  const distancesTo = (target: string): Map<string, number> => {
    const reverse = new Map<string, string[]>();
    for (const link of world.links) {
      const list = reverse.get(link.to) ?? [];
      list.push(link.from);
      reverse.set(link.to, list);
    }
    const distance = new Map<string, number>([[target, 0]]);
    const queue = [target];
    while (queue.length > 0) {
      const room = queue.shift() as string;
      const next = distance.get(room) as number;
      for (const previous of [...(reverse.get(room) ?? [])].sort()) {
        if (distance.has(previous)) continue;
        distance.set(previous, next + 1);
        queue.push(previous);
      }
    }
    return distance;
  };

  const closerPaths = (target: string): PathChoice[] => {
    const distance = distancesTo(target);
    if (!distance.has(startRoom)) return [];
    const results: PathChoice[] = [];
    const walk = (room: string, rooms: string[], links: Link[]) => {
      if (results.length >= 12) return;
      if (room === target) {
        results.push({ rooms: [...rooms], links: [...links] });
        return;
      }
      const outgoing = [...(index.linksFrom.get(room) ?? [])].sort((a, b) =>
        a.id.localeCompare(b.id),
      );
      for (const link of outgoing) {
        if (rooms.includes(link.to)) continue;
        const fromDistance = distance.get(room);
        const toDistance = distance.get(link.to);
        if (fromDistance === undefined || toDistance === undefined) continue;
        if (toDistance !== fromDistance - 1) continue;
        rooms.push(link.to);
        links.push(link);
        walk(link.to, rooms, links);
        rooms.pop();
        links.pop();
      }
    };
    walk(startRoom, [startRoom], []);
    return results;
  };

  const unmetAtoms = (condition: Condition): Condition[] => {
    if (planHolds(condition)) return [];
    switch (condition.op) {
      case "all":
        return condition.of.flatMap((child) => unmetAtoms(child));
      case "any":
      case "not":
        return [condition];
      case "true":
        return [];
      case "in":
        return [{ op: "access", room: condition.room }];
      default:
        return [condition];
    }
  };

  const pathNeeds = (links: readonly Link[]): Condition[] | null => {
    const needs: Condition[] = [];
    for (const link of links) {
      if (isPlanLocked(link)) {
        const key = planKey(link);
        if (!key) return null;
        if (!planHolds({ op: "has", item: key })) needs.push({ op: "has", item: key });
      }
      if (link.condition) needs.push(...unmetAtoms(link.condition));
    }
    const seen = new Set<string>();
    return needs.filter((need) => {
      const key = factKey(need);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };

  const mapsFit = (rooms: readonly string[]): boolean => {
    const maps = new Set(plan.maps);
    for (const roomId of rooms) {
      const mapId = index.rooms.get(roomId)?.mapId;
      if (!mapId) return false;
      maps.add(mapId);
      if (maps.size > settings.mapsSpanned) return false;
    }
    return true;
  };

  const markPath = (roomId: string): void => {
    const { parent } = reachableNow();
    let cursor: string | undefined = roomId;
    const guard = new Set<string>();
    while (cursor && cursor !== startRoom && !guard.has(cursor)) {
      guard.add(cursor);
      const linkId = parent.get(cursor);
      if (!linkId) break;
      plan.criticalLinks.add(linkId);
      cursor = index.links.get(linkId)?.from;
    }
  };

  const deriveAtoms = (condition: Condition): Condition[] => {
    if (planHolds(condition)) return [];
    switch (condition.op) {
      case "true":
        return [];
      case "all":
        return condition.of.flatMap((child) => deriveAtoms(child));
      case "any":
      case "not":
        return [condition];
      case "in":
        return planHolds({ op: "access", room: condition.room })
          ? []
          : [{ op: "access", room: condition.room }];
      default:
        return [condition];
    }
  };

  const interactionOf = (entry: CatalogueEntry): Interaction | undefined =>
    entry.interaction ? index.interactions.get(entry.interaction) : undefined;

  const effectObjects = (effects: readonly Effect[], toKind: Place["kind"]): string[] => {
    const ids: string[] = [];
    for (const effect of effects) {
      if (effect.op === "move" && effect.to.kind === toKind && !effect.object.startsWith("$")) {
        ids.push(effect.object);
      }
    }
    return ids;
  };

  const derivedConsumes = (entry: CatalogueEntry): string[] => {
    const ids = new Set(entry.consumes);
    const interaction = interactionOf(entry);
    if (interaction) {
      for (const id of effectObjects(interaction.effects, "nowhere")) ids.add(id);
      for (const id of effectObjects(interaction.effects, "npc")) ids.add(id);
    }
    return [...ids];
  };

  const grantedObjects = (entry: CatalogueEntry): string[] => {
    if (entry.kind === "place-object" && entry.object) return [entry.object];
    const interaction = interactionOf(entry);
    if (!interaction) return [];
    return effectObjects(interaction.effects, "player");
  };

  const entryIntros = (entry: CatalogueEntry): Condition[] => {
    if (entry.introduces && entry.introduces.length > 0) return entry.introduces;
    if (entry.kind === "activate-interaction") {
      const interaction = interactionOf(entry);
      if (!interaction) return [];
      return interaction.preconditions.flatMap((condition) => deriveAtoms(condition));
    }
    if (entry.kind === "lock-link" && entry.link && entry.key) {
      const link = index.links.get(entry.link);
      return link
        ? [
            { op: "has", item: entry.key },
            { op: "access", room: link.from },
          ]
        : [{ op: "has", item: entry.key }];
    }
    return [];
  };

  const chooseRoom = (entry: CatalogueEntry): string | null => {
    if (entry.placement === "fixed") {
      const rooms = entry.rooms ?? [];
      if (rooms.length === 0) return null;
      return seededOrder(rooms, rng, (id) => id)[0] ?? null;
    }
    let allowed = [...reachableNow().rooms]
      .map((id) => index.rooms.get(id))
      .filter((room): room is NonNullable<typeof room> => Boolean(room))
      .filter((room) => {
        const maps = new Set(plan.maps);
        maps.add(room.mapId);
        return maps.size <= settings.mapsSpanned;
      });
    if (plan.maps.size >= settings.mapsSpanned) {
      allowed = allowed.filter((room) => plan.maps.has(room.mapId));
    }
    if (plan.maps.size < settings.mapsSpanned) {
      const fresh = allowed.filter((room) => !plan.maps.has(room.mapId));
      if (fresh.length > 0) allowed = fresh;
    }
    if (allowed.length === 0) return null;
    return seededOrder(allowed, rng, (room) => room.id)[0]?.id ?? null;
  };

  function satisfyAccess(
    room: string,
    budget: number,
    parentId: string | null,
    stack: Set<string>,
  ): boolean {
    const access: Condition = { op: "access", room };
    if (planHolds(access)) return true;
    const key = factKey(access);
    if (stack.has(key)) return false;
    const nextStack = new Set(stack);
    nextStack.add(key);
    const paths = seededOrder(closerPaths(room), rng, (path) => path.links.map((link) => link.id).join(","));
    for (const path of paths) {
      if (!mapsFit(path.rooms)) continue;
      const needs = pathNeeds(path.links);
      if (!needs) continue;
      if (needs.some((need) => nextStack.has(factKey(need)))) continue;
      const snap = snapshot();
      let ok = true;
      for (const need of seededOrder(needs, rng, (item) => factKey(item))) {
        if (!satisfy(need, budget, parentId, nextStack)) {
          ok = false;
          break;
        }
      }
      if (ok) {
        refreshAccess();
        if (planHolds(access)) {
          for (const roomId of path.rooms) {
            const mapId = index.rooms.get(roomId)?.mapId;
            if (mapId) plan.maps.add(mapId);
          }
          for (const link of path.links) plan.criticalLinks.add(link.id);
          refreshAccess();
          return true;
        }
      }
      restore(snap);
    }
    return false;
  }

  function tryEntry(
    entry: CatalogueEntry,
    budget: number,
    parentId: string | null,
    stack: Set<string>,
  ): boolean {
    if (entry.role === "decoy") return false;
    if (entry.difficulty > budget) return false;
    const consumes = derivedConsumes(entry);
    if (consumes.some((id) => plan.consumed.has(id))) return false;
    if (entry.kind === "place-object" && entry.object && plan.usedObjects.has(entry.object)) return false;
    if (grantedObjects(entry).some((id) => plan.usedObjects.has(id))) return false;
    const snap = snapshot();
    const nodeId = nextId();
    const childBudget = budget - entry.difficulty;
    const childStack = new Set(stack);
    childStack.add(factKey(entry.produces));

    let roomId: string | null = null;
    if (entry.kind === "place-object") {
      roomId = chooseRoom(entry);
      if (!roomId) {
        restore(snap);
        return false;
      }
    }

    const intros = seededOrder(
      entryIntros(entry).filter((condition) => !planHolds(condition)),
      rng,
      (condition) => factKey(condition),
    );
    for (const intro of intros) {
      if (!satisfy(intro, childBudget, nodeId, childStack)) {
        restore(snap);
        return false;
      }
    }

    if (entry.kind === "place-object" && entry.object && roomId) {
      plan.placements.push({
        object: entry.object,
        location: { kind: "room", id: roomId },
        role: "required",
      });
      plan.usedObjects.add(entry.object);
      const mapId = index.rooms.get(roomId)?.mapId;
      if (mapId) plan.maps.add(mapId);
      plan.obtained.add(factKey({ op: "has", item: entry.object }));
      plan.obtained.add(
        factKey({ op: "at", object: entry.object, place: { kind: "room", id: roomId } }),
      );
      markPath(roomId);
    }
    if (entry.kind === "activate-interaction" && entry.interaction) {
      const interaction = index.interactions.get(entry.interaction);
      if (interaction && !interaction.alwaysActive && !plan.active.includes(interaction.id)) {
        plan.active.push(interaction.id);
      }
      for (const id of grantedObjects(entry)) plan.usedObjects.add(id);
    }
    if (entry.kind === "lock-link" && entry.link && entry.key && entry.consumesKey !== undefined) {
      plan.extraLocks.push({ link: entry.link, key: entry.key, consumesKey: entry.consumesKey });
      plan.usedObjects.add(entry.key);
    }
    for (const id of consumes) plan.consumed.add(id);
    plan.obtained.add(factKey(entry.produces));
    refreshAccess();

    const summary =
      entry.kind === "place-object" && entry.object && roomId
        ? `Place the ${nameOf(entry.object)} in ${nameOf(roomId)}.`
        : entry.summary;
    plan.nodes.push({
      id: nodeId,
      kind:
        entry.kind === "place-object"
          ? "place"
          : entry.kind === "lock-link"
            ? "lock"
            : "interaction",
      summary,
      produces: describeCondition(entry.produces),
      catalogueEntry: entry.id,
    });
    plan.factNode.set(factKey(entry.produces), nodeId);
    if (parentId) addEdge(nodeId, parentId);
    if (roomId) {
      for (const dependency of accessDependencies(roomId)) {
        const dependencyNode = plan.factNode.get(dependency);
        if (dependencyNode) addEdge(dependencyNode, nodeId);
      }
    }
    return true;
  }

  function accessDependencies(roomId: string): string[] {
    const { parent } = reachableNow();
    const keys: string[] = [];
    let cursor: string | undefined = roomId;
    const guard = new Set<string>();
    while (cursor && cursor !== startRoom && !guard.has(cursor)) {
      guard.add(cursor);
      const linkId = parent.get(cursor);
      if (!linkId) break;
      const link = index.links.get(linkId);
      if (!link) break;
      if (isPlanLocked(link)) {
        const key = planKey(link);
        if (key) keys.push(factKey({ op: "has", item: key }));
      }
      if (link.condition) {
        for (const atom of unmetAtomsBaseline(link.condition)) keys.push(factKey(atom));
      }
      cursor = link.from;
    }
    return keys;
  }

  /** Atoms of a link condition that were not true before the plan obtained anything. */
  function unmetAtomsBaseline(condition: Condition): Condition[] {
    if (condition.op === "all") return condition.of.flatMap((child) => unmetAtomsBaseline(child));
    if (condition.op === "has" || condition.op === "flag" || condition.op === "stat" || condition.op === "at") {
      return [condition];
    }
    return [];
  }

  function satisfy(
    condition: Condition,
    budget: number,
    parentId: string | null,
    stack: Set<string>,
  ): boolean {
    const key = factKey(condition);
    if (planHolds(condition)) {
      const existing = plan.factNode.get(key);
      if (existing && parentId) addEdge(existing, parentId);
      return true;
    }
    if (stack.has(key)) return false;
    if (condition.op === "all") {
      for (const child of seededOrder(condition.of, rng, (item) => factKey(item))) {
        if (!satisfy(child, budget, parentId, stack)) return false;
      }
      return true;
    }
    if (condition.op === "any") {
      for (const child of seededOrder(condition.of, rng, (item) => factKey(item))) {
        const snap = snapshot();
        if (satisfy(child, budget, parentId, stack)) return true;
        restore(snap);
      }
      return false;
    }
    if (condition.op === "access" || condition.op === "in") {
      return satisfyAccess(condition.room, budget, parentId, stack);
    }
    if (condition.op === "true") return true;
    if (condition.op === "not") return false;
    if (condition.op === "link-condition") {
      const link = index.links.get(condition.link);
      if (!link?.condition) return true;
      return satisfy(link.condition, budget, parentId, stack);
    }

    const nextStack = new Set(stack);
    nextStack.add(key);
    const entries = producers.get(key) ?? [];
    for (const entry of seededOrder(entries, rng, (item) => item.id)) {
      const snap = snapshot();
      if (tryEntry(entry, budget, parentId, nextStack)) return true;
      restore(snap);
    }
    return false;
  }

  function nameOf(id: string): string {
    return (
      index.objects.get(id)?.name ??
      index.rooms.get(id)?.name ??
      index.npcs.get(id)?.name ??
      index.links.get(id)?.name ??
      id
    );
  }

  plan.nodes.push({
    id: "goal",
    kind: "goal",
    summary: world.goal.summary,
    produces: describeCondition(world.goal.condition),
    catalogueEntry: null,
  });

  if (!satisfy(world.goal.condition, settings.depth, "goal", new Set())) {
    throw new DataError([
      `Could not build a mission for "${world.goal.summary}" with depth ${settings.depth}, branching ${settings.branching} and ${settings.mapsSpanned} map(s).`,
      "Raise depth or the number of maps spanned, or add catalogue entries that produce the missing facts.",
    ]);
  }

  const extras: Condition[] = [];
  const branches = seededOrder(
    world.catalogue.filter((entry) => entry.role === "branch"),
    rng,
    (entry) => entry.id,
  );
  for (const branch of branches) {
    if (extras.length >= settings.branching - 1) break;
    if (planHolds(branch.produces)) continue;
    const snap = snapshot();
    if (tryEntry(branch, settings.depth, "goal", new Set())) {
      extras.push(branch.produces);
    } else {
      restore(snap);
    }
  }
  if (extras.length < settings.branching - 1) {
    throw new DataError([
      `Could only add ${extras.length} parallel branch(es); settings asked for ${settings.branching - 1}.`,
      "Increase depth so the extra branches fit, or add more branch entries to the catalogue.",
    ]);
  }

  const forbidden = new Set<string>([...freeLinks, ...plan.criticalLinks]);
  let decoysApplied = 0;
  if (settings.decoys > 0) {
    const locks = seededOrder(
      world.catalogue.filter((entry) => entry.role === "decoy" && entry.kind === "lock-link"),
      rng,
      (entry) => entry.id,
    );
    for (const entry of locks) {
      if (!entry.link || !entry.key || entry.consumesKey === undefined) continue;
      if (plan.usedObjects.has(entry.key)) continue;
      const link = index.links.get(entry.link);
      if (!link) continue;
      const group = index.linksByGroup.get(link.lockGroup) ?? [link];
      if (group.some((item) => forbidden.has(item.id))) continue;
      const roomId = seededOrder(freeRooms, rng, (id) => id)[0];
      if (!roomId) continue;
      plan.extraLocks.push({ link: entry.link, key: entry.key, consumesKey: entry.consumesKey });
      plan.placements.push({
        object: entry.key,
        location: { kind: "room", id: roomId },
        role: "decoy",
      });
      plan.usedObjects.add(entry.key);
      plan.nodes.push({
        id: nextId(),
        kind: "decoy",
        summary: `${entry.summary} The ${nameOf(entry.key)} is in ${nameOf(roomId)}.`,
        produces: describeCondition(entry.produces),
        catalogueEntry: entry.id,
      });
      decoysApplied += 1;
      break;
    }
  }
  const pool = seededOrder(
    settings.decoyPool.filter((id) => !plan.usedObjects.has(id)),
    rng,
    (id) => id,
  );
  for (const objectId of pool) {
    if (decoysApplied >= settings.decoys) break;
    const roomId = seededOrder(freeRooms, rng, (id) => id)[0];
    if (!roomId) break;
    const entry = world.catalogue.find(
      (item) => item.role === "decoy" && item.kind === "place-object" && item.object === objectId,
    );
    plan.placements.push({
      object: objectId,
      location: { kind: "room", id: roomId },
      role: "decoy",
    });
    plan.usedObjects.add(objectId);
    plan.nodes.push({
      id: nextId(),
      kind: "decoy",
      summary: entry?.summary
        ? `${entry.summary} It is in ${nameOf(roomId)}.`
        : `Leave the ${nameOf(objectId)} in ${nameOf(roomId)} as a red herring.`,
      produces: describeCondition({ op: "has", item: objectId }),
      catalogueEntry: entry?.id ?? null,
    });
    decoysApplied += 1;
  }
  if (decoysApplied < settings.decoys) {
    throw new DataError([
      `Could only place ${decoysApplied} decoy(s); settings asked for ${settings.decoys}.`,
    ]);
  }
  plan.decoyCount = decoysApplied;

  const goal: Condition =
    extras.length === 0 ? world.goal.condition : { op: "all", of: [world.goal.condition, ...extras] };
  const goalNode = plan.nodes.find((node) => node.id === "goal");
  if (goalNode) {
    goalNode.produces = describeCondition(goal);
    if (extras.length > 0) {
      goalNode.summary = `${world.goal.summary} Parallel steps must be finished as well.`;
    }
  }

  const mission: Mission = {
    id: missionId(world.goal.id, settings),
    seed: settings.seed,
    generatedOn: today,
    timeLimit: settings.timeLimit,
    settings,
    goal,
    goalSummary: world.goal.summary,
    placements: [...plan.placements].sort((a, b) => a.object.localeCompare(b.object)),
    activeInteractions: [...plan.active].sort(),
    extraLocks: [...plan.extraLocks].sort((a, b) => a.link.localeCompare(b.link)),
    decoyCount: plan.decoyCount,
    graph: {
      nodes: plan.nodes,
      edges: [...plan.edges].sort(
        (a, b) => a.from.localeCompare(b.from) || a.to.localeCompare(b.to),
      ),
    },
  };
  const errors = validateMission(world, mission);
  if (errors.length > 0) throw new DataError(errors);
  return mission;
}

export function missionId(goalId: string, settings: Settings): string {
  const limit = settings.timeLimit === null ? "none" : String(settings.timeLimit);
  return `${goalId}-s${settings.seed}-d${settings.depth}-b${settings.branching}-m${settings.mapsSpanned}-y${settings.decoys}-t${limit}`;
}

export function writeMission(filePath: string, mission: Mission): void {
  saveMission(filePath, mission);
}

function seededOrder<T>(items: readonly T[], rng: () => number, key: (item: T) => string): T[] {
  const sorted = [...items].sort((a, b) => key(a).localeCompare(key(b)) || 0);
  return shuffle(sorted, rng);
}

function samePlace(left: Place, right: Place): boolean {
  if (left.kind !== right.kind) return false;
  if (left.kind === "room" && right.kind === "room") return left.id === right.id;
  if (left.kind === "npc" && right.kind === "npc") return left.id === right.id;
  return true;
}

function compare(left: number, cmp: Cmp, right: number): boolean {
  switch (cmp) {
    case "eq":
      return left === right;
    case "neq":
      return left !== right;
    case "gt":
      return left > right;
    case "gte":
      return left >= right;
    case "lt":
      return left < right;
    case "lte":
      return left <= right;
    default: {
      const never: never = cmp;
      return Boolean(never);
    }
  }
}
