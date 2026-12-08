/**
 * Author the harbour test world through the edit API, then write data/*.json.
 * The engine never imports this file. Re-run with `npm run seed`.
 */
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { applyEdit, emptyWorld, type Edit, type EntityType } from "../src/edit";
import type { Condition, World } from "../src/model";
import { defaultDataDir } from "../src/paths";
import { saveWorld } from "../src/world";

function add(type: EntityType, id: string, value: Record<string, unknown>): Edit {
  return { op: "add", type, id, value };
}

function set(type: EntityType, id: string, field: string, value: unknown): Edit {
  return { op: "set", type, id, field, value };
}

const none = { stats: {} as Record<string, number> };

function passage(
  id: string,
  from: string,
  to: string,
  name: string,
  lockGroup: string,
  options?: {
    locked?: boolean;
    key?: string | null;
    consumesKey?: boolean;
    condition?: Condition | null;
  },
): Edit {
  return add("link", id, {
    from,
    to,
    name,
    condition: options?.condition ?? null,
    locked: options?.locked ?? false,
    key: options?.key ?? null,
    consumesKey: options?.consumesKey ?? false,
    lockGroup,
    stats: {},
  });
}

const hasLantern: Condition = { op: "has", item: "lantern" };
const lowTide: Condition = { op: "flag", id: "low-tide", set: true };

function edits(): Edit[] {
  return [
    add("map", "harbour-town", {
      name: "Harbour town",
      description: "A huddled port on a stormy night, lamps guttering along the quay.",
      ...none,
    }),
    add("map", "the-cliffs", {
      name: "The cliffs",
      description: "Black rock and white water above the harbour, where the lighthouse should be burning.",
      ...none,
    }),

    add("room", "the-drowned-man", {
      mapId: "harbour-town",
      name: "The Drowned Man",
      description:
        "The inn is low-beamed and close with wet wool and pipe smoke. Rain hammers the shutters. This is where the night begins.",
      ...none,
    }),
    add("room", "quayside", {
      mapId: "harbour-town",
      name: "Quayside",
      description:
        "The quay is slick with spray. A ship's light pitches out in the dark, far too close to the rocks. The crane stands idle over the water.",
      ...none,
    }),
    add("room", "harbourmasters-office", {
      mapId: "harbour-town",
      name: "Harbourmaster's office",
      description:
        "Charts curl on the desk. The tide table is pinned under a brass weight, and the harbourmaster is long gone.",
      ...none,
    }),
    add("room", "chapel", {
      mapId: "harbour-town",
      name: "Chapel",
      description: "A salt-stained chapel. The bell hangs in the tower, and the vicar watches who comes through the door.",
      ...none,
    }),
    add("room", "fish-alley", {
      mapId: "harbour-town",
      name: "Fish alley",
      description: "Nets, scales, and the smell of the catch. A hatch in the cobbles drops toward the smugglers' cellar.",
      ...none,
    }),
    add("room", "cliff-path", {
      mapId: "the-cliffs",
      name: "Cliff path",
      description: "A narrow path along the cliff. Without a lantern the drop is invisible, and the wind wants you over it.",
      ...none,
    }),
    add("room", "lighthouse-base", {
      mapId: "the-cliffs",
      name: "Lighthouse base",
      description: "The foot of the lighthouse is dark. The keeper is hurt and cannot climb to the lamp.",
      ...none,
    }),
    add("room", "lamp-room", {
      mapId: "the-cliffs",
      name: "Lamp room",
      description: "The lamp room smells of cold oil and hot metal. The great lens waits, dark, above the rocks.",
      ...none,
    }),
    add("room", "sea-cave", {
      mapId: "the-cliffs",
      name: "Sea cave",
      description: "A cave the tide fills and empties. Smugglers use it when the water is low, and something is usually stashed here.",
      ...none,
    }),
    add("room", "smugglers-cellar", {
      mapId: "the-cliffs",
      name: "Smugglers' cellar",
      description: "A brick cellar under the alley, running out toward the cave. Crates, damp, and no honest purpose.",
      ...none,
    }),

    add("flag", "low-tide", {
      description: "The tide has fallen far enough to open the sea cave.",
      initiallySet: false,
    }),
    add("flag", "alarm-bell-rung", {
      description: "The chapel bell has been rung over the harbour.",
      initiallySet: false,
    }),
    add("flag", "customs-officer-distracted", {
      description: "The customs officer is looking the other way.",
      initiallySet: false,
    }),
    add("flag", "storm-worsening", {
      description: "The storm is worsening. Unused while the time limit is unlimited.",
      initiallySet: false,
    }),
    add("flag", "lighthouse-lit", {
      description: "The lighthouse beam is lit.",
      initiallySet: false,
    }),
    add("flag", "debt-collected", {
      description: "The innkeeper's debt has been paid.",
      initiallySet: false,
    }),

    add("npc", "innkeeper", {
      name: "the innkeeper",
      description: "The innkeeper knows everyone's business and is owed money by half the harbour, including you.",
      location: { kind: "room", id: "the-drowned-man" },
      stats: {},
    }),
    add("npc", "fisherman", {
      name: "the fisherman",
      description: "A fisherman mending gear, with a boat somewhere in the dark and little patience for strangers.",
      location: { kind: "room", id: "fish-alley" },
      stats: { trust: 0 },
    }),
    add("npc", "customs-officer", {
      name: "the customs officer",
      description: "A customs officer on the quay, collar up, watching for a bribe or a distraction.",
      location: { kind: "room", id: "quayside" },
      stats: { suspicion: 0 },
    }),
    add("npc", "lighthouse-keeper", {
      name: "the lighthouse keeper",
      description: "The keeper is injured and cannot climb to the lamp room. The key is still on their belt.",
      location: { kind: "room", id: "lighthouse-base" },
      stats: { injury: 1 },
    }),
    add("npc", "vicar", {
      name: "the vicar",
      description: "The vicar keeps the chapel and the bell, and does not lend either to strangers.",
      location: { kind: "room", id: "chapel" },
      stats: { trust: 0 },
    }),

    add("object", "lantern", {
      name: "storm lantern",
      description: "A storm lantern, unlit but sound. The cliff path is a poor bet without it.",
      obtainable: true,
      location: { kind: "nowhere" },
      ...none,
    }),
    add("object", "oil", {
      name: "lamp oil",
      description: "A flask of lamp oil, enough to feed the lighthouse lens.",
      obtainable: true,
      location: { kind: "nowhere" },
      ...none,
    }),
    add("object", "lens", {
      name: "great lens",
      description: "The lighthouse lens, dark and waiting.",
      obtainable: false,
      location: { kind: "room", id: "lamp-room" },
      ...none,
    }),
    add("object", "rope", {
      name: "coil of rope",
      description: "A coil of rope. Useful, and easy to mistake for the thing you actually need.",
      obtainable: true,
      location: { kind: "nowhere" },
      ...none,
    }),
    add("object", "tide-table", {
      name: "tide table",
      description: "The tide table for this harbour, marked in a careful hand.",
      obtainable: false,
      location: { kind: "room", id: "harbourmasters-office" },
      ...none,
    }),
    add("object", "medicine", {
      name: "bottle of medicine",
      description: "Medicine for an injured keeper, or at least enough to get the key off their belt.",
      obtainable: true,
      location: { kind: "nowhere" },
      ...none,
    }),
    add("object", "coins", {
      name: "purse of coins",
      description: "A purse of coins, enough to settle a debt.",
      obtainable: true,
      location: { kind: "nowhere" },
      ...none,
    }),
    add("object", "ledger", {
      name: "harbour ledger",
      description: "The harbour ledger, full of other people's trouble.",
      obtainable: true,
      location: { kind: "nowhere" },
      ...none,
    }),
    add("object", "lamp-room-key", {
      name: "lamp-room key",
      description: "A heavy key to the lamp room, worn smooth.",
      obtainable: true,
      location: { kind: "npc", id: "lighthouse-keeper" },
      ...none,
    }),
    add("object", "chapel-bell", {
      name: "chapel bell",
      description: "The chapel bell, loud enough to turn every head on the quay.",
      obtainable: false,
      location: { kind: "room", id: "chapel" },
      ...none,
    }),
    add("object", "quay-crane", {
      name: "quay crane",
      description: "The quay crane, lashed down for the storm.",
      obtainable: false,
      location: { kind: "room", id: "quayside" },
      ...none,
    }),

    passage("inn-to-quay", "the-drowned-man", "quayside", "inn door", "inn-door"),
    passage("quay-to-inn", "quayside", "the-drowned-man", "inn door", "inn-door"),
    passage("quay-to-office", "quayside", "harbourmasters-office", "office door", "office-door"),
    passage("office-to-quay", "harbourmasters-office", "quayside", "office door", "office-door"),
    passage("quay-to-chapel", "quayside", "chapel", "chapel door", "chapel-door"),
    passage("chapel-to-quay", "chapel", "quayside", "chapel door", "chapel-door"),
    passage("quay-to-alley", "quayside", "fish-alley", "alley lane", "alley-lane"),
    passage("alley-to-quay", "fish-alley", "quayside", "alley lane", "alley-lane"),
    passage("quay-to-cliff", "quayside", "cliff-path", "cliff path", "cliff-gate", { condition: hasLantern }),
    passage("cliff-to-quay", "cliff-path", "quayside", "cliff path", "cliff-gate"),
    passage("cliff-to-base", "cliff-path", "lighthouse-base", "lighthouse path", "base-path"),
    passage("base-to-cliff", "lighthouse-base", "cliff-path", "lighthouse path", "base-path"),
    passage("base-to-lamp", "lighthouse-base", "lamp-room", "lamp-room hatch", "lamp-hatch", {
      locked: true,
      key: "lamp-room-key",
      consumesKey: false,
    }),
    passage("lamp-to-base", "lamp-room", "lighthouse-base", "lamp-room hatch", "lamp-hatch", {
      locked: true,
      key: "lamp-room-key",
      consumesKey: false,
    }),
    passage("base-to-cave", "lighthouse-base", "sea-cave", "cave mouth", "cave-from-base", { condition: lowTide }),
    passage("cave-to-base", "sea-cave", "lighthouse-base", "cave mouth", "cave-from-base", { condition: lowTide }),
    passage("cellar-to-cave", "smugglers-cellar", "sea-cave", "cellar cave", "cave-from-cellar", {
      condition: lowTide,
    }),
    passage("cave-to-cellar", "sea-cave", "smugglers-cellar", "cellar cave", "cave-from-cellar", {
      condition: lowTide,
    }),
    passage("alley-to-cellar", "fish-alley", "smugglers-cellar", "cellar hatch", "cellar-hatch"),
    passage("cellar-to-alley", "smugglers-cellar", "fish-alley", "cellar hatch", "cellar-hatch"),

    add("action", "look", {
      verb: "look",
      summary: "Look around the current room.",
      slots: [],
      preconditions: [],
      effects: [{ op: "look" }],
      runsInteractions: false,
      requiresInteraction: false,
      costsTurn: false,
      templates: { command: "look", prose: "Look around." },
    }),
    add("action", "go", {
      verb: "go",
      summary: "Travel through an open link.",
      slots: [{ name: "link", type: "link", fromHere: true }],
      preconditions: [
        { op: "link-open", link: "$link" },
        { op: "link-condition", link: "$link" },
      ],
      effects: [{ op: "move-player", to: "$link.to" }],
      runsInteractions: false,
      requiresInteraction: false,
      costsTurn: true,
      templates: { command: "go {link}", prose: "Go through the {link} to {link.to.name}." },
    }),
    add("action", "take", {
      verb: "take",
      summary: "Pick up an obtainable object in the current room.",
      slots: [{ name: "object", type: "object", where: "here", obtainable: true }],
      preconditions: [],
      effects: [{ op: "move", object: "$object", to: { kind: "player" } }],
      runsInteractions: false,
      requiresInteraction: false,
      costsTurn: true,
      templates: { command: "take {object}", prose: "Take the {object}." },
    }),
    add("action", "open", {
      verb: "open",
      summary: "Unlock a link with the key it requires.",
      slots: [{ name: "link", type: "link", fromHere: true, locked: true }],
      preconditions: [{ op: "has", item: "$link.key" }],
      effects: [
        { op: "unlock", link: "$link" },
        { op: "message", text: "The lock gives way." },
      ],
      runsInteractions: false,
      requiresInteraction: false,
      costsTurn: true,
      templates: { command: "open {link}", prose: "Open the {link} with the {link.key.name}." },
    }),
    add("action", "use", {
      verb: "use",
      summary: "Use an object on its own.",
      slots: [{ name: "object", type: "object", where: "here-or-player" }],
      preconditions: [],
      effects: [],
      runsInteractions: true,
      requiresInteraction: true,
      costsTurn: true,
      templates: { command: "use {object}", prose: "Use the {object}." },
    }),
    add("action", "use-on", {
      verb: "use",
      summary: "Use one object on another.",
      slots: [
        { name: "object", type: "object", where: "here-or-player" },
        { name: "target", type: "object", where: "here" },
      ],
      preconditions: [],
      effects: [],
      runsInteractions: true,
      requiresInteraction: true,
      costsTurn: true,
      templates: {
        command: "use {object} on {target}",
        prose: "Use the {object} on the {target}.",
      },
    }),
    add("action", "give", {
      verb: "give",
      summary: "Give a carried object to someone here.",
      slots: [
        { name: "object", type: "object", where: "player", obtainable: true },
        { name: "npc", type: "npc", where: "here" },
      ],
      preconditions: [],
      effects: [],
      runsInteractions: true,
      requiresInteraction: true,
      costsTurn: true,
      templates: { command: "give {object} to {npc}", prose: "Give the {object} to {npc}." },
    }),
    add("action", "talk", {
      verb: "talk",
      summary: "Speak to someone here.",
      slots: [{ name: "npc", type: "npc", where: "here" }],
      preconditions: [],
      effects: [],
      runsInteractions: true,
      requiresInteraction: false,
      costsTurn: true,
      fallbackMessage: "You talk, but learn nothing new.",
      templates: { command: "talk to {npc}", prose: "Talk to {npc}." },
    }),

    add("interaction", "light-the-lamp", {
      action: "use-on",
      alwaysActive: true,
      match: { object: "oil", target: "lens" },
      preconditions: [
        { op: "in", room: "lamp-room" },
        { op: "has", item: "oil" },
        { op: "at", object: "lens", place: { kind: "room", id: "lamp-room" } },
      ],
      effects: [
        { op: "flag", id: "lighthouse-lit", set: true },
        { op: "move", object: "oil", to: { kind: "nowhere" } },
        { op: "message", text: "The lens flares. The lighthouse beam cuts across the storm." },
      ],
      summary: "Relight the lamp with oil on the lens.",
    }),
    add("interaction", "read-tide-table", {
      action: "use",
      alwaysActive: true,
      match: { object: "tide-table" },
      preconditions: [
        { op: "in", room: "harbourmasters-office" },
        { op: "at", object: "tide-table", place: { kind: "room", id: "harbourmasters-office" } },
      ],
      effects: [
        { op: "flag", id: "low-tide", set: true },
        {
          op: "message",
          text: "The tide table shows the water will be out within the hour. The cave will open.",
        },
      ],
      summary: "Read the tide table.",
    }),
    add("interaction", "keeper-trades-key", {
      action: "give",
      alwaysActive: false,
      match: { object: "medicine", npc: "lighthouse-keeper" },
      preconditions: [
        { op: "has", item: "medicine" },
        { op: "in", room: "lighthouse-base" },
      ],
      effects: [
        { op: "move", object: "medicine", to: { kind: "nowhere" } },
        { op: "move", object: "lamp-room-key", to: { kind: "player" } },
        { op: "message", text: "The keeper presses the lamp-room key into your hand." },
      ],
      summary: "Trade medicine for the lamp-room key.",
    }),
    add("interaction", "pay-the-debt", {
      action: "give",
      alwaysActive: false,
      match: { object: "coins", npc: "innkeeper" },
      preconditions: [
        { op: "has", item: "coins" },
        { op: "in", room: "the-drowned-man" },
      ],
      effects: [
        { op: "move", object: "coins", to: { kind: "npc", id: "innkeeper" } },
        { op: "flag", id: "debt-collected", set: true },
        { op: "message", text: "The innkeeper pockets the coins and calls the debt settled." },
      ],
      summary: "Pay the innkeeper what you owe.",
    }),
    add("interaction", "talk-vicar", {
      action: "talk",
      alwaysActive: true,
      match: { npc: "vicar" },
      preconditions: [
        { op: "in", room: "chapel" },
        { op: "stat", entity: { kind: "npc", id: "vicar" }, key: "trust", cmp: "lt", value: 1 },
      ],
      effects: [
        { op: "stat", entity: { kind: "npc", id: "vicar" }, key: "trust", mode: "set", value: 1 },
        { op: "message", text: "The vicar, wary at first, decides you may be trusted with the bell." },
      ],
      summary: "Earn the vicar's trust.",
    }),
    add("interaction", "talk-fisherman", {
      action: "talk",
      alwaysActive: true,
      match: { npc: "fisherman" },
      preconditions: [
        { op: "in", room: "fish-alley" },
        {
          op: "stat",
          entity: { kind: "npc", id: "fisherman" },
          key: "trust",
          cmp: "lt",
          value: 1,
        },
      ],
      effects: [
        { op: "stat", entity: { kind: "npc", id: "fisherman" }, key: "trust", mode: "set", value: 1 },
        { op: "message", text: "The fisherman grunts, then decides you are all right." },
      ],
      summary: "Earn the fisherman's trust.",
    }),
    add("interaction", "ring-chapel-bell", {
      action: "use",
      alwaysActive: false,
      match: { object: "chapel-bell" },
      preconditions: [
        { op: "in", room: "chapel" },
        { op: "at", object: "chapel-bell", place: { kind: "room", id: "chapel" } },
        { op: "stat", entity: { kind: "npc", id: "vicar" }, key: "trust", cmp: "gte", value: 1 },
      ],
      effects: [
        { op: "flag", id: "alarm-bell-rung", set: true },
        { op: "flag", id: "customs-officer-distracted", set: true },
        {
          op: "message",
          text: "The bell booms over the harbour. The customs officer turns to look.",
        },
      ],
      summary: "Ring the chapel bell to distract the customs officer.",
    }),

    add("catalogue", "relight", {
      summary: "Relight the lamp with oil on the lens.",
      kind: "activate-interaction",
      produces: { op: "flag", id: "lighthouse-lit", set: true },
      difficulty: 0,
      role: "core",
      consumes: ["oil"],
      interaction: "light-the-lamp",
    }),
    add("catalogue", "place-oil", {
      summary: "Leave the lamp oil somewhere you can reach.",
      kind: "place-object",
      produces: { op: "has", item: "oil" },
      difficulty: 1,
      role: "core",
      consumes: [],
      object: "oil",
      placement: "reachable-room",
    }),
    add("catalogue", "place-lantern", {
      summary: "Leave the storm lantern somewhere you can reach.",
      kind: "place-object",
      produces: { op: "has", item: "lantern" },
      difficulty: 1,
      role: "core",
      consumes: [],
      object: "lantern",
      placement: "reachable-room",
    }),
    add("catalogue", "place-key", {
      summary: "Leave the lamp-room key somewhere you can reach.",
      kind: "place-object",
      produces: { op: "has", item: "lamp-room-key" },
      difficulty: 1,
      role: "core",
      consumes: [],
      object: "lamp-room-key",
      placement: "reachable-room",
    }),
    add("catalogue", "place-medicine", {
      summary: "Leave the medicine somewhere you can reach.",
      kind: "place-object",
      produces: { op: "has", item: "medicine" },
      difficulty: 1,
      role: "core",
      consumes: [],
      object: "medicine",
      placement: "reachable-room",
    }),
    add("catalogue", "place-coins", {
      summary: "Leave the purse of coins somewhere you can reach.",
      kind: "place-object",
      produces: { op: "has", item: "coins" },
      difficulty: 1,
      role: "core",
      consumes: [],
      object: "coins",
      placement: "reachable-room",
    }),
    add("catalogue", "bargain-with-keeper", {
      summary: "Trade medicine with the injured keeper for the lamp-room key.",
      kind: "activate-interaction",
      produces: { op: "has", item: "lamp-room-key" },
      difficulty: 1,
      role: "core",
      consumes: ["medicine"],
      interaction: "keeper-trades-key",
    }),
    add("catalogue", "stash-medicine-in-cave", {
      summary: "Hide the medicine in the sea cave.",
      kind: "place-object",
      produces: { op: "has", item: "medicine" },
      difficulty: 2,
      role: "core",
      consumes: [],
      object: "medicine",
      placement: "fixed",
      rooms: ["sea-cave"],
      introduces: [{ op: "access", room: "sea-cave" }],
    }),
    add("catalogue", "consult-tide-table", {
      summary: "Read the tide table in the harbourmaster's office.",
      kind: "activate-interaction",
      produces: lowTide,
      difficulty: 0,
      role: "branch",
      consumes: [],
      interaction: "read-tide-table",
    }),
    add("catalogue", "pay-debt", {
      summary: "Pay the innkeeper the debt you owe.",
      kind: "activate-interaction",
      produces: { op: "flag", id: "debt-collected", set: true },
      difficulty: 1,
      role: "branch",
      consumes: ["coins"],
      interaction: "pay-the-debt",
    }),
    add("catalogue", "distract-customs", {
      summary: "Ring the chapel bell so the customs officer looks away.",
      kind: "activate-interaction",
      produces: { op: "flag", id: "customs-officer-distracted", set: true },
      difficulty: 1,
      role: "branch",
      consumes: [],
      interaction: "ring-chapel-bell",
    }),
    add("catalogue", "earn-vicar-trust", {
      summary: "Speak with the vicar until you are trusted.",
      kind: "activate-interaction",
      produces: {
        op: "stat",
        entity: { kind: "npc", id: "vicar" },
        key: "trust",
        cmp: "gte",
        value: 1,
      },
      difficulty: 0,
      role: "core",
      consumes: [],
      interaction: "talk-vicar",
    }),
    add("catalogue", "decoy-rope", {
      summary: "Coil a spare rope where it will not help.",
      kind: "place-object",
      produces: { op: "has", item: "rope" },
      difficulty: 1,
      role: "decoy",
      consumes: [],
      object: "rope",
      placement: "reachable-room",
    }),
    add("catalogue", "decoy-ledger", {
      summary: "Leave the harbour ledger as a red herring.",
      kind: "place-object",
      produces: { op: "has", item: "ledger" },
      difficulty: 1,
      role: "decoy",
      consumes: [],
      object: "ledger",
      placement: "reachable-room",
    }),
    add("catalogue", "decoy-lock-cave", {
      summary: "A rusted lock on the upper cave mouth, opened with a rope. It is a red herring.",
      kind: "lock-link",
      produces: { op: "link-open", link: "base-to-cave" },
      difficulty: 1,
      role: "decoy",
      consumes: [],
      link: "base-to-cave",
      key: "rope",
      consumesKey: false,
    }),

    set("player", "player", "name", "the smuggler"),
    set(
      "player",
      "player",
      "description",
      "A smuggler with a debt to the inn and one night to put the light back.",
    ),
    set("player", "player", "startRoom", "the-drowned-man"),
    set("settings", "settings", "seed", 1),
    set("settings", "settings", "timeLimit", null),
    set("settings", "settings", "depth", 3),
    set("settings", "settings", "branching", 2),
    set("settings", "settings", "mapsSpanned", 2),
    set("settings", "settings", "decoys", 1),
    set("settings", "settings", "decoyPool", ["rope", "ledger"]),
    set(
      "goal",
      "relight-the-lighthouse",
      "summary",
      "Relight the lighthouse before the ship hits the rocks.",
    ),
    set("goal", "relight-the-lighthouse", "condition", {
      op: "flag",
      id: "lighthouse-lit",
      set: true,
    }),
  ];
}

export function buildHarbourWorld(): World {
  const world = emptyWorld();
  world.goal = {
    id: "relight-the-lighthouse",
    summary: "Relight the lighthouse before the ship hits the rocks.",
    condition: { op: "true" },
  };
  for (const edit of edits()) {
    applyEdit(world, edit, { validate: false });
  }
  return world;
}

const invokedDirectly =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href;

if (invokedDirectly) {
  const dir = defaultDataDir();
  saveWorld(dir, buildHarbourWorld());
  console.log(`Wrote harbour data to ${dir}`);
}
