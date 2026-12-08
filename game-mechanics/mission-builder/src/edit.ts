import { z } from "zod";
import { isId } from "../../shared/src/ids";
import { DataError } from "./errors";
import {
  ActionSchema,
  CatalogueEntrySchema,
  FlagSchema,
  GoalSchema,
  InteractionSchema,
  LinkSchema,
  MapSchema,
  NpcSchema,
  ObjectSchema,
  PlayerSchema,
  RoomSchema,
  SettingsSchema,
  formatZodError,
  type GameObject,
  type Link,
  type MapEntity,
  type Npc,
  type Room,
  type World,
} from "./model";
import { validateWorld } from "./world";

export const ENTITY_TYPES = [
  "map",
  "room",
  "link",
  "npc",
  "object",
  "player",
  "flag",
  "action",
  "interaction",
  "catalogue",
  "settings",
  "goal",
  "stat",
] as const;

export type EntityType = (typeof ENTITY_TYPES)[number];

const PLURALS: Record<string, EntityType> = {
  map: "map",
  maps: "map",
  room: "room",
  rooms: "room",
  link: "link",
  links: "link",
  npc: "npc",
  npcs: "npc",
  object: "object",
  objects: "object",
  player: "player",
  flag: "flag",
  flags: "flag",
  action: "action",
  actions: "action",
  interaction: "interaction",
  interactions: "interaction",
  catalogue: "catalogue",
  "catalogue-entry": "catalogue",
  "catalogue-entries": "catalogue",
  settings: "settings",
  setting: "settings",
  goal: "goal",
  goals: "goal",
  stat: "stat",
  stats: "stat",
};

export type Edit =
  | { op: "add"; type: EntityType; id: string; value: unknown }
  | { op: "set"; type: EntityType; id: string; field: string; value: unknown }
  | { op: "remove"; type: EntityType; id: string };

export function normaliseType(raw: string): EntityType {
  const type = PLURALS[raw];
  if (!type) {
    throw new DataError([
      `Unrecognised entity type "${raw}". Expected one of: ${ENTITY_TYPES.join(", ")}.`,
    ]);
  }
  return type;
}

export function emptyWorld(): World {
  return {
    maps: [],
    rooms: [],
    links: [],
    npcs: [],
    objects: [],
    player: {
      id: "player",
      name: "you",
      description: "The player.",
      startRoom: "unset",
      stats: {},
    },
    flags: [],
    actions: [],
    interactions: [],
    catalogue: [],
    settings: {
      seed: 1,
      timeLimit: null,
      depth: 1,
      branching: 1,
      mapsSpanned: 1,
      decoys: 0,
      decoyPool: [],
    },
    goal: {
      id: "goal",
      summary: "Unset goal.",
      condition: { op: "true" },
    },
  };
}

export function applyEdit(world: World, edit: Edit, options?: { validate?: boolean }): void {
  switch (edit.op) {
    case "add":
      addEntity(world, edit.type, edit.id, edit.value);
      break;
    case "set":
      setEntity(world, edit.type, edit.id, edit.field, edit.value);
      break;
    case "remove":
      removeEntity(world, edit.type, edit.id);
      break;
    default: {
      const never: never = edit;
      throw new DataError([`Unknown edit ${JSON.stringify(never)}`]);
    }
  }
  if (options?.validate !== false) {
    const errors = validateWorld(world);
    if (errors.length > 0) throw new DataError(errors);
  }
}

export function applyEdits(edits: readonly Edit[], options?: { validate?: boolean }): World {
  const world = emptyWorld();
  const validateEach = options?.validate === true;
  for (const edit of edits) {
    applyEdit(world, edit, { validate: validateEach });
  }
  const errors = validateWorld(world);
  if (errors.length > 0) throw new DataError(errors);
  return world;
}

export function listEntities(world: World, type: EntityType): string[] {
  switch (type) {
    case "map":
      return world.maps.map((item) => line(item.id, item.name));
    case "room":
      return world.rooms.map((item) => line(item.id, item.name));
    case "link":
      return world.links.map((item) => line(item.id, `${item.from} -> ${item.to}`));
    case "npc":
      return world.npcs.map((item) => line(item.id, item.name));
    case "object":
      return world.objects.map((item) => line(item.id, item.name));
    case "player":
      return [line(world.player.id, world.player.name)];
    case "flag":
      return world.flags.map((item) => line(item.id, item.initiallySet ? "set" : "unset"));
    case "action":
      return world.actions.map((item) => line(item.id, item.verb));
    case "interaction":
      return world.interactions.map((item) => line(item.id, item.summary));
    case "catalogue":
      return world.catalogue.map((item) => line(item.id, item.kind));
    case "settings":
      return Object.keys(world.settings)
        .sort()
        .map((key) => line(key, JSON.stringify(world.settings[key as keyof typeof world.settings])));
    case "goal":
      return [line(world.goal.id, world.goal.summary)];
    case "stat":
      return listStats(world);
    default: {
      const never: never = type;
      throw new DataError([`Unknown type ${String(never)}`]);
    }
  }
}

export function showEntity(world: World, type: EntityType, id: string): unknown {
  switch (type) {
    case "map":
      return mustFind(world.maps, id, "map");
    case "room":
      return mustFind(world.rooms, id, "room");
    case "link":
      return mustFind(world.links, id, "link");
    case "npc":
      return mustFind(world.npcs, id, "npc");
    case "object":
      return mustFind(world.objects, id, "object");
    case "player":
      return world.player;
    case "flag":
      return mustFind(world.flags, id, "flag");
    case "action":
      return mustFind(world.actions, id, "action");
    case "interaction":
      return mustFind(world.interactions, id, "interaction");
    case "catalogue":
      return mustFind(world.catalogue, id, "catalogue entry");
    case "settings":
      return world.settings;
    case "goal":
      return world.goal;
    case "stat": {
      const stat = findStat(world, id);
      return { id, value: stat.value };
    }
    default: {
      const never: never = type;
      throw new DataError([`Unknown type ${String(never)}`]);
    }
  }
}

function line(id: string, detail: string): string {
  return `${id}\t${detail}`;
}

function mustFind<T extends { id: string }>(items: readonly T[], id: string, label: string): T {
  const found = items.find((item) => item.id === id);
  if (!found) throw new DataError([`No ${label} with id "${id}".`]);
  return found;
}

function rejectId(id: string, label: string): void {
  if (!isId(id)) {
    throw new DataError([`${label} id "${id}" must be lowercase kebab-case.`]);
  }
}

function asRecord(value: unknown, label: string): Record<string, unknown> {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw new DataError([`${label} must be a JSON object.`]);
  }
  return { ...(value as Record<string, unknown>) };
}

function parseEntity<T>(schema: z.ZodType<T>, value: unknown, label: string): T {
  const parsed = schema.safeParse(value);
  if (!parsed.success) {
    throw new DataError(formatZodError(parsed.error).map((lineText) => `${label}: ${lineText}`));
  }
  return parsed.data;
}

function addEntity(world: World, type: EntityType, id: string, value: unknown): void {
  if (type === "player" || type === "settings" || type === "goal") {
    throw new DataError([`Cannot add ${type}; edit the existing one with set.`]);
  }
  if (type === "stat") {
    const address = parseStatId(id);
    const number = finiteNumber(value && typeof value === "object" && value !== null && "value" in value
      ? (value as { value: unknown }).value
      : value);
    writeStat(world, address, number, false);
    return;
  }
  rejectId(id, type);
  const body = asRecord(value, type);
  body.id = id;
  switch (type) {
    case "map":
      pushNew(world.maps, parseEntity(MapSchema, body, `map ${id}`), "map");
      return;
    case "room":
      pushNew(world.rooms, parseEntity(RoomSchema, body, `room ${id}`), "room");
      return;
    case "link":
      pushNew(world.links, parseEntity(LinkSchema, body, `link ${id}`), "link");
      return;
    case "npc":
      pushNew(world.npcs, parseEntity(NpcSchema, body, `npc ${id}`), "npc");
      return;
    case "object":
      pushNew(world.objects, parseEntity(ObjectSchema, body, `object ${id}`), "object");
      return;
    case "flag":
      pushNew(world.flags, parseEntity(FlagSchema, body, `flag ${id}`), "flag");
      return;
    case "action":
      pushNew(world.actions, parseEntity(ActionSchema, body, `action ${id}`), "action");
      return;
    case "interaction":
      pushNew(
        world.interactions,
        parseEntity(InteractionSchema, body, `interaction ${id}`),
        "interaction",
      );
      return;
    case "catalogue":
      pushNew(
        world.catalogue,
        parseEntity(CatalogueEntrySchema, body, `catalogue ${id}`),
        "catalogue entry",
      );
      return;
    default: {
      const never: never = type;
      throw new DataError([`Cannot add ${String(never)}`]);
    }
  }
}

function pushNew<T extends { id: string }>(list: T[], entity: T, label: string): void {
  if (list.some((item) => item.id === entity.id)) {
    throw new DataError([`${label} "${entity.id}" already exists.`]);
  }
  list.push(entity);
}

function setEntity(
  world: World,
  type: EntityType,
  id: string,
  field: string,
  value: unknown,
): void {
  if (type === "stat") {
    if (field !== "value") {
      throw new DataError(['Set a stat with the field name "value".']);
    }
    writeStat(world, parseStatId(id), finiteNumber(value), true);
    return;
  }
  if (!field || field === "id" || field.startsWith("id.")) {
    throw new DataError(["The id field cannot be changed. Remove the entity and add it again."]);
  }
  if (type === "settings") {
    const next = { ...world.settings } as Record<string, unknown>;
    setPath(next, field, value);
    world.settings = parseEntity(SettingsSchema, next, "settings");
    return;
  }
  if (type === "goal") {
    const next = { ...world.goal } as Record<string, unknown>;
    setPath(next, field, value);
    world.goal = parseEntity(GoalSchema, next, "goal");
    return;
  }
  if (type === "player") {
    const next = { ...world.player } as Record<string, unknown>;
    setPath(next, field, value);
    world.player = parseEntity(PlayerSchema, next, "player");
    return;
  }
  rejectId(id, type);
  switch (type) {
    case "map":
      replace(world.maps, id, "map", MapSchema, field, value);
      return;
    case "room":
      replace(world.rooms, id, "room", RoomSchema, field, value);
      return;
    case "link":
      replace(world.links, id, "link", LinkSchema, field, value);
      return;
    case "npc":
      replace(world.npcs, id, "npc", NpcSchema, field, value);
      return;
    case "object":
      replace(world.objects, id, "object", ObjectSchema, field, value);
      return;
    case "flag":
      replace(world.flags, id, "flag", FlagSchema, field, value);
      return;
    case "action":
      replace(world.actions, id, "action", ActionSchema, field, value);
      return;
    case "interaction":
      replace(world.interactions, id, "interaction", InteractionSchema, field, value);
      return;
    case "catalogue":
      replace(world.catalogue, id, "catalogue entry", CatalogueEntrySchema, field, value);
      return;
    default: {
      const never: never = type;
      throw new DataError([`Cannot set ${String(never)}`]);
    }
  }
}

function replace<T extends { id: string }>(
  list: T[],
  id: string,
  label: string,
  schema: z.ZodType<T>,
  field: string,
  value: unknown,
): void {
  const index = list.findIndex((item) => item.id === id);
  if (index < 0) throw new DataError([`No ${label} with id "${id}".`]);
  const next = structuredClone(list[index]) as Record<string, unknown>;
  setPath(next, field, value);
  list[index] = parseEntity(schema, next, `${label} ${id}`);
}

function removeEntity(world: World, type: EntityType, id: string): void {
  if (type === "player" || type === "settings" || type === "goal") {
    throw new DataError([`Cannot remove ${type}.`]);
  }
  if (type === "stat") {
    const address = parseStatId(id);
    const stat = findStat(world, id);
    delete stat.holder.stats[address.key];
    return;
  }
  const removed = removeFrom(collection(world, type), id, type);
  if (!removed) throw new DataError([`No ${type} with id "${id}".`]);
}

function collection(world: World, type: EntityType): { id: string }[] {
  switch (type) {
    case "map":
      return world.maps;
    case "room":
      return world.rooms;
    case "link":
      return world.links;
    case "npc":
      return world.npcs;
    case "object":
      return world.objects;
    case "flag":
      return world.flags;
    case "action":
      return world.actions;
    case "interaction":
      return world.interactions;
    case "catalogue":
      return world.catalogue;
    default:
      throw new DataError([`Cannot remove ${type}.`]);
  }
}

function removeFrom(list: { id: string }[], id: string, _label: string): boolean {
  const index = list.findIndex((item) => item.id === id);
  if (index < 0) return false;
  list.splice(index, 1);
  return true;
}

function setPath(target: Record<string, unknown>, field: string, value: unknown): void {
  const parts = field.split(".").filter((part) => part.length > 0);
  if (parts.length === 0) throw new DataError(["Missing field path."]);
  let cursor = target;
  for (let index = 0; index < parts.length - 1; index += 1) {
    const key = parts[index] as string;
    const next = cursor[key];
    if (next === null || typeof next !== "object" || Array.isArray(next)) {
      cursor[key] = {};
    }
    cursor = cursor[key] as Record<string, unknown>;
  }
  cursor[parts[parts.length - 1] as string] = value;
}

interface StatAddress {
  kind: "player" | "npc" | "object" | "link" | "map" | "room";
  entityId: string;
  key: string;
}

function parseStatId(id: string): StatAddress {
  const parts = id.split(":");
  if (parts.length !== 3) {
    throw new DataError([
      `Stat id "${id}" must look like kind:entity:key, for example npc:guide:trust.`,
    ]);
  }
  const [kind, entityId, key] = parts as [string, string, string];
  if (
    kind !== "player" &&
    kind !== "npc" &&
    kind !== "object" &&
    kind !== "link" &&
    kind !== "map" &&
    kind !== "room"
  ) {
    throw new DataError([`Stat kind "${kind}" is not player, npc, object, link, map, or room.`]);
  }
  if (!isId(entityId) || !isId(key)) {
    throw new DataError([`Stat id "${id}" must use lowercase kebab-case.`]);
  }
  if (kind === "player" && entityId !== "player") {
    throw new DataError([`Player stats use the id player:player:${key}.`]);
  }
  return { kind, entityId, key };
}

function finiteNumber(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  throw new DataError(["A stat value must be a finite number."]);
}

interface StatHit {
  holder: { stats: Record<string, number> };
  value: number;
}

function findStat(world: World, id: string): StatHit {
  const address = parseStatId(id);
  const holder = statHolder(world, address);
  if (!(address.key in holder.stats)) {
    throw new DataError([`No stat "${id}".`]);
  }
  return { holder, value: holder.stats[address.key] as number };
}

function statHolder(world: World, address: StatAddress): { stats: Record<string, number> } {
  if (address.kind === "player") return world.player;
  const list =
    address.kind === "npc"
      ? world.npcs
      : address.kind === "object"
        ? world.objects
        : address.kind === "link"
          ? world.links
          : address.kind === "map"
            ? world.maps
            : world.rooms;
  const found = list.find((item) => item.id === address.entityId) as
    | { stats: Record<string, number> }
    | undefined;
  if (!found) {
    throw new DataError([`No ${address.kind} with id "${address.entityId}" for that stat.`]);
  }
  return found;
}

function writeStat(world: World, address: StatAddress, value: number, overwrite: boolean): void {
  const holder = statHolder(world, address);
  if (!overwrite && address.key in holder.stats) {
    throw new DataError([
      `Stat ${address.kind}:${address.entityId}:${address.key} already exists. Use set to change it.`,
    ]);
  }
  holder.stats[address.key] = value;
}

function listStats(world: World): string[] {
  const lines: string[] = [];
  const push = (
    kind: string,
    entityId: string,
    stats: Record<string, number>,
  ) => {
    for (const key of Object.keys(stats).sort()) {
      lines.push(line(`${kind}:${entityId}:${key}`, String(stats[key])));
    }
  };
  push("player", world.player.id, world.player.stats);
  for (const item of byName(world.npcs)) push("npc", item.id, item.stats);
  for (const item of byName(world.objects)) push("object", item.id, item.stats);
  for (const item of byName(world.links)) push("link", item.id, item.stats);
  for (const item of byName(world.maps)) push("map", item.id, item.stats);
  for (const item of byName(world.rooms)) push("room", item.id, item.stats);
  return lines;
}

function byName<T extends { id: string }>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => a.id.localeCompare(b.id));
}

/** Parse a CLI value: JSON when it parses, otherwise a plain string. */
export function parseCliValue(raw: string): unknown {
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return raw;
  }
}

export type { MapEntity, Room, Link, Npc, GameObject };
