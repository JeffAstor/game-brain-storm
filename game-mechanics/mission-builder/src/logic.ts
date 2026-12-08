import type {
  Action,
  Cmp,
  Condition,
  Effect,
  EntityRef,
  Interaction,
  Mission,
  Place,
} from "./model";
import { indexWorld, type WorldIndex } from "./world";
import type { World } from "./model";

const TOKEN = /^\$([a-z][a-z0-9]*)(?:\.([a-z][a-z0-9]*))?$/;

export interface GameState {
  room: string;
  /** object id -> place key */
  loc: Record<string, string>;
  /** npc id -> room id */
  npcRooms: Record<string, string>;
  flags: Record<string, boolean>;
  /** `kind:entity:key` -> number. Player stats use `player:player:key`. */
  stats: Record<string, number>;
  /** lock group -> locked */
  locks: Record<string, boolean>;
  turn: number;
}

export interface Runtime {
  world: World;
  mission: Mission;
  index: WorldIndex;
  /** Interactions that stay inactive even when the data marks them always active. */
  disabledInteractions: ReadonlySet<string>;
}

export interface Binding {
  [slot: string]: string;
}

export interface EvalContext {
  runtime: Runtime;
  state: GameState;
  binding: Binding;
}

export interface Choice {
  action: Action;
  binding: Binding;
  interaction: Interaction | null;
}

export interface ApplyResult {
  ok: boolean;
  state: GameState;
  messages: string[];
  error?: string;
}

export function placeKey(place: Place): string {
  switch (place.kind) {
    case "room":
      return `room:${place.id}`;
    case "player":
      return "player";
    case "npc":
      return `npc:${place.id}`;
    case "nowhere":
      return "nowhere";
    default: {
      const never: never = place;
      return JSON.stringify(never);
    }
  }
}

export function createRuntime(
  world: World,
  mission: Mission,
  disabledInteractions?: Iterable<string>,
): Runtime {
  return {
    world,
    mission,
    index: indexWorld(world),
    disabledInteractions: new Set(disabledInteractions ?? []),
  };
}

export function effectiveKey(
  runtime: Runtime,
  linkId: string,
): { key: string | null; consumes: boolean } {
  const link = runtime.index.links.get(linkId);
  if (!link) return { key: null, consumes: false };
  const extra = runtime.mission.extraLocks.find((item) => {
    if (item.link === link.id) return true;
    const other = runtime.index.links.get(item.link);
    return other?.lockGroup === link.lockGroup;
  });
  if (extra) return { key: extra.key, consumes: extra.consumesKey };
  return { key: link.key, consumes: link.consumesKey };
}

export function initialState(runtime: Runtime): GameState {
  const loc: Record<string, string> = {};
  for (const object of runtime.world.objects) {
    const placement = runtime.mission.placements.find((item) => item.object === object.id);
    loc[object.id] = placeKey(placement ? placement.location : object.location);
  }
  const npcRooms: Record<string, string> = {};
  for (const npc of runtime.world.npcs) npcRooms[npc.id] = npc.location.id;
  const flags: Record<string, boolean> = {};
  for (const flag of runtime.world.flags) flags[flag.id] = flag.initiallySet;
  const stats: Record<string, number> = {};
  const put = (kind: string, id: string, values: Record<string, number>) => {
    for (const [key, value] of Object.entries(values)) stats[`${kind}:${id}:${key}`] = value;
  };
  put("player", "player", runtime.world.player.stats);
  for (const npc of runtime.world.npcs) put("npc", npc.id, npc.stats);
  for (const object of runtime.world.objects) put("object", object.id, object.stats);
  for (const link of runtime.world.links) put("link", link.id, link.stats);
  for (const map of runtime.world.maps) put("map", map.id, map.stats);
  for (const room of runtime.world.rooms) put("room", room.id, room.stats);
  const locks: Record<string, boolean> = {};
  for (const link of runtime.world.links) locks[link.lockGroup] = link.locked;
  for (const extra of runtime.mission.extraLocks) {
    const link = runtime.index.links.get(extra.link);
    if (link) locks[link.lockGroup] = true;
  }
  return {
    room: runtime.world.player.startRoom,
    loc,
    npcRooms,
    flags,
    stats,
    locks,
    turn: 0,
  };
}

export function cloneState(state: GameState): GameState {
  return {
    room: state.room,
    loc: { ...state.loc },
    npcRooms: { ...state.npcRooms },
    flags: { ...state.flags },
    stats: { ...state.stats },
    locks: { ...state.locks },
    turn: state.turn,
  };
}

function statStorageKey(entity: EntityRef, key: string): string {
  if (entity.kind === "player") return `player:player:${key}`;
  return `${entity.kind}:${entity.id}:${key}`;
}

function readStat(state: GameState, entity: EntityRef, key: string): number {
  return state.stats[statStorageKey(entity, key)] ?? 0;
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

export function resolveString(value: string, ctx: EvalContext): string {
  const match = TOKEN.exec(value);
  if (!match) return value;
  const slot = match[1] ?? "";
  const field = match[2];
  if (slot === "player" && field === "room") return ctx.state.room;
  const id = ctx.binding[slot];
  if (!id) throw new Error(`Unbound slot "${slot}" in "${value}".`);
  if (!field || field === "id") return id;
  const link = ctx.runtime.index.links.get(id);
  if (link) {
    if (field === "to") return link.to;
    if (field === "from") return link.from;
    if (field === "name") return link.name;
    if (field === "lockGroup") return link.lockGroup;
    if (field === "key") return effectiveKey(ctx.runtime, link.id).key ?? "";
  }
  const object = ctx.runtime.index.objects.get(id);
  if (object && field === "name") return object.name;
  const npc = ctx.runtime.index.npcs.get(id);
  if (npc && field === "name") return npc.name;
  const room = ctx.runtime.index.rooms.get(id);
  if (room && field === "name") return room.name;
  throw new Error(`Cannot resolve "${value}".`);
}

function resolvePlace(place: Place, ctx: EvalContext): Place {
  if (place.kind === "room") return { kind: "room", id: resolveString(place.id, ctx) };
  if (place.kind === "npc") return { kind: "npc", id: resolveString(place.id, ctx) };
  return place;
}

export function evalCondition(condition: Condition, ctx: EvalContext): boolean {
  switch (condition.op) {
    case "true":
      return true;
    case "has":
      return ctx.state.loc[resolveString(condition.item, ctx)] === "player";
    case "in":
      return ctx.state.room === resolveString(condition.room, ctx);
    case "at":
      return (
        ctx.state.loc[resolveString(condition.object, ctx)] ===
        placeKey(resolvePlace(condition.place, ctx))
      );
    case "flag":
      return Boolean(ctx.state.flags[resolveString(condition.id, ctx)]) === condition.set;
    case "stat":
      return compare(readStat(ctx.state, condition.entity, condition.key), condition.cmp, condition.value);
    case "all":
      return condition.of.every((child) => evalCondition(child, ctx));
    case "any":
      return condition.of.some((child) => evalCondition(child, ctx));
    case "not":
      return !evalCondition(condition.of, ctx);
    case "link-open": {
      const link = ctx.runtime.index.links.get(resolveString(condition.link, ctx));
      if (!link) return false;
      return ctx.state.locks[link.lockGroup] !== true;
    }
    case "link-condition": {
      const link = ctx.runtime.index.links.get(resolveString(condition.link, ctx));
      if (!link || !link.condition) return true;
      return evalCondition(link.condition, ctx);
    }
    case "access":
      throw new Error("access() is a planning fact and cannot be evaluated in play.");
    default: {
      const never: never = condition;
      throw new Error(`Unknown condition ${JSON.stringify(never)}`);
    }
  }
}

export function goalMet(runtime: Runtime, state: GameState): boolean {
  return evalCondition(runtime.mission.goal, { runtime, state, binding: {} });
}

function isActive(runtime: Runtime, interaction: Interaction): boolean {
  if (runtime.disabledInteractions.has(interaction.id)) return false;
  return interaction.alwaysActive || runtime.mission.activeInteractions.includes(interaction.id);
}

function matchInteraction(runtime: Runtime, action: Action, binding: Binding, state: GameState): Interaction | null {
  const ctx: EvalContext = { runtime, state, binding };
  const candidates = runtime.world.interactions
    .filter((interaction) => interaction.action === action.id && isActive(runtime, interaction))
    .sort((a, b) => a.id.localeCompare(b.id));
  for (const interaction of candidates) {
    let matched = true;
    for (const [slot, expected] of Object.entries(interaction.match)) {
      if (binding[slot] !== expected) {
        matched = false;
        break;
      }
    }
    if (!matched) continue;
    for (const slot of action.slots) {
      const bound = binding[slot.name];
      const inMatch = Object.prototype.hasOwnProperty.call(interaction.match, slot.name);
      if (bound && !inMatch) matched = false;
      if (!bound && inMatch) matched = false;
    }
    if (!matched) continue;
    if (interaction.preconditions.every((condition) => evalCondition(condition, ctx))) {
      return interaction;
    }
  }
  return null;
}

function candidatesFor(runtime: Runtime, state: GameState, slot: Action["slots"][number]): string[] {
  if (slot.type === "npc") {
    return runtime.world.npcs
      .filter((npc) => state.npcRooms[npc.id] === state.room)
      .map((npc) => npc.id)
      .sort();
  }
  if (slot.type === "link") {
    return (runtime.index.linksFrom.get(state.room) ?? [])
      .filter((link) => {
        const locked = state.locks[link.lockGroup] === true;
        if (slot.locked === true && !locked) return false;
        if (slot.locked === false && locked) return false;
        return true;
      })
      .map((link) => link.id)
      .sort();
  }
  return runtime.world.objects
    .filter((object) => {
      if (slot.obtainable === true && !object.obtainable) return false;
      if (slot.obtainable === false && object.obtainable) return false;
      const here = state.loc[object.id] === `room:${state.room}`;
      const carried = state.loc[object.id] === "player";
      if (slot.where === "here") return here;
      if (slot.where === "player") return carried;
      if (slot.where === "here-or-player") return here || carried;
      return false;
    })
    .map((object) => object.id)
    .sort();
}

function enumerateBindings(runtime: Runtime, state: GameState, action: Action): Binding[] {
  const results: Binding[] = [];
  const walk = (index: number, binding: Binding) => {
    if (index >= action.slots.length) {
      results.push({ ...binding });
      return;
    }
    const slot = action.slots[index] as Action["slots"][number];
    if (slot.optional) walk(index + 1, binding);
    for (const id of candidatesFor(runtime, state, slot)) {
      walk(index + 1, { ...binding, [slot.name]: id });
    }
  };
  walk(0, {});
  return results;
}

export function availableChoices(runtime: Runtime, state: GameState): Choice[] {
  const choices: Choice[] = [];
  const actions = [...runtime.world.actions].sort((a, b) => a.id.localeCompare(b.id));
  for (const action of actions) {
    for (const binding of enumerateBindings(runtime, state, action)) {
      const ctx: EvalContext = { runtime, state, binding };
      if (!action.preconditions.every((condition) => evalCondition(condition, ctx))) continue;
      const interaction = action.runsInteractions
        ? matchInteraction(runtime, action, binding, state)
        : null;
      if (action.requiresInteraction && !interaction) continue;
      choices.push({ action, binding, interaction });
    }
  }
  return choices;
}

function applyEffect(effect: Effect, ctx: EvalContext, messages: string[]): void {
  const state = ctx.state;
  switch (effect.op) {
    case "move":
      state.loc[resolveString(effect.object, ctx)] = placeKey(resolvePlace(effect.to, ctx));
      return;
    case "flag":
      state.flags[resolveString(effect.id, ctx)] = effect.set;
      return;
    case "stat": {
      const key = statStorageKey(effect.entity, effect.key);
      const current = state.stats[key] ?? 0;
      state.stats[key] = effect.mode === "set" ? effect.value : current + effect.value;
      return;
    }
    case "unlock": {
      const linkId = resolveString(effect.link, ctx);
      const link = ctx.runtime.index.links.get(linkId);
      if (!link) throw new Error(`Unknown link "${linkId}".`);
      state.locks[link.lockGroup] = false;
      const info = effectiveKey(ctx.runtime, link.id);
      if (info.consumes && info.key) state.loc[info.key] = "nowhere";
      return;
    }
    case "move-player": {
      const roomId = resolveString(effect.to, ctx);
      if (!ctx.runtime.index.rooms.has(roomId)) throw new Error(`Unknown room "${roomId}".`);
      state.room = roomId;
      return;
    }
    case "message":
      messages.push(effect.text);
      return;
    case "look":
      messages.push(describeRoom(ctx.runtime, state));
      return;
    default: {
      const never: never = effect;
      throw new Error(`Unknown effect ${JSON.stringify(never)}`);
    }
  }
}

export function applyChoice(runtime: Runtime, state: GameState, choice: Choice): ApplyResult {
  if (
    choice.action.costsTurn &&
    runtime.mission.timeLimit !== null &&
    state.turn >= runtime.mission.timeLimit
  ) {
    return {
      ok: false,
      state,
      messages: [],
      error: "There is no time left.",
    };
  }
  const ctx: EvalContext = { runtime, state, binding: choice.binding };
  if (!choice.action.preconditions.every((condition) => evalCondition(condition, ctx))) {
    return { ok: false, state, messages: [], error: refusalReason(runtime, state, choice) };
  }
  const interaction = choice.action.runsInteractions
    ? matchInteraction(runtime, choice.action, choice.binding, state)
    : null;
  if (choice.action.requiresInteraction && !interaction) {
    return { ok: false, state, messages: [], error: "That does nothing." };
  }
  const next = cloneState(state);
  const messages: string[] = [];
  const nextCtx: EvalContext = { runtime, state: next, binding: choice.binding };
  for (const effect of choice.action.effects) applyEffect(effect, nextCtx, messages);
  if (interaction) {
    for (const effect of interaction.effects) applyEffect(effect, nextCtx, messages);
  } else if (choice.action.runsInteractions && choice.action.fallbackMessage) {
    messages.push(choice.action.fallbackMessage);
  }
  if (choice.action.costsTurn) next.turn += 1;
  return { ok: true, state: next, messages };
}

function refusalReason(runtime: Runtime, state: GameState, choice: Choice): string {
  const linkId = choice.binding.link;
  if (!linkId) return "You cannot do that.";
  const link = runtime.index.links.get(linkId);
  if (!link) return "You cannot do that.";
  if (state.locks[link.lockGroup] === true) return `The ${link.name} is locked.`;
  if (link.condition && !evalCondition(link.condition, { runtime, state, binding: choice.binding })) {
    return `You cannot take the ${link.name} yet.`;
  }
  return "You cannot do that.";
}

export function describeRoom(runtime: Runtime, state: GameState): string {
  const room = runtime.index.rooms.get(state.room);
  if (!room) return "You are nowhere.";
  const map = runtime.index.maps.get(room.mapId);
  const lines: string[] = [room.name, map ? `(${map.name})` : "", "", room.description, "", "Exits:"];
  const exits = runtime.index.linksFrom.get(state.room) ?? [];
  if (exits.length === 0) lines.push("  none");
  for (const link of exits) {
    const dest = runtime.index.rooms.get(link.to);
    const locked = state.locks[link.lockGroup] === true;
    const note = locked ? " (locked)" : "";
    lines.push(`  ${link.name} to ${dest?.name ?? link.to}${note} [${link.id}]`);
  }
  lines.push("", "Also here:");
  const npcs = runtime.world.npcs.filter((npc) => state.npcRooms[npc.id] === state.room);
  const objects = runtime.world.objects.filter((object) => state.loc[object.id] === `room:${state.room}`);
  if (npcs.length === 0 && objects.length === 0) lines.push("  nothing of note");
  for (const npc of npcs) lines.push(`  ${npc.name} — ${npc.description}`);
  for (const object of objects) lines.push(`  ${object.name} — ${object.description}`);
  lines.push("", "You are carrying:");
  const carried = runtime.world.objects.filter((object) => state.loc[object.id] === "player");
  if (carried.length === 0) lines.push("  nothing");
  for (const object of carried) lines.push(`  ${object.name} [${object.id}]`);
  if (runtime.mission.timeLimit !== null) {
    lines.push("", `Turns left: ${runtime.mission.timeLimit - state.turn}.`);
  }
  return lines.join("\n");
}

export function entityName(runtime: Runtime, id: string): string {
  return (
    runtime.index.objects.get(id)?.name ??
    runtime.index.npcs.get(id)?.name ??
    runtime.index.links.get(id)?.name ??
    runtime.index.rooms.get(id)?.name ??
    id
  );
}

/** Canonical text for a condition, used as the generator's fact key. */
export function factKey(condition: Condition): string {
  return JSON.stringify(canonCondition(condition));
}

function canonCondition(condition: Condition): unknown {
  if (condition.op === "all" || condition.op === "any") {
    const children = condition.of
      .map((child) => JSON.stringify(canonCondition(child)))
      .sort()
      .map((text) => JSON.parse(text) as unknown);
    return { of: children, op: condition.op };
  }
  if (condition.op === "not") return { of: canonCondition(condition.of), op: "not" };
  return sortValue(condition);
}

function sortValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((item) => sortValue(item));
  if (value !== null && typeof value === "object") {
    const source = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(source).sort()) sorted[key] = sortValue(source[key]);
    return sorted;
  }
  return value;
}

export function describeCondition(condition: Condition, runtime?: Runtime): string {
  const name = (id: string) => (runtime ? entityName(runtime, id) : id);
  switch (condition.op) {
    case "true":
      return "true";
    case "has":
      return `has ${name(condition.item)}`;
    case "in":
      return `in ${name(condition.room)}`;
    case "access":
      return `can reach ${name(condition.room)}`;
    case "at":
      return `${name(condition.object)} is ${describePlace(condition.place, runtime)}`;
    case "flag":
      return condition.set ? `flag ${condition.id} is set` : `flag ${condition.id} is unset`;
    case "stat":
      return `${describeEntity(condition.entity, runtime)} ${condition.key} ${condition.cmp} ${condition.value}`;
    case "all":
      return condition.of.map((child) => describeCondition(child, runtime)).join("; and ");
    case "any":
      return condition.of.map((child) => describeCondition(child, runtime)).join("; or ");
    case "not":
      return `not (${describeCondition(condition.of, runtime)})`;
    case "link-open":
      return `${name(condition.link)} is open`;
    case "link-condition":
      return `the condition on ${name(condition.link)} holds`;
    default: {
      const never: never = condition;
      return JSON.stringify(never);
    }
  }
}

function describePlace(place: Place, runtime?: Runtime): string {
  const name = (id: string) => (runtime ? entityName(runtime, id) : id);
  switch (place.kind) {
    case "room":
      return `in ${name(place.id)}`;
    case "player":
      return "carried";
    case "npc":
      return `with ${name(place.id)}`;
    case "nowhere":
      return "nowhere";
    default: {
      const never: never = place;
      return JSON.stringify(never);
    }
  }
}

function describeEntity(entity: EntityRef, runtime?: Runtime): string {
  if (entity.kind === "player") return "player";
  const name = runtime ? entityName(runtime, entity.id) : entity.id;
  return `${entity.kind} ${name}`;
}

export function changesWorld(choice: Choice): boolean {
  const effects = [...choice.action.effects, ...(choice.interaction?.effects ?? [])];
  return effects.some((effect) => effect.op !== "message" && effect.op !== "look");
}

export function stateKey(state: GameState): string {
  const part = (record: Record<string, string | number | boolean>) =>
    Object.keys(record)
      .sort()
      .map((key) => `${key}=${String(record[key])}`)
      .join(",");
  return [
    state.room,
    part(state.loc),
    part(state.npcRooms),
    part(state.flags),
    part(state.stats),
    part(state.locks),
  ].join("|");
}
