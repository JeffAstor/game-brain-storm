import { readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import { checkKnownId, duplicateIds } from "../../shared/src/ids";
import { readJson, writeStableJson } from "../../shared/src/load-json";
import { DataError } from "./errors";
import {
  ActionSchema,
  CatalogueEntrySchema,
  FlagSchema,
  GoalSchema,
  InteractionSchema,
  LinkSchema,
  MapSchema,
  MissionSchema,
  NpcSchema,
  ObjectSchema,
  PlayerSchema,
  RoomSchema,
  SettingsSchema,
  formatZodError,
  type Action,
  type CatalogueEntry,
  type Condition,
  type Effect,
  type EntityRef,
  type Flag,
  type GameObject,
  type Interaction,
  type Link,
  type MapEntity,
  type Mission,
  type Npc,
  type Place,
  type Room,
  type World,
} from "./model";

const TOKEN = /^\$([a-z][a-z0-9]*)(?:\.([a-z][a-z0-9]*))?$/;

interface Lists {
  maps: Map<string, MapEntity>;
  rooms: Map<string, Room>;
  links: Map<string, Link>;
  npcs: Map<string, Npc>;
  objects: Map<string, GameObject>;
  flags: Map<string, Flag>;
  actions: Map<string, Action>;
  interactions: Map<string, Interaction>;
  catalogue: Map<string, CatalogueEntry>;
}

export interface WorldIndex extends Lists {
  linksFrom: Map<string, Link[]>;
  linksByGroup: Map<string, Link[]>;
}

function indexById<T extends { id: string }>(items: readonly T[]): Map<string, T> {
  return new Map(items.map((item) => [item.id, item]));
}

export function indexWorld(world: World): WorldIndex {
  const linksFrom = new Map<string, Link[]>();
  const linksByGroup = new Map<string, Link[]>();
  for (const link of world.links) {
    const from = linksFrom.get(link.from) ?? [];
    from.push(link);
    linksFrom.set(link.from, from);
    const group = linksByGroup.get(link.lockGroup) ?? [];
    group.push(link);
    linksByGroup.set(link.lockGroup, group);
  }
  for (const list of linksFrom.values()) {
    list.sort((a, b) => a.id.localeCompare(b.id));
  }
  return {
    maps: indexById(world.maps),
    rooms: indexById(world.rooms),
    links: indexById(world.links),
    npcs: indexById(world.npcs),
    objects: indexById(world.objects),
    flags: indexById(world.flags),
    actions: indexById(world.actions),
    interactions: indexById(world.interactions),
    catalogue: indexById(world.catalogue),
    linksFrom,
    linksByGroup,
  };
}

function parseWith<T>(schema: z.ZodType<T>, value: unknown, fileName: string): T {
  const parsed = schema.safeParse(value);
  if (!parsed.success) {
    throw new DataError(formatZodError(parsed.error).map((line) => `${fileName}: ${line}`));
  }
  return parsed.data;
}

function readList<T>(
  dir: string,
  fileName: string,
  key: string,
  itemSchema: z.ZodType<T>,
): T[] {
  const filePath = join(dir, fileName);
  let raw: unknown;
  try {
    raw = readJson(filePath);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.startsWith("Invalid JSON")) throw new DataError([message]);
    throw new DataError([`Missing data file ${fileName}`]);
  }
  const wrapper = z.object({ [key]: z.array(z.unknown()) }).strict().safeParse(raw);
  if (!wrapper.success) {
    throw new DataError(formatZodError(wrapper.error).map((line) => `${fileName}: ${line}`));
  }
  const items = (wrapper.data as Record<string, unknown[]>)[key] ?? [];
  return items.map((item, index) => parseWith(itemSchema, item, `${fileName}[${index}]`));
}

export function loadWorld(dir: string): World {
  const world: World = {
    maps: readList(dir, "maps.json", "maps", MapSchema),
    rooms: readList(dir, "rooms.json", "rooms", RoomSchema),
    links: readList(dir, "links.json", "links", LinkSchema),
    npcs: readList(dir, "npcs.json", "npcs", NpcSchema),
    objects: readList(dir, "objects.json", "objects", ObjectSchema),
    player: parseWith(PlayerSchema, readRequired(dir, "player.json"), "player.json"),
    flags: readList(dir, "flags.json", "flags", FlagSchema),
    actions: readList(dir, "actions.json", "actions", ActionSchema),
    interactions: readList(dir, "interactions.json", "interactions", InteractionSchema),
    catalogue: readList(dir, "catalogue.json", "catalogue", CatalogueEntrySchema),
    settings: parseWith(SettingsSchema, readRequired(dir, "settings.json"), "settings.json"),
    goal: parseWith(GoalSchema, readRequired(dir, "goal.json"), "goal.json"),
  };
  const errors = validateWorld(world);
  if (errors.length > 0) throw new DataError(errors);
  return world;
}

function readRequired(dir: string, fileName: string): unknown {
  try {
    return readJson(join(dir, fileName));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.startsWith("Invalid JSON")) throw new DataError([message]);
    throw new DataError([`Missing data file ${fileName}`]);
  }
}

function byId<T extends { id: string }>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => a.id.localeCompare(b.id));
}

export function saveWorld(dir: string, world: World): void {
  const errors = validateWorld(world);
  if (errors.length > 0) throw new DataError(errors);
  writeStableJson(join(dir, "maps.json"), { maps: byId(world.maps) });
  writeStableJson(join(dir, "rooms.json"), { rooms: byId(world.rooms) });
  writeStableJson(join(dir, "links.json"), { links: byId(world.links) });
  writeStableJson(join(dir, "npcs.json"), { npcs: byId(world.npcs) });
  writeStableJson(join(dir, "objects.json"), { objects: byId(world.objects) });
  writeStableJson(join(dir, "player.json"), world.player);
  writeStableJson(join(dir, "flags.json"), { flags: byId(world.flags) });
  writeStableJson(join(dir, "actions.json"), { actions: byId(world.actions) });
  writeStableJson(join(dir, "interactions.json"), { interactions: byId(world.interactions) });
  writeStableJson(join(dir, "catalogue.json"), { catalogue: byId(world.catalogue) });
  writeStableJson(join(dir, "settings.json"), world.settings);
  writeStableJson(join(dir, "goal.json"), world.goal);
}

export function loadMission(filePath: string): Mission {
  let raw: unknown;
  try {
    raw = readJson(filePath);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new DataError([message]);
  }
  return parseWith(MissionSchema, raw, filePath);
}

export function saveMission(filePath: string, mission: Mission): void {
  const parsed = MissionSchema.safeParse(mission);
  if (!parsed.success) throw new DataError(formatZodError(parsed.error));
  writeStableJson(filePath, parsed.data);
}

export function validateMission(world: World, mission: Mission): string[] {
  const errors: string[] = [];
  const index = indexWorld(world);
  const placed = new Set<string>();
  for (const placement of mission.placements) {
    if (placed.has(placement.object)) {
      errors.push(`mission places "${placement.object}" more than once`);
    }
    placed.add(placement.object);
    checkKnownId(placement.object, "mission placement", idSet(index.objects), errors);
    checkPlace(placement.location, `placement ${placement.object}`, index, errors, undefined);
  }
  for (const id of mission.activeInteractions) {
    checkKnownId(id, "mission interaction", idSet(index.interactions), errors);
  }
  for (const extra of mission.extraLocks) {
    checkKnownId(extra.link, "mission extra lock", idSet(index.links), errors);
    checkKnownId(extra.key, "mission extra lock key", idSet(index.objects), errors);
  }
  walkCondition(mission.goal, "mission goal", index, errors, false, undefined);
  return errors;
}

export function validateWorld(world: World): string[] {
  const errors: string[] = [];
  const index = indexWorld(world);
  const ids: { id: string; label: string }[] = [
    ...world.maps.map((item) => ({ id: item.id, label: "map" })),
    ...world.rooms.map((item) => ({ id: item.id, label: "room" })),
    ...world.links.map((item) => ({ id: item.id, label: "link" })),
    ...world.npcs.map((item) => ({ id: item.id, label: "npc" })),
    ...world.objects.map((item) => ({ id: item.id, label: "object" })),
    ...world.flags.map((item) => ({ id: item.id, label: "flag" })),
    ...world.actions.map((item) => ({ id: item.id, label: "action" })),
    ...world.interactions.map((item) => ({ id: item.id, label: "interaction" })),
    ...world.catalogue.map((item) => ({ id: item.id, label: "catalogue entry" })),
    { id: world.player.id, label: "player" },
    { id: world.goal.id, label: "goal" },
  ];
  const dupes = duplicateIds(ids.map((item) => item.id));
  for (const id of dupes) {
    const labels = ids.filter((item) => item.id === id).map((item) => item.label);
    errors.push(`duplicate id "${id}" used by ${labels.join(", ")}`);
  }

  for (const room of world.rooms) {
    checkKnownId(room.mapId, `room ${room.id} mapId`, idSet(index.maps), errors);
  }
  for (const link of world.links) {
    checkKnownId(link.from, `link ${link.id} from`, idSet(index.rooms), errors);
    checkKnownId(link.to, `link ${link.id} to`, idSet(index.rooms), errors);
    if (link.key) checkKnownId(link.key, `link ${link.id} key`, idSet(index.objects), errors);
    if (link.condition) {
      walkCondition(link.condition, `link ${link.id} condition`, index, errors, false, undefined);
    }
  }
  for (const npc of world.npcs) {
    checkKnownId(npc.location.id, `npc ${npc.id} location`, idSet(index.rooms), errors);
  }
  for (const object of world.objects) {
    checkPlace(object.location, `object ${object.id} location`, index, errors, undefined);
  }
  checkKnownId(world.player.startRoom, "player startRoom", idSet(index.rooms), errors);

  for (const action of world.actions) {
    const names = action.slots.map((slot) => slot.name);
    const dupSlots = duplicateIds(names);
    for (const name of dupSlots) {
      errors.push(`action ${action.id} repeats slot "${name}"`);
    }
    const slots = new Set(names);
    for (const slot of action.slots) {
      if ((slot.type === "object" || slot.type === "npc") && !slot.where) {
        errors.push(`action ${action.id} slot ${slot.name} needs where`);
      }
      if (slot.type === "npc" && slot.where && slot.where !== "here") {
        errors.push(`action ${action.id} slot ${slot.name}: an NPC slot must be where "here"`);
      }
      if (slot.type === "link" && slot.fromHere !== true) {
        errors.push(`action ${action.id} slot ${slot.name} must set fromHere`);
      }
    }
    if (action.requiresInteraction && !action.runsInteractions) {
      errors.push(`action ${action.id} requires interactions but does not run them`);
    }
    for (const condition of action.preconditions) {
      walkCondition(condition, `action ${action.id} precondition`, index, errors, false, slots);
    }
    for (const effect of action.effects) {
      walkEffect(effect, `action ${action.id} effect`, index, errors, slots);
    }
  }

  for (const interaction of world.interactions) {
    const action = index.actions.get(interaction.action);
    if (!action) {
      errors.push(`interaction ${interaction.id} references unknown action "${interaction.action}"`);
      continue;
    }
    const slots = new Set(action.slots.map((slot) => slot.name));
    for (const [slotName, entityId] of Object.entries(interaction.match)) {
      if (!slots.has(slotName)) {
        errors.push(`interaction ${interaction.id} matches unknown slot "${slotName}"`);
        continue;
      }
      const slot = action.slots.find((item) => item.name === slotName);
      if (!slot) continue;
      const known =
        slot.type === "object"
          ? index.objects
          : slot.type === "npc"
            ? index.npcs
            : index.links;
      checkKnownId(entityId, `interaction ${interaction.id} match ${slotName}`, idSet(known), errors);
    }
    for (const condition of interaction.preconditions) {
      walkCondition(condition, `interaction ${interaction.id} precondition`, index, errors, false, slots);
    }
    for (const effect of interaction.effects) {
      walkEffect(effect, `interaction ${interaction.id} effect`, index, errors, slots);
    }
  }

  for (const entry of world.catalogue) {
    walkCondition(entry.produces, `catalogue ${entry.id} produces`, index, errors, true, undefined);
    for (const intro of entry.introduces ?? []) {
      walkCondition(intro, `catalogue ${entry.id} introduces`, index, errors, true, undefined);
    }
    for (const objectId of entry.consumes) {
      checkKnownId(objectId, `catalogue ${entry.id} consumes`, idSet(index.objects), errors);
    }
    if (entry.kind === "place-object" && entry.object) {
      const object = index.objects.get(entry.object);
      if (!object) {
        errors.push(`catalogue ${entry.id} references unknown object "${entry.object}"`);
      } else if (!object.obtainable) {
        errors.push(`catalogue ${entry.id} cannot place static object "${entry.object}"`);
      }
      for (const roomId of entry.rooms ?? []) {
        checkKnownId(roomId, `catalogue ${entry.id} room`, idSet(index.rooms), errors);
      }
    }
    if (entry.kind === "activate-interaction" && entry.interaction) {
      checkKnownId(
        entry.interaction,
        `catalogue ${entry.id} interaction`,
        idSet(index.interactions),
        errors,
      );
    }
    if (entry.kind === "lock-link") {
      if (entry.link) checkKnownId(entry.link, `catalogue ${entry.id} link`, idSet(index.links), errors);
      if (entry.key) checkKnownId(entry.key, `catalogue ${entry.id} key`, idSet(index.objects), errors);
    }
  }

  walkCondition(world.goal.condition, "goal condition", index, errors, false, undefined);
  for (const objectId of world.settings.decoyPool) {
    const object = index.objects.get(objectId);
    if (!object) {
      errors.push(`settings decoyPool references unknown object "${objectId}"`);
    } else if (!object.obtainable) {
      errors.push(`settings decoyPool object "${objectId}" is not obtainable`);
    }
  }
  return errors;
}

function idSet(map: ReadonlyMap<string, unknown>): Set<string> {
  return new Set(map.keys());
}

function checkPlace(
  place: Place,
  label: string,
  index: WorldIndex,
  errors: string[],
  slots: Set<string> | undefined,
): void {
  if (place.kind === "room") {
    const id = concrete(place.id, `${label} room`, errors, slots);
    if (id) checkKnownId(id, label, idSet(index.rooms), errors);
  } else if (place.kind === "npc") {
    const id = concrete(place.id, `${label} npc`, errors, slots);
    if (id) checkKnownId(id, label, idSet(index.npcs), errors);
  }
}

function concrete(
  value: string,
  label: string,
  errors: string[],
  slots: Set<string> | undefined,
): string | null {
  const match = TOKEN.exec(value);
  if (!match) return value;
  const slot = match[1] ?? "";
  if (!slots) {
    errors.push(`${label} uses token "${value}" outside an action`);
    return null;
  }
  if (slot !== "player" && !slots.has(slot)) {
    errors.push(`${label} uses unknown slot "${slot}" in "${value}"`);
  }
  return null;
}

function checkEntity(
  entity: EntityRef,
  label: string,
  index: WorldIndex,
  errors: string[],
): void {
  if (entity.kind === "player") return;
  const known =
    entity.kind === "npc"
      ? index.npcs
      : entity.kind === "object"
        ? index.objects
        : entity.kind === "link"
          ? index.links
          : entity.kind === "map"
            ? index.maps
            : index.rooms;
  checkKnownId(entity.id, label, idSet(known), errors);
}

function walkCondition(
  condition: Condition,
  label: string,
  index: WorldIndex,
  errors: string[],
  allowAccess: boolean,
  slots: Set<string> | undefined,
): void {
  switch (condition.op) {
    case "true":
      return;
    case "has": {
      const id = concrete(condition.item, `${label} has`, errors, slots);
      if (id) checkKnownId(id, `${label} has`, idSet(index.objects), errors);
      return;
    }
    case "in":
    case "access": {
      if (condition.op === "access" && !allowAccess) {
        errors.push(`${label} uses access(), which belongs only in catalogue planning`);
      }
      const id = concrete(condition.room, `${label} room`, errors, slots);
      if (id) checkKnownId(id, `${label} room`, idSet(index.rooms), errors);
      return;
    }
    case "at": {
      const id = concrete(condition.object, `${label} at`, errors, slots);
      if (id) checkKnownId(id, `${label} at`, idSet(index.objects), errors);
      checkPlace(condition.place, label, index, errors, slots);
      return;
    }
    case "flag": {
      const id = concrete(condition.id, `${label} flag`, errors, slots);
      if (id) checkKnownId(id, `${label} flag`, idSet(index.flags), errors);
      return;
    }
    case "stat":
      checkEntity(condition.entity, `${label} stat`, index, errors);
      return;
    case "all":
    case "any":
      for (const child of condition.of) {
        walkCondition(child, label, index, errors, allowAccess, slots);
      }
      return;
    case "not":
      walkCondition(condition.of, label, index, errors, allowAccess, slots);
      return;
    case "link-open":
    case "link-condition": {
      const id = concrete(condition.link, `${label} link`, errors, slots);
      if (id) checkKnownId(id, `${label} link`, idSet(index.links), errors);
      return;
    }
    default: {
      const never: never = condition;
      errors.push(`${label} has an unknown condition ${JSON.stringify(never)}`);
    }
  }
}

function walkEffect(
  effect: Effect,
  label: string,
  index: WorldIndex,
  errors: string[],
  slots: Set<string>,
): void {
  switch (effect.op) {
    case "move": {
      const id = concrete(effect.object, `${label} move`, errors, slots);
      if (id) checkKnownId(id, `${label} move`, idSet(index.objects), errors);
      checkPlace(effect.to, label, index, errors, slots);
      return;
    }
    case "flag": {
      const id = concrete(effect.id, `${label} flag`, errors, slots);
      if (id) checkKnownId(id, `${label} flag`, idSet(index.flags), errors);
      return;
    }
    case "stat":
      checkEntity(effect.entity, `${label} stat`, index, errors);
      return;
    case "unlock": {
      const id = concrete(effect.link, `${label} unlock`, errors, slots);
      if (id) checkKnownId(id, `${label} unlock`, idSet(index.links), errors);
      return;
    }
    case "move-player": {
      const id = concrete(effect.to, `${label} move-player`, errors, slots);
      if (id) checkKnownId(id, `${label} move-player`, idSet(index.rooms), errors);
      return;
    }
    case "message":
    case "look":
      return;
    default: {
      const never: never = effect;
      errors.push(`${label} has an unknown effect ${JSON.stringify(never)}`);
    }
  }
}

/** Used by tests that want the raw bytes of a data file. */
export function readDataFile(dir: string, fileName: string): string {
  return readFileSync(join(dir, fileName), "utf8");
}
