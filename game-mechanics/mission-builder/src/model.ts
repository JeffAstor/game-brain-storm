import { z } from "zod";

const idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Entity id. Tokens such as `$link.key` are allowed only where a ref is expected. */
export const IdSchema = z
  .string()
  .regex(idPattern, "must be lowercase kebab-case");

const RefSchema = z.string().min(1);
const SlotNameSchema = z.string().regex(/^[a-z][a-z0-9]*$/);

export const CmpSchema = z.enum(["eq", "neq", "gt", "gte", "lt", "lte"]);
export const StatModeSchema = z.enum(["set", "add"]);

export const StatsSchema = z
  .record(z.string(), z.number().finite())
  .superRefine((stats, ctx) => {
    for (const key of Object.keys(stats)) {
      if (!idPattern.test(key)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `stat key "${key}" must be lowercase kebab-case`,
        });
      }
    }
  });

export const PlaceSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("room"), id: RefSchema }).strict(),
  z.object({ kind: z.literal("player") }).strict(),
  z.object({ kind: z.literal("npc"), id: RefSchema }).strict(),
  z.object({ kind: z.literal("nowhere") }).strict(),
]);

export const EntityRefSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("player") }).strict(),
  z.object({ kind: z.literal("npc"), id: RefSchema }).strict(),
  z.object({ kind: z.literal("object"), id: RefSchema }).strict(),
  z.object({ kind: z.literal("link"), id: RefSchema }).strict(),
  z.object({ kind: z.literal("map"), id: RefSchema }).strict(),
  z.object({ kind: z.literal("room"), id: RefSchema }).strict(),
]);

export type Place = z.infer<typeof PlaceSchema>;
export type EntityRef = z.infer<typeof EntityRefSchema>;
export type Cmp = z.infer<typeof CmpSchema>;

/**
 * Condition language interpreted by the engine.
 * `access` is a planning fact (can the player reach a room). It is rejected
 * on actions, links, and the goal.
 */
export type Condition =
  | { op: "true" }
  | { op: "has"; item: string }
  | { op: "in"; room: string }
  | { op: "at"; object: string; place: Place }
  | { op: "flag"; id: string; set: boolean }
  | { op: "stat"; entity: EntityRef; key: string; cmp: Cmp; value: number }
  | { op: "all"; of: Condition[] }
  | { op: "any"; of: Condition[] }
  | { op: "not"; of: Condition }
  | { op: "link-open"; link: string }
  | { op: "link-condition"; link: string }
  | { op: "access"; room: string };

export const ConditionSchema: z.ZodType<Condition> = z.lazy(() =>
  z.discriminatedUnion("op", [
    z.object({ op: z.literal("true") }).strict(),
    z.object({ op: z.literal("has"), item: RefSchema }).strict(),
    z.object({ op: z.literal("in"), room: RefSchema }).strict(),
    z
      .object({ op: z.literal("at"), object: RefSchema, place: PlaceSchema })
      .strict(),
    z.object({ op: z.literal("flag"), id: RefSchema, set: z.boolean() }).strict(),
    z
      .object({
        op: z.literal("stat"),
        entity: EntityRefSchema,
        key: IdSchema,
        cmp: CmpSchema,
        value: z.number().finite(),
      })
      .strict(),
    z.object({ op: z.literal("all"), of: z.array(ConditionSchema).min(1) }).strict(),
    z.object({ op: z.literal("any"), of: z.array(ConditionSchema).min(1) }).strict(),
    z.object({ op: z.literal("not"), of: ConditionSchema }).strict(),
    z.object({ op: z.literal("link-open"), link: RefSchema }).strict(),
    z.object({ op: z.literal("link-condition"), link: RefSchema }).strict(),
    z.object({ op: z.literal("access"), room: RefSchema }).strict(),
  ]),
);

export type Effect =
  | { op: "move"; object: string; to: Place }
  | { op: "flag"; id: string; set: boolean }
  | {
      op: "stat";
      entity: EntityRef;
      key: string;
      mode: "set" | "add";
      value: number;
    }
  | { op: "unlock"; link: string }
  | { op: "move-player"; to: string }
  | { op: "message"; text: string }
  | { op: "look" };

export const EffectSchema = z.discriminatedUnion("op", [
  z.object({ op: z.literal("move"), object: RefSchema, to: PlaceSchema }).strict(),
  z.object({ op: z.literal("flag"), id: RefSchema, set: z.boolean() }).strict(),
  z
    .object({
      op: z.literal("stat"),
      entity: EntityRefSchema,
      key: IdSchema,
      mode: StatModeSchema,
      value: z.number().finite(),
    })
    .strict(),
  z.object({ op: z.literal("unlock"), link: RefSchema }).strict(),
  z.object({ op: z.literal("move-player"), to: RefSchema }).strict(),
  z.object({ op: z.literal("message"), text: z.string().min(1) }).strict(),
  z.object({ op: z.literal("look") }).strict(),
]);

export const MapSchema = z
  .object({
    id: IdSchema,
    name: z.string().min(1),
    description: z.string().min(1),
    stats: StatsSchema,
  })
  .strict();

export const RoomSchema = z
  .object({
    id: IdSchema,
    mapId: IdSchema,
    name: z.string().min(1),
    description: z.string().min(1),
    stats: StatsSchema,
  })
  .strict();

export const LinkSchema = z
  .object({
    id: IdSchema,
    from: IdSchema,
    to: IdSchema,
    name: z.string().min(1),
    condition: ConditionSchema.nullable(),
    locked: z.boolean(),
    key: IdSchema.nullable(),
    consumesKey: z.boolean(),
    lockGroup: IdSchema,
    stats: StatsSchema,
  })
  .strict()
  .superRefine((link, ctx) => {
    if (link.locked && !link.key) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "a locked link needs a key object id",
      });
    }
    if (link.consumesKey && !link.key) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "consumesKey requires a key object id",
      });
    }
    if (link.from === link.to) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "a link cannot start and end in the same room",
      });
    }
  });

export const NpcSchema = z
  .object({
    id: IdSchema,
    name: z.string().min(1),
    description: z.string().min(1),
    location: z.object({ kind: z.literal("room"), id: IdSchema }).strict(),
    stats: StatsSchema,
  })
  .strict();

export const ObjectSchema = z
  .object({
    id: IdSchema,
    name: z.string().min(1),
    description: z.string().min(1),
    obtainable: z.boolean(),
    location: PlaceSchema,
    stats: StatsSchema,
  })
  .strict();

export const PlayerSchema = z
  .object({
    id: z.literal("player"),
    name: z.string().min(1),
    description: z.string().min(1),
    startRoom: IdSchema,
    stats: StatsSchema,
  })
  .strict();

export const FlagSchema = z
  .object({
    id: IdSchema,
    description: z.string().min(1),
    initiallySet: z.boolean(),
  })
  .strict();

export const SlotSchema = z
  .object({
    name: SlotNameSchema,
    type: z.enum(["object", "npc", "link"]),
    obtainable: z.boolean().optional(),
    where: z.enum(["here", "player", "here-or-player"]).optional(),
    fromHere: z.boolean().optional(),
    locked: z.boolean().optional(),
    optional: z.boolean().optional(),
  })
  .strict();

export const ActionSchema = z
  .object({
    id: IdSchema,
    verb: z.string().regex(/^[a-z][a-z0-9-]*$/),
    summary: z.string().min(1),
    slots: z.array(SlotSchema),
    preconditions: z.array(ConditionSchema),
    effects: z.array(EffectSchema),
    runsInteractions: z.boolean(),
    requiresInteraction: z.boolean(),
    costsTurn: z.boolean(),
    fallbackMessage: z.string().min(1).optional(),
    templates: z
      .object({
        command: z.string().min(1),
        prose: z.string().min(1),
      })
      .strict()
      .optional(),
  })
  .strict();

export const InteractionSchema = z
  .object({
    id: IdSchema,
    action: IdSchema,
    alwaysActive: z.boolean(),
    match: z.record(SlotNameSchema, IdSchema),
    preconditions: z.array(ConditionSchema),
    effects: z.array(EffectSchema),
    summary: z.string().min(1),
  })
  .strict();

export const CatalogueEntrySchema = z
  .object({
    id: IdSchema,
    summary: z.string().min(1),
    kind: z.enum(["place-object", "activate-interaction", "lock-link"]),
    produces: ConditionSchema,
    difficulty: z.number().int().min(0),
    role: z.enum(["core", "branch", "decoy"]),
    consumes: z.array(IdSchema),
    introduces: z.array(ConditionSchema).optional(),
    object: IdSchema.optional(),
    placement: z.enum(["reachable-room", "fixed"]).optional(),
    rooms: z.array(IdSchema).optional(),
    interaction: IdSchema.optional(),
    link: IdSchema.optional(),
    key: IdSchema.optional(),
    consumesKey: z.boolean().optional(),
  })
  .strict()
  .superRefine((entry, ctx) => {
    if (entry.kind === "place-object") {
      if (!entry.object) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: "place-object needs object" });
      }
      if (!entry.placement) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "place-object needs placement",
        });
      }
      if (entry.placement === "fixed" && (!entry.rooms || entry.rooms.length === 0)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "fixed placement needs at least one room",
        });
      }
    }
    if (entry.kind === "activate-interaction" && !entry.interaction) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "activate-interaction needs interaction",
      });
    }
    if (entry.kind === "lock-link") {
      if (!entry.link) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: "lock-link needs link" });
      }
      if (!entry.key) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: "lock-link needs key" });
      }
      if (entry.consumesKey === undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "lock-link needs consumesKey",
        });
      }
    }
  });

export const SettingsSchema = z
  .object({
    seed: z.number().int(),
    timeLimit: z.number().int().min(0).nullable(),
    depth: z.number().int().min(1),
    branching: z.number().int().min(1),
    mapsSpanned: z.number().int().min(1),
    decoys: z.number().int().min(0),
    decoyPool: z.array(IdSchema),
  })
  .strict();

export const GoalSchema = z
  .object({
    id: IdSchema,
    summary: z.string().min(1),
    condition: ConditionSchema,
  })
  .strict();

export const PlacementSchema = z
  .object({
    object: IdSchema,
    location: PlaceSchema,
    role: z.enum(["required", "decoy"]),
  })
  .strict();

export const ExtraLockSchema = z
  .object({
    link: IdSchema,
    key: IdSchema,
    consumesKey: z.boolean(),
  })
  .strict();

export const GraphNodeSchema = z
  .object({
    id: z.string().min(1),
    kind: z.enum(["goal", "place", "interaction", "lock", "decoy"]),
    summary: z.string().min(1),
    produces: z.string().min(1),
    catalogueEntry: IdSchema.nullable(),
  })
  .strict();

export const GraphEdgeSchema = z
  .object({
    from: z.string().min(1),
    to: z.string().min(1),
  })
  .strict();

export const MissionSchema = z
  .object({
    id: z.string().min(1),
    seed: z.number().int(),
    generatedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    timeLimit: z.number().int().min(0).nullable(),
    settings: SettingsSchema,
    goal: ConditionSchema,
    goalSummary: z.string().min(1),
    placements: z.array(PlacementSchema),
    activeInteractions: z.array(IdSchema),
    extraLocks: z.array(ExtraLockSchema),
    decoyCount: z.number().int().min(0),
    /** Empty when every requested decoy was placed. Shortfalls are warnings, not failures. */
    warnings: z.array(z.string()),
    graph: z
      .object({
        nodes: z.array(GraphNodeSchema),
        edges: z.array(GraphEdgeSchema),
      })
      .strict(),
  })
  .strict();

export type MapEntity = z.infer<typeof MapSchema>;
export type Room = z.infer<typeof RoomSchema>;
export type Link = z.infer<typeof LinkSchema>;
export type Npc = z.infer<typeof NpcSchema>;
export type GameObject = z.infer<typeof ObjectSchema>;
export type Player = z.infer<typeof PlayerSchema>;
export type Flag = z.infer<typeof FlagSchema>;
export type Slot = z.infer<typeof SlotSchema>;
export type Action = z.infer<typeof ActionSchema>;
export type Interaction = z.infer<typeof InteractionSchema>;
export type CatalogueEntry = z.infer<typeof CatalogueEntrySchema>;
export type Settings = z.infer<typeof SettingsSchema>;
export type Goal = z.infer<typeof GoalSchema>;
export type Mission = z.infer<typeof MissionSchema>;
export type Placement = z.infer<typeof PlacementSchema>;
export type ExtraLock = z.infer<typeof ExtraLockSchema>;
export type GraphNode = z.infer<typeof GraphNodeSchema>;
export type GraphEdge = z.infer<typeof GraphEdgeSchema>;

export interface World {
  maps: MapEntity[];
  rooms: Room[];
  links: Link[];
  npcs: Npc[];
  objects: GameObject[];
  player: Player;
  flags: Flag[];
  actions: Action[];
  interactions: Interaction[];
  catalogue: CatalogueEntry[];
  settings: Settings;
  goal: Goal;
}

export function formatZodError(error: z.ZodError): string[] {
  return error.issues.map((issue) => {
    const path = issue.path.length > 0 ? issue.path.join(".") : "(root)";
    return `${path}: ${issue.message}`;
  });
}
