// MiHUB takes the method of the Medical Informatics Initiative and none of
// its build resources. No workflow, action or script may call a repository,
// a package cache or a server of the MII.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { walk } from "./new-ig.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FORBIDDEN = [/github\.com\/medizininformatik-initiative/i, /uses:\s*medizininformatik-initiative\//i, /mii-termserv\.de|su-termserv\.de/i, /fhir-package-store/i, /SU_TERMSERV|ZTS_PACKAGES|ZULIP|SIMPLIFIER_/];
const executable = walk(root).filter((f) => /^(\.github|ig-files\/\.github|scripts)\//.test(f) && /\.(ya?ml|sh|mjs|json|txt|env)$/.test(f) && !f.endsWith(".test.mjs"));

test("workflows and scripts use no MII resource", () => {
  assert.ok(executable.length > 5);
  for (const rel of executable) {
    const text = fs.readFileSync(path.join(root, rel), "utf8");
    for (const re of FORBIDDEN) assert.doesNotMatch(text, re, `${rel} matches ${re}`);
  }
});

test("no workflow reads a secret other than the GitHub token", () => {
  for (const rel of executable.filter((f) => /\.ya?ml$/.test(f))) {
    const text = fs.readFileSync(path.join(root, rel), "utf8");
    for (const m of text.matchAll(/secrets\.([A-Za-z_]+)/g)) assert.equal(m[1], "GITHUB_TOKEN", `${rel} reads secrets.${m[1]}`);
    assert.doesNotMatch(text, /secrets:\s*inherit/, rel);
  }
});
