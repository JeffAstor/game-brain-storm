import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, cpSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { stableStringify } from "../../shared/src/stable-json";
import { applyEdit, showEntity } from "../src/edit";
import { defaultDataDir, packageRoot } from "../src/paths";
import { loadWorld, readDataFile } from "../src/world";

const dir = mkdtempSync(join(tmpdir(), "mission-edit-"));
cpSync(defaultDataDir(), dir, { recursive: true });

function cli(args: string[]): { status: number; stdout: string; stderr: string } {
  try {
    const stdout = execFileSync("npx", ["tsx", "src/cli.ts", ...args, "--data", dir], {
      cwd: packageRoot(),
      encoding: "utf8",
    });
    return { status: 0, stdout, stderr: "" };
  } catch (error) {
    const failed = error as { status?: number; stdout?: string; stderr?: string };
    return {
      status: failed.status ?? 1,
      stdout: failed.stdout ?? "",
      stderr: failed.stderr ?? "",
    };
  }
}

describe("edit CLI", () => {
  afterAll(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it("adds, sets, shows, and removes, writing stable JSON", () => {
    const added = cli([
      "edit",
      "add",
      "flag",
      "test-flag",
      "--json",
      JSON.stringify({ description: "A flag used only by this test.", initiallySet: false }),
    ]);
    expect(added.status, added.stderr).toBe(0);
    const file = readDataFile(dir, "flags.json");
    expect(file.endsWith("\n")).toBe(true);
    expect(file).toBe(stableStringify(JSON.parse(file)));
    expect(file).toContain('"test-flag"');

    const updated = cli(["edit", "set", "flag", "test-flag", "description", "Revised test flag."]);
    expect(updated.status, updated.stderr).toBe(0);
    const shown = cli(["edit", "show", "flag", "test-flag"]);
    expect(shown.stdout).toContain("Revised test flag.");

    const listed = cli(["edit", "list", "flags"]);
    expect(listed.stdout).toContain("test-flag");

    const removed = cli(["edit", "remove", "flag", "test-flag"]);
    expect(removed.status, removed.stderr).toBe(0);
    expect(readDataFile(dir, "flags.json")).not.toContain("test-flag");
  });

  it("refuses a bad reference and leaves the file unchanged", () => {
    const before = readFileSync(join(dir, "rooms.json"), "utf8");
    const refused = cli(["edit", "set", "room", "quayside", "mapId", "no-such-map"]);
    expect(refused.status).not.toBe(0);
    expect(refused.stderr).toMatch(/no-such-map/);
    expect(readFileSync(join(dir, "rooms.json"), "utf8")).toBe(before);
  });

  it("refuses a duplicate id and a link to a missing room", () => {
    const duplicate = cli([
      "edit",
      "add",
      "room",
      "quayside",
      "--json",
      JSON.stringify({
        mapId: "harbour-town",
        name: "Again",
        description: "Duplicate.",
        stats: {},
      }),
    ]);
    expect(duplicate.status).not.toBe(0);
    expect(duplicate.stderr).toMatch(/already exists/);

    const before = readFileSync(join(dir, "links.json"), "utf8");
    const missing = cli([
      "edit",
      "add",
      "link",
      "nowhere-door",
      "--json",
      JSON.stringify({
        from: "quayside",
        to: "no-such-room",
        name: "nowhere",
        condition: null,
        locked: false,
        key: null,
        consumesKey: false,
        lockGroup: "nowhere-door",
        stats: {},
      }),
    ]);
    expect(missing.status).not.toBe(0);
    expect(missing.stderr).toMatch(/no-such-room/);
    expect(readFileSync(join(dir, "links.json"), "utf8")).toBe(before);
  });

  it("round-trips a stat through the library", () => {
    const world = loadWorld(dir);
    applyEdit(world, { op: "set", type: "stat", id: "npc:vicar:trust", field: "value", value: 4 });
    expect(showEntity(world, "stat", "npc:vicar:trust")).toEqual({ id: "npc:vicar:trust", value: 4 });
    applyEdit(world, { op: "remove", type: "stat", id: "npc:vicar:trust" });
    expect(() => showEntity(world, "stat", "npc:vicar:trust")).toThrow(/No stat/);
  });
});
