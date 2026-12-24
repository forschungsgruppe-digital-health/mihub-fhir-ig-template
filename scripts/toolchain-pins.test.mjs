// The tool versions live in three places that cannot read each other:
// scripts/toolchain.env (local builds) and the env: blocks of the two
// reusable workflows. This test fails when they differ.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const pins = (text, sep) => Object.fromEntries([...text.matchAll(new RegExp(`^\\s*([A-Z_]+_(?:VERSION|SHA256))${sep}\\s*"([^"]+)"`, "gm"))].map((m) => [m[1], m[2]]));

const local = pins(read("scripts/toolchain.env"), "=");
const workflows = ["ci_build.yml", "ci_validation.yml"].map((f) => path.join(".github/workflows", f)).filter((f) => fs.existsSync(path.join(root, f)));

test("toolchain.env names every tool", () => {
  for (const key of ["PUBLISHER_VERSION", "PUBLISHER_SHA256", "SUSHI_VERSION", "JEKYLL_VERSION", "VALIDATOR_VERSION", "VALIDATOR_SHA256"]) {
    assert.ok(local[key], key);
  }
  assert.match(local.PUBLISHER_SHA256, /^[0-9a-f]{64}$/);
  assert.match(local.VALIDATOR_SHA256, /^[0-9a-f]{64}$/);
});

for (const wf of workflows) {
  test(`${wf} agrees with toolchain.env`, () => {
    const found = pins(read(wf), ":");
    assert.ok(Object.keys(found).length >= 2, "the workflow pins tools in its env: block");
    for (const [key, value] of Object.entries(found)) assert.equal(value, local[key], key);
  });
}
