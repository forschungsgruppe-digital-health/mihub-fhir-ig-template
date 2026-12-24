#!/usr/bin/env node
// Turns a copy of mihub-fhir-ig-template into the repository of one IG.
//
//   node scripts/new-ig.mjs \
//     --slug lung-cancer-pathway \
//     --title-de "FHIR-Implementierungsleitfaden für den Patientenpfad Lungenkrebs" \
//     --title-en "Lung Cancer Patient Pathway FHIR Implementation Guide" \
//     --package-id de.mihub.lung-cancer-pathway \
//     --canonical https://mihub.digital/fhir/lung-cancer-pathway \
//     --repo mihub-lung-cancer-pathway-fhir-ig \
//     --license CC-BY-SA-4.0 \
//     --name MiHUBLungCancerPathway \
//     --version 0.1.0
//
// What it does, in this order:
//   1. copies the files below ig-files/ over the repository root (README,
//      caller workflows, Release Please files of the IG),
//   2. removes the files that belong to the template repository only
//      (scripts/template-only.txt),
//   3. replaces every placeholder in file contents and file names,
//   4. stops with an error when a placeholder is left.
//
// Options:
//   --target <dir>        work on a fresh copy in <dir> instead of in place
//   --template-ref <sha>  commit of mihub-fhir-ig-template the caller
//                         workflows are pinned to. Default: the commit of the
//                         release tag named in scripts/template-version.json,
//                         looked up with git ls-remote.
//   --self-check          use fixed sample values and keep the template-only
//                         files. Used by the CI of the template repository.
//   --dry-run             print what would change and write nothing
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const PLACEHOLDERS = [
  "IG_SLUG", "IG_TITLE_DE", "IG_TITLE_EN", "PACKAGE_ID", "CANONICAL",
  "REPO_NAME", "LICENSE", "IG_NAME", "VERSION", "TEMPLATE_REF", "TEMPLATE_VERSION",
];
export const PLACEHOLDER_RE = /\{\{([A-Z][A-Z0-9_]*)\}\}/g;
export const LICENSES = ["CC-BY-4.0", "CC-BY-SA-4.0", "CC0-1.0"];
export const TEMPLATE_REPO = "forschungsgruppe-digital-health/mihub-fhir-ig-template";
const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(-(alpha|ballot|rc)\.[1-9]\d*)?$/;
const SKIP_DIRS = new Set([".git", "node_modules", "output", "temp", "template", "input-cache", "fsh-generated"]);
const BINARY = /\.(png|jpe?g|gif|ico|svg|jar|tgz|zip|pdf|woff2?|ttf)$/i;

export const SELF_CHECK = {
  IG_SLUG: "selfcheck",
  IG_TITLE_DE: "Selbsttest der MiHUB-IG-Vorlage",
  IG_TITLE_EN: "Self-check of the MiHUB IG template",
  PACKAGE_ID: "de.mihub.selfcheck",
  CANONICAL: "https://mihub.digital/fhir/selfcheck",
  REPO_NAME: "mihub-fhir-ig-template",
  LICENSE: "CC-BY-4.0",
  IG_NAME: "MiHUBSelfCheck",
  VERSION: "0.1.0",
};

export function validate(v) {
  const errors = [];
  const need = (k, re, hint) => {
    if (typeof v[k] !== "string" || !re.test(v[k])) errors.push(`${k}: ${hint} (got ${JSON.stringify(v[k])})`);
  };
  need("IG_SLUG", /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/, "lowercase letters, digits and single hyphens");
  need("IG_TITLE_DE", /^[^"\\{}\n]{3,}$/, "text without quotes, braces or line breaks");
  need("IG_TITLE_EN", /^[^"\\{}\n]{3,}$/, "text without quotes, braces or line breaks");
  need("PACKAGE_ID", /^de\.mihub\.[a-z][a-z0-9-]*(\.[a-z][a-z0-9-]*)*$/, "must start with de.mihub.");
  need("CANONICAL", /^https:\/\/mihub\.digital\/fhir\/[a-z][a-z0-9-]*$/, "must be https://mihub.digital/fhir/<slug>");
  need("REPO_NAME", /^[a-z0-9][a-z0-9-]*$/, "repository name without the organisation");
  need("IG_NAME", /^[A-Z][A-Za-z0-9_]*$/, "computable name, starts with a capital letter");
  need("VERSION", SEMVER, "SemVer, pre-releases only -alpha.N, -ballot.N or -rc.N");
  need("TEMPLATE_REF", /^[0-9a-f]{40}$/, "full commit SHA");
  need("TEMPLATE_VERSION", /^v\d+\.\d+\.\d+/, "release tag such as v0.1.0");
  if (!LICENSES.includes(v.LICENSE)) errors.push(`LICENSE: one of ${LICENSES.join(", ")} (got ${JSON.stringify(v.LICENSE)})`);
  if (v.PACKAGE_ID && v.PACKAGE_ID.length > 64) errors.push("PACKAGE_ID: at most 64 characters, it is also the id of the IG");
  return errors;
}

export function substitute(text, values) {
  return text.replace(PLACEHOLDER_RE, (m, key) => (Object.hasOwn(values, key) ? values[key] : m));
}

export function walk(root, rel = "") {
  const out = [];
  for (const entry of fs.readdirSync(path.join(root, rel), { withFileTypes: true })) {
    if (entry.isSymbolicLink()) continue;
    const r = path.join(rel, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) out.push(...walk(root, r));
    } else if (entry.isFile()) out.push(r);
  }
  return out;
}

export function leftovers(root) {
  const found = [];
  for (const rel of walk(root)) {
    if (PLACEHOLDER_RE.test(rel)) found.push(`${rel}: file name`);
    PLACEHOLDER_RE.lastIndex = 0;
    if (BINARY.test(rel)) continue;
    const lines = fs.readFileSync(path.join(root, rel), "utf8").split("\n");
    lines.forEach((line, i) => {
      for (const m of line.matchAll(PLACEHOLDER_RE)) found.push(`${rel}:${i + 1}: ${m[0]}`);
    });
  }
  return found;
}

function readList(file) {
  if (!fs.existsSync(file)) return [];
  return fs.readFileSync(file, "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
}

function insideRoot(root, rel) {
  const abs = path.resolve(root, rel);
  if (abs !== root && !abs.startsWith(root + path.sep)) throw new Error(`path leaves the repository: ${rel}`);
  return abs;
}

/** Applies the conversion to `root`. Returns the list of actions taken. */
export function convert(root, values, { selfCheck = false, dryRun = false } = {}) {
  root = path.resolve(root);
  const log = [];
  const act = (msg, fn) => { log.push(msg); if (!dryRun) fn(); };

  // 1. overlay
  const overlay = path.join(root, "ig-files");
  if (fs.existsSync(overlay)) {
    for (const rel of walk(overlay)) {
      act(`copy ig-files/${rel} -> ${rel}`, () => {
        const to = insideRoot(root, rel);
        fs.mkdirSync(path.dirname(to), { recursive: true });
        fs.copyFileSync(path.join(overlay, rel), to);
      });
    }
  }
  // 2. template-only files
  if (!selfCheck) {
    for (const rel of [...readList(path.join(root, "scripts/template-only.txt")), "ig-files"]) {
      const abs = insideRoot(root, rel);
      if (fs.existsSync(abs)) act(`remove ${rel}`, () => fs.rmSync(abs, { recursive: true, force: true }));
    }
  }
  if (dryRun) return log;
  // The licence text of the IG becomes LICENSE.
  const licenceText = path.join(root, "LICENSES", `${values.LICENSE}.txt`);
  if (!selfCheck && fs.existsSync(licenceText)) fs.copyFileSync(licenceText, path.join(root, "LICENSE"));
  // 3. contents, then names
  const self = path.join("scripts", "new-ig.mjs");
  const selfTest = path.join("scripts", "new-ig.test.mjs");
  for (const rel of walk(root)) {
    if (BINARY.test(rel) || rel === self || rel === selfTest || rel.startsWith("ig-files" + path.sep)) continue;
    const abs = path.join(root, rel);
    const before = fs.readFileSync(abs, "utf8");
    const after = substitute(before, values);
    if (after !== before) { fs.writeFileSync(abs, after); log.push(`replace in ${rel}`); }
  }
  for (const rel of walk(root)) {
    if (rel.startsWith("ig-files" + path.sep)) continue;
    const renamed = substitute(rel, values);
    if (renamed !== rel) {
      fs.mkdirSync(path.dirname(path.join(root, renamed)), { recursive: true });
      fs.renameSync(path.join(root, rel), path.join(root, renamed));
      log.push(`rename ${rel} -> ${renamed}`);
    }
  }
  return log;
}

function resolveTemplateRef(root, version) {
  const tag = `refs/tags/${version}`;
  const out = execFileSync("git", ["ls-remote", `https://github.com/${TEMPLATE_REPO}`, tag, `${tag}^{}`], { cwd: root, encoding: "utf8" });
  const lines = out.trim().split("\n").filter(Boolean);
  const peeled = lines.find((l) => l.endsWith("^{}")) ?? lines[0];
  if (!peeled) throw new Error(`release tag ${version} not found in ${TEMPLATE_REPO}. Pass --template-ref <sha>.`);
  return peeled.split(/\s+/)[0];
}

function parseArgs(argv) {
  const map = {
    "--slug": "IG_SLUG", "--title-de": "IG_TITLE_DE", "--title-en": "IG_TITLE_EN",
    "--package-id": "PACKAGE_ID", "--canonical": "CANONICAL", "--repo": "REPO_NAME",
    "--license": "LICENSE", "--name": "IG_NAME", "--version": "VERSION", "--template-ref": "TEMPLATE_REF",
  };
  const values = {}; const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--self-check") opts.selfCheck = true;
    else if (a === "--dry-run") opts.dryRun = true;
    else if (a === "--target") opts.target = argv[++i];
    else if (map[a]) values[map[a]] = argv[++i];
    else throw new Error(`unknown argument ${a}`);
  }
  return { values, opts };
}

function main() {
  const here = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const { values: given, opts } = parseArgs(process.argv.slice(2));
  const values = opts.selfCheck ? { ...SELF_CHECK, ...given } : { VERSION: "0.1.0", ...given };

  const versionFile = path.join(here, "scripts/template-version.json");
  values.TEMPLATE_VERSION = `v${JSON.parse(fs.readFileSync(versionFile, "utf8")).version}`;
  if (!values.TEMPLATE_REF) {
    if (opts.selfCheck) {
      try { values.TEMPLATE_REF = execFileSync("git", ["rev-parse", "HEAD"], { cwd: here, encoding: "utf8" }).trim(); }
      catch { values.TEMPLATE_REF = "0".repeat(40); }
    } else values.TEMPLATE_REF = resolveTemplateRef(here, values.TEMPLATE_VERSION);
  }
  const errors = validate(values);
  if (errors.length) { console.error("Invalid values:\n  " + errors.join("\n  ")); process.exit(2); }

  let root = here;
  if (opts.target) {
    root = path.resolve(opts.target);
    if (fs.existsSync(root) && fs.readdirSync(root).length) { console.error(`error: ${root} is not empty`); process.exit(2); }
    if (!opts.dryRun) for (const rel of walk(here)) {
      fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
      fs.copyFileSync(path.join(here, rel), path.join(root, rel));
    }
    if (opts.dryRun) root = here;
  }
  const log = convert(root, values, opts);
  log.forEach((l) => console.log(l));
  if (opts.dryRun) return;
  const left = leftovers(root).filter((l) => opts.selfCheck ? !/^(ig-files|scripts\/new-ig(\.test)?\.mjs|README\.md|docs)\b/.test(l) : true);
  if (left.length) {
    console.error(`error: ${left.length} placeholder(s) left:\n  ` + left.join("\n  "));
    process.exit(1);
  }
  console.log(`Done: ${values.PACKAGE_ID} ${values.VERSION} in ${root}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(); } catch (e) { console.error(`error: ${e.message}`); process.exit(2); }
}
