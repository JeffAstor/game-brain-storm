import { readFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { join } from "node:path";
import { stdin as input, stdout as output } from "node:process";
import { stableStringify } from "../../shared/src/stable-json";
import { readJson } from "../../shared/src/load-json";
import { DataError } from "./errors";
import {
  applyEdit,
  listEntities,
  normaliseType,
  parseCliValue,
  showEntity,
  type Edit,
  type EntityType,
} from "./edit";
import { generateMission, writeMission } from "./generator";
import {
  applyChoice,
  createRuntime,
  describeCondition,
  describeRoom,
  goalMet,
  initialState,
} from "./logic";
import { SettingsSchema, type Settings } from "./model";
import { defaultDataDir, defaultDocsDir, defaultMissionsDir } from "./paths";
import { formatChoices, matchInput, playCommands, renderMermaid, taskOrder, writeDocs } from "./present";
import { solveMission } from "./solver";
import { loadMission, loadWorld, saveWorld } from "./world";

const HELP = `Mission builder commands

  validate [--data dir]
  edit list <type> [--data dir]
  edit show <type> [id] [--data dir]
  edit add <type> <id> --json '<object>' [--data dir]
  edit set <type> <id> <field> <value> [--data dir]
  edit set settings <field> <value> [--data dir]
  edit set stat <kind:entity:key> <number> [--data dir]
  edit remove <type> <id> [--data dir]
  generate --seed N [--settings file] [--data dir] [--out file]
            [--depth N] [--branching N] [--maps N] [--decoys N] [--time-limit N|none]
  solve <mission> [--data dir]
  play <mission> [--data dir]
  graph <mission> [--data dir]
  docs <mission> [--data dir] [--out dir]

Values are JSON when they parse (null, numbers, objects) and plain text otherwise.
Data is written only after schema and reference checks succeed.
`;

function fail(error: unknown): never {
  if (error instanceof DataError) console.error(error.details.join("\n"));
  else if (error instanceof Error) console.error(error.message);
  else console.error(String(error));
  process.exit(1);
}

function takeOption(args: string[], name: string): { args: string[]; value?: string } {
  const kept: string[] = [];
  let value: string | undefined;
  for (let index = 0; index < args.length; index += 1) {
    const token = args[index] as string;
    if (token === name) {
      const next = args[index + 1];
      if (next === undefined) throw new DataError([`${name} needs a value.`]);
      value = next;
      index += 1;
      continue;
    }
    if (token.startsWith(`${name}=`)) {
      value = token.slice(name.length + 1);
      continue;
    }
    kept.push(token);
  }
  return { args: kept, value };
}

function integer(raw: string, label: string): number {
  if (!/^-?\d+$/.test(raw)) throw new DataError([`${label} must be an integer.`]);
  return Number(raw);
}

function singletonId(type: EntityType): string {
  if (type === "player") return "player";
  if (type === "settings") return "settings";
  if (type === "goal") return "goal";
  return "";
}

async function main(): Promise<void> {
  const [command, ...rest] = process.argv.slice(2);
  try {
    if (!command || command === "help" || command === "--help" || command === "-h") {
      console.log(HELP.trimEnd());
      return;
    }
    if (command === "validate") {
      validateCommand(rest);
      return;
    }
    if (command === "edit") {
      editCommand(rest);
      return;
    }
    if (command === "generate") {
      generateCommand(rest);
      return;
    }
    if (command === "solve") {
      solveCommand(rest);
      return;
    }
    if (command === "graph") {
      graphCommand(rest);
      return;
    }
    if (command === "docs") {
      docsCommand(rest);
      return;
    }
    if (command === "play") {
      await playCommand(rest);
      return;
    }
    throw new DataError([`Unknown command "${command}".`, HELP.trimEnd()]);
  } catch (error) {
    fail(error);
  }
}

function validateCommand(argv: string[]): void {
  const { value, args } = takeOption(argv, "--data");
  if (args.length > 0) throw new DataError([`Unexpected arguments: ${args.join(" ")}`]);
  const world = loadWorld(value ?? defaultDataDir());
  console.log(
    `Valid. ${world.maps.length} maps, ${world.rooms.length} rooms, ${world.links.length} links, ${world.npcs.length} NPCs, ${world.objects.length} objects, ${world.actions.length} actions, ${world.catalogue.length} catalogue entries.`,
  );
}

function editCommand(argv: string[]): void {
  const parsed = takeOption(argv, "--data");
  const dir = parsed.value ?? defaultDataDir();
  const [op, ...rest] = parsed.args;
  if (!op) throw new DataError(["Usage: edit <add|set|remove|list|show> ..."]);
  const world = loadWorld(dir);
  if (op === "list") {
    const type = normaliseType(rest[0] ?? "");
    const lines = listEntities(world, type);
    console.log(lines.join("\n"));
    return;
  }
  if (op === "show") {
    const type = normaliseType(rest[0] ?? "");
    const id = rest[1] ?? singletonId(type);
    if (!id) throw new DataError([`show ${type} needs an id.`]);
    console.log(stableStringify(showEntity(world, type, id)).trimEnd());
    return;
  }
  if (op === "add") {
    const type = normaliseType(rest[0] ?? "");
    const id = rest[1];
    if (!id) throw new DataError(["add needs a type and an id."]);
    const jsonAt = rest.indexOf("--json");
    if (jsonAt < 0 || rest[jsonAt + 1] === undefined) {
      throw new DataError(["add needs --json '<object>'."]);
    }
    const value = parseCliValue(rest.slice(jsonAt + 1).join(" "));
    const edit: Edit = { op: "add", type, id, value };
    applyEdit(world, edit);
    saveWorld(dir, world);
    console.log(`Added ${type} ${id}.`);
    return;
  }
  if (op === "remove") {
    const type = normaliseType(rest[0] ?? "");
    const id = rest[1];
    if (!id) throw new DataError(["remove needs a type and an id."]);
    applyEdit(world, { op: "remove", type, id });
    saveWorld(dir, world);
    console.log(`Removed ${type} ${id}.`);
    return;
  }
  if (op === "set") {
    const type = normaliseType(rest[0] ?? "");
    let id = "";
    let field = "";
    let raw = "";
    if (type === "settings" || type === "player" || type === "goal") {
      id = singletonId(type);
      field = rest[1] ?? "";
      raw = rest.slice(2).join(" ");
    } else if (type === "stat") {
      id = rest[1] ?? "";
      field = "value";
      raw = rest.slice(2).join(" ");
    } else {
      id = rest[1] ?? "";
      field = rest[2] ?? "";
      raw = rest.slice(3).join(" ");
    }
    if (!id || !field || raw.length === 0) {
      throw new DataError(["set needs a field and a value."]);
    }
    applyEdit(world, { op: "set", type, id, field, value: parseCliValue(raw) });
    saveWorld(dir, world);
    console.log(`Updated ${type} ${id} ${field}.`);
    return;
  }
  throw new DataError([`Unknown edit command "${op}".`]);
}

function generateCommand(argv: string[]): void {
  let args = argv;
  const data = takeOption(args, "--data");
  args = data.args;
  const settingsFile = takeOption(args, "--settings");
  args = settingsFile.args;
  const out = takeOption(args, "--out");
  args = out.args;
  const seed = takeOption(args, "--seed");
  args = seed.args;
  const depth = takeOption(args, "--depth");
  args = depth.args;
  const branching = takeOption(args, "--branching");
  args = branching.args;
  const maps = takeOption(args, "--maps");
  args = maps.args;
  const decoys = takeOption(args, "--decoys");
  args = decoys.args;
  const timeLimit = takeOption(args, "--time-limit");
  args = timeLimit.args;
  if (args.length > 0) throw new DataError([`Unexpected arguments: ${args.join(" ")}`]);
  if (seed.value === undefined) throw new DataError(["generate needs --seed N."]);

  const world = loadWorld(data.value ?? defaultDataDir());
  const overrides: Partial<Settings> = {};
  if (settingsFile.value) {
    Object.assign(overrides, SettingsSchema.parse(readJson(settingsFile.value)));
  }
  overrides.seed = integer(seed.value, "seed");
  if (depth.value !== undefined) overrides.depth = integer(depth.value, "depth");
  if (branching.value !== undefined) overrides.branching = integer(branching.value, "branching");
  if (maps.value !== undefined) overrides.mapsSpanned = integer(maps.value, "maps");
  if (decoys.value !== undefined) overrides.decoys = integer(decoys.value, "decoys");
  if (timeLimit.value !== undefined) {
    overrides.timeLimit =
      timeLimit.value === "none" || timeLimit.value === "null"
        ? null
        : integer(timeLimit.value, "time-limit");
  }

  const today = new Date().toISOString().slice(0, 10);
  const mission = generateMission(world, overrides, today);
  const filePath = out.value ?? join(defaultMissionsDir(), `${mission.id}.json`);
  writeMission(filePath, mission);
  for (const warning of mission.warnings) {
    console.error(`Warning: ${warning}`);
  }
  console.log(mission.id);
  console.log(filePath);
  console.log(mission.goalSummary);
  console.log(describeCondition(mission.goal));
  for (const node of taskOrder(mission)) {
    if (node.kind === "decoy") continue;
    console.log(`- ${node.summary}`);
  }
}

function solveCommand(argv: string[]): void {
  const parsed = takeOption(argv, "--data");
  const file = parsed.args[0];
  if (!file) throw new DataError(["solve needs a mission file."]);
  if (parsed.args.length > 1) throw new DataError([`Unexpected arguments: ${parsed.args.slice(1).join(" ")}`]);
  const world = loadWorld(parsed.value ?? defaultDataDir());
  const mission = loadMission(file);
  const result = solveMission(world, mission);
  if (result.solvable) {
    console.log(`Solvable in ${result.shortestTurns} turns.`);
    result.steps.forEach((step, index) => {
      console.log(`${index + 1}. ${step.prose} [${step.command}]`);
    });
  } else {
    console.log(`Not solvable (${result.reason}).`);
    if (result.shortestTurns !== null) {
      console.log(`Shortest path is ${result.shortestTurns} turns.`);
    }
  }
  console.log(`States explored: ${result.statesExplored}.`);
  console.log(`Soft-locks: ${result.softLocks.count}.`);
  for (const example of result.softLocks.examples) {
    console.log(`- turn ${example.turn}: ${example.state} (after ${example.enteredBy})`);
  }
}

function graphCommand(argv: string[]): void {
  const parsed = takeOption(argv, "--data");
  const file = parsed.args[0];
  if (!file) throw new DataError(["graph needs a mission file."]);
  if (parsed.args.length > 1) throw new DataError([`Unexpected arguments: ${parsed.args.slice(1).join(" ")}`]);
  console.log(renderMermaid(loadMission(file)));
}

function docsCommand(argv: string[]): void {
  let args = argv;
  const data = takeOption(args, "--data");
  args = data.args;
  const out = takeOption(args, "--out");
  args = out.args;
  const file = args[0];
  if (!file) throw new DataError(["docs needs a mission file."]);
  const world = loadWorld(data.value ?? defaultDataDir());
  const mission = loadMission(file);
  const written = writeDocs(world, mission, mission.generatedOn, out.value ?? defaultDocsDir());
  console.log(written);
}

async function playCommand(argv: string[]): Promise<void> {
  const parsed = takeOption(argv, "--data");
  const file = parsed.args[0];
  if (!file) throw new DataError(["play needs a mission file."]);
  const world = loadWorld(parsed.value ?? defaultDataDir());
  const mission = loadMission(file);
  if (!input.isTTY) {
    const text = readFileSync(0, "utf8");
    const commands = text.split(/\r?\n/).filter((line) => line.trim().length > 0);
    const result = playCommands(world, mission, commands);
    console.log(result.transcript);
    if (!result.won) process.exitCode = 1;
    return;
  }
  const runtime = createRuntime(world, mission);
  let state = initialState(runtime);
  console.log(mission.goalSummary);
  console.log("");
  console.log(describeRoom(runtime, state));
  console.log("");
  console.log(formatChoices(runtime, state));
  const rl = createInterface({ input, output });
  try {
    for await (const line of rl) {
      const matched = matchInput(runtime, state, line);
      if (matched === "quit") {
        console.log("You stop for the night.");
        break;
      }
      if (matched === "help") {
        console.log(formatChoices(runtime, state));
        continue;
      }
      if (matched === "goal") {
        console.log(mission.goalSummary);
        console.log(describeCondition(mission.goal, runtime));
        continue;
      }
      if ("error" in matched) {
        console.log(matched.error);
        continue;
      }
      const applied = applyChoice(runtime, state, matched);
      if (!applied.ok) {
        console.log(applied.error ?? "You cannot do that.");
        continue;
      }
      state = applied.state;
      for (const message of applied.messages) console.log(message);
      if (goalMet(runtime, state)) {
        console.log("");
        console.log(`Done: ${mission.goalSummary}`);
        break;
      }
      console.log("");
      console.log(describeRoom(runtime, state));
      console.log("");
      console.log(formatChoices(runtime, state));
    }
  } finally {
    rl.close();
  }
}

void main();
