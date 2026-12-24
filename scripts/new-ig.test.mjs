import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { PLACEHOLDERS, SELF_CHECK, convert, leftovers, substitute, validate, walk } from "./new-ig.mjs";
import { check } from "./convention-check.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const VALUES = { ...SELF_CHECK, REPO_NAME: "mihub-selfcheck-fhir-ig", TEMPLATE_REF: "a".repeat(40), TEMPLATE_VERSION: "v0.1.0" };

function copyTemplate() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "new-ig-"));
  for (const rel of walk(root)) {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.copyFileSync(path.join(root, rel), path.join(dir, rel));
  }
  return dir;
}

test("valid values pass, wrong ones are named", () => {
  assert.deepEqual(validate(VALUES), []);
  const bad = { ...VALUES, IG_SLUG: "Lung_Cancer", PACKAGE_ID: "de.medizininformatikinitiative.x", CANONICAL: "https://example.org/fhir/x", VERSION: "2026.0.1-beta", LICENSE: "MIT", TEMPLATE_REF: "main", IG_TITLE_DE: 'a "b"' };
  const keys = validate(bad).map((e) => e.split(":")[0]);
  for (const k of ["IG_SLUG", "PACKAGE_ID", "CANONICAL", "VERSION", "LICENSE", "TEMPLATE_REF", "IG_TITLE_DE"]) assert.ok(keys.includes(k), k);
});

test("substitute leaves Liquid, GitHub expressions and unknown names alone", () => {
  const text = "{{IG_SLUG}} {{site.data.repo.url}} ${{ vars.TX_SERVER }} {{UNKNOWN_NAME}}";
  assert.equal(substitute(text, VALUES), "selfcheck {{site.data.repo.url}} ${{ vars.TX_SERVER }} {{UNKNOWN_NAME}}");
});

test("every placeholder of the template is a known one", () => {
  const used = new Set();
  for (const line of leftovers(root)) for (const m of line.matchAll(/\{\{([A-Z][A-Z0-9_]*)\}\}/g)) used.add(m[1]);
  const docOnly = new Set(["UNKNOWN_NAME"]);
  for (const name of used) assert.ok(PLACEHOLDERS.includes(name) || docOnly.has(name), `unknown placeholder {{${name}}}`);
});

test("a converted copy has no placeholder left, no template-only file, and passes the convention check", () => {
  const dir = copyTemplate();
  convert(dir, VALUES);
  assert.deepEqual(leftovers(dir), []);
  for (const gone of ["ig-files", "scripts/new-ig.mjs", ".github/workflows/ci_build.yml", ".github/workflows/template-selftest.yml", "docs/adr"]) {
    assert.ok(!fs.existsSync(path.join(dir, gone)), `${gone} is still there`);
  }
  for (const there of [".github/workflows/ig-build.yml", ".github/workflows/release.yml", "input/translations/en/ImplementationGuide-de.mihub.selfcheck.po", "scripts/convention-check.mjs", "scripts/prepare-build.sh", "LICENSE", "NOTICE.md", "docs/conventions.md"]) {
    assert.ok(fs.existsSync(path.join(dir, there)), `${there} is missing`);
  }
  const build = fs.readFileSync(path.join(dir, ".github/workflows/ig-build.yml"), "utf8");
  assert.match(build, new RegExp(`ci_build\\.yml@${"a".repeat(40)} # v0\\.1\\.0`));
  assert.match(fs.readFileSync(path.join(dir, "ig.ini"), "utf8"), /ImplementationGuide-de\.mihub\.selfcheck\.json/);
  assert.match(fs.readFileSync(path.join(dir, "README.md"), "utf8"), /^# Self-check of the MiHUB IG template/);
  const { errors } = check(dir);
  assert.deepEqual(errors, []);
});

test("self-check mode keeps the template-only files", () => {
  const dir = copyTemplate();
  convert(dir, VALUES, { selfCheck: true });
  assert.ok(fs.existsSync(path.join(dir, ".github/workflows/ci_build.yml")));
  assert.ok(fs.existsSync(path.join(dir, "scripts/new-ig.mjs")));
});

test("a dry run writes nothing", () => {
  const dir = copyTemplate();
  const before = walk(dir).length;
  const log = convert(dir, VALUES, { dryRun: true });
  assert.ok(log.length > 3);
  assert.equal(walk(dir).length, before);
  assert.match(fs.readFileSync(path.join(dir, "sushi-config.yaml"), "utf8"), /\{\{PACKAGE_ID\}\}/);
});
