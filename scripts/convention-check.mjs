#!/usr/bin/env node
// Convention check for a MiHUB FHIR IG repository.
//
//   node scripts/convention-check.mjs            check the repository
//   node scripts/convention-check.mjs --root <dir>
//
// Run SUSHI first. Rules that need generated resources are reported as
// skipped when fsh-generated/resources is missing. Exit code 1 on any error.
//
// Rules (docs/conventions.md explains each one):
//   C1  no placeholder in double curly braces is left
//   C2  version is SemVer, pre-releases only -alpha.N, -ballot.N, -rc.N
//   C3  canonical starts with https://mihub.digital/fhir/
//   C4  German is the default language, English is a translation
//   C5  no floating dependency versions
//   C6  ig.ini names ig-template-mihub at a release tag, and
//       .github/fhir-settings.json trusts exactly that URL
//   C7  every German page has an English page of the same name, and the
//       .po file is named after the id of the IG
//   C8  resource ids follow mihub-<kind>-<module>-<name>, at most 64 characters.
//       Logical models follow MiHUB<Module><Name> without hyphens, and name,
//       url and type end with the id
//   C9  canonical URLs of the resources start with the canonical of the IG
//   C10 every artifact with codes of SNOMED CT, LOINC, ICD-10-GM, OPS or
//       ICD-O-3
//       carries the notice of the publisher
//   C11 every SNOMED CT code is in terminology/snomed-gps-allowlist.txt.
//       With SNOMED_GPS_FILE or --gps-file every listed code must also be an
//       active member of that Global Patient Set release
//   C12 workflows pin actions to a commit and never call a workflow or
//       action of the Medical Informatics Initiative
//   C13 every PlanDefinition and ActivityDefinition states url, version, title
//       and description, and its version equals the version of the IG
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const CANONICAL_BASE = "https://mihub.digital/fhir/";
export const TEMPLATE_URL = /^https:\/\/github\.com\/forschungsgruppe-digital-health\/ig-template-mihub\/tree\/v\d+\.\d+\.\d+$/;
export const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(-(alpha|ballot|rc)\.[1-9]\d*)?$/;
export const SNOMED = "http://snomed.info/sct";
// Code systems whose publishers ask for a notice. SNOMED CT is handled with the allowlist.
export const NOTICES = [
  { system: "http://loinc.org", name: "LOINC", marker: /LOINC is copyright/, ruleset: "LoincLicense" },
  { system: "http://fhir.de/CodeSystem/bfarm/icd-10-gm", name: "ICD-10-GM", marker: /Bundesinstitut für Arzneimittel und Medizinprodukte/, ruleset: "Icd10GmSource" },
  { system: "http://fhir.de/CodeSystem/bfarm/ops", name: "OPS", marker: /Bundesinstitut für Arzneimittel und Medizinprodukte/, ruleset: "OpsSource" },
  { system: "http://terminology.hl7.org/CodeSystem/icd-o-3", name: "ICD-O-3", marker: /ICD-O-3-Kodes, -Begriffe und -Texte © Bundesinstitut für Arzneimittel und Medizinprodukte/, ruleset: "IcdO3Source" },
];
const FLOATING = /^(current|latest|dev|cibuild|.*\.x)$/i;
const PLACEHOLDER = /\{\{[A-Z][A-Z0-9_]*\}\}/;

// kind -> resource types that may carry it
export const KINDS = {
  pr: ["StructureDefinition"], ext: ["StructureDefinition"],
  vs: ["ValueSet"], cs: ["CodeSystem"], cm: ["ConceptMap"], sm: ["StructureMap"],
  pd: ["PlanDefinition"], ad: ["ActivityDefinition"], qst: ["Questionnaire"],
  cps: ["CapabilityStatement"], od: ["OperationDefinition"], exa: null,
};
const CONFORMANCE = new Set(Object.values(KINDS).flat().filter(Boolean));
const ID = new RegExp(`^mihub-(${Object.keys(KINDS).join("|")})-[a-z0-9]+(-[a-z0-9]+)+$`);
// Logical models use one UpperCamelCase word as id, name and root of the element
// paths, like the models of the EHDS and of HL7 Europe. Invariant eld-20 allows
// only letters and digits in the first part of an element path.
const LOGICAL_ID = /^MiHUB([A-Z][a-z0-9]+)([A-Z][A-Za-z0-9]*)$/;

/** Problems of the names of a logical model. Empty when they follow the rule. */
export function logicalModelErrors(json) {
  const out = []; const id = json.id ?? "";
  if (!LOGICAL_ID.test(id)) out.push(`id "${id}" of a logical model does not follow MiHUB<Module><Name>`);
  if (json.name !== id) out.push(`name "${json.name}" of the logical model must equal the id "${id}"`);
  for (const key of ["url", "type"]) if ((json[key] ?? "").split("/").pop() !== id) out.push(`${key} "${json[key]}" of the logical model must end with the id "${id}"`);
  return out;
}

/** Reads the parts of sushi-config.yaml the check needs. Line based, no YAML library. */
export function readSushiConfig(text) {
  const cfg = { dependencies: {}, parameters: {}, pages: [] };
  let block = null; let listKey = null;
  for (const raw of text.split("\n")) {
    const line = raw.replace(/\s+#.*$/, "").replace(/\s+$/, "");
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const top = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (top) {
      block = null; listKey = null;
      const [, key, value] = top;
      if (["dependencies", "parameters", "pages"].includes(key)) block = key;
      else if (value) cfg[key] = value.replace(/^["']|["']$/g, "");
      continue;
    }
    if (block === "dependencies") {
      const m = line.match(/^  ([\w.-]+):\s*(.*)$/);
      if (m) { cfg.dependencies[m[1]] = m[2].replace(/^["']|["']$/g, ""); listKey = m[1]; continue; }
      const v = line.match(/^    version:\s*(.+)$/);
      if (v && listKey) cfg.dependencies[listKey] = v[1].replace(/^["']|["']$/g, "");
    } else if (block === "parameters") {
      const m = line.match(/^  ([\w-]+):\s*(.*)$/);
      if (m) { listKey = m[1]; cfg.parameters[listKey] = m[2] ? [m[2].replace(/^["']|["']$/g, "")] : []; continue; }
      const item = line.match(/^    - (.+)$/);
      if (item && listKey) cfg.parameters[listKey].push(item[1].replace(/^["']|["']$/g, ""));
    } else if (block === "pages") {
      const m = line.match(/^\s+([\w.-]+\.(md|xml|html)):/);
      if (m) cfg.pages.push(m[1]);
    }
  }
  return cfg;
}

function listFiles(dir, filter = () => true, rel = "") {
  if (!fs.existsSync(path.join(dir, rel))) return [];
  const out = [];
  for (const e of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) {
    const r = path.join(rel, e.name);
    if (e.isDirectory()) out.push(...listFiles(dir, filter, r));
    else if (e.isFile() && filter(r)) out.push(r);
  }
  return out;
}

/** All SNOMED CT codes inside a JSON value: Coding, ValueSet concepts and filters. */
export function snomedCodes(node, out = { codes: new Set(), filters: 0 }) {
  if (Array.isArray(node)) node.forEach((n) => snomedCodes(n, out));
  else if (node && typeof node === "object") {
    if (node.system === SNOMED) {
      const hasCode = typeof node.code === "string";
      const concepts = Array.isArray(node.concept) ? node.concept : [];
      const filters = Array.isArray(node.filter) ? node.filter : [];
      if (hasCode) out.codes.add(node.code);
      concepts.forEach((c) => c?.code && out.codes.add(c.code));
      out.filters += filters.length;
      // An include of the whole code system: nothing but system and version.
      const rest = Object.keys(node).filter((k) => k !== "system" && k !== "version");
      if (!hasCode && rest.length === 0) out.filters += 1;
    }
    Object.values(node).forEach((v) => snomedCodes(v, out));
  }
  return out;
}

export function readAllowlist(file) {
  if (!fs.existsSync(file)) return new Set();
  return new Set(fs.readFileSync(file, "utf8").split("\n").map((l) => l.replace(/#.*$/, "").trim()).filter(Boolean));
}

// Reads the simple refset file of a Global Patient Set release
// (der2_Refset_GPSSimpleSnapshot_INT_<date>.txt) and returns the active codes.
// The file stays outside the repository.
export function readGps(file) {
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
  const head = lines[0].split("\t");
  const active = head.indexOf("active"); const code = head.indexOf("referencedComponentId");
  if (active < 0 || code < 0) throw new Error(`${file} is not a refset file of the Global Patient Set`);
  const out = new Set();
  for (const line of lines.slice(1)) { const c = line.split("\t"); if (c[active] === "1") out.add(c[code]); }
  return out;
}

export function check(root, { gpsFile = process.env.SNOMED_GPS_FILE } = {}) {
  const errors = []; const skipped = [];
  const err = (rule, msg) => errors.push(`${rule} ${msg}`);
  const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
  const exists = (rel) => fs.existsSync(path.join(root, rel));

  // C1
  const textFiles = [
    ...["sushi-config.yaml", "ig.ini", "README.md", "CITATION.cff", "NOTICE.md", "release-please-config.json"].filter(exists),
    ...listFiles(root, (f) => /\.(md|fsh|xml|json|po|txt|ya?ml)$/.test(f), "input"),
    ...listFiles(root, (f) => /\.ya?ml$/.test(f), ".github"),
  ];
  for (const rel of textFiles) {
    if (PLACEHOLDER.test(rel)) err("C1", `${rel}: placeholder in the file name`);
    read(rel).split("\n").forEach((line, i) => {
      const m = line.match(PLACEHOLDER);
      if (m) err("C1", `${rel}:${i + 1}: placeholder ${m[0]} is left`);
    });
  }

  if (!exists("sushi-config.yaml")) { err("C2", "sushi-config.yaml is missing"); return { errors, skipped }; }
  const cfg = readSushiConfig(read("sushi-config.yaml"));

  // C2, C3
  if (!SEMVER.test(cfg.version ?? "")) err("C2", `version "${cfg.version}" is not SemVer with -alpha.N, -ballot.N or -rc.N`);
  if (!(cfg.canonical ?? "").startsWith(CANONICAL_BASE)) err("C3", `canonical "${cfg.canonical}" does not start with ${CANONICAL_BASE}`);
  if (cfg.id !== cfg.packageId) err("C3", `id "${cfg.id}" must equal packageId "${cfg.packageId}"`);

  // C4
  const p = cfg.parameters;
  if (p["i18n-default-lang"]?.[0] !== "de") err("C4", "parameters.i18n-default-lang must be de");
  if (!p["i18n-lang"]?.includes("en")) err("C4", "parameters.i18n-lang must list en");
  if (!p["translation-sources"]?.includes("input/translations/en")) err("C4", "parameters.translation-sources must list input/translations/en");

  // C5
  for (const [name, version] of Object.entries(cfg.dependencies)) {
    if (!version || FLOATING.test(version)) err("C5", `dependency ${name} has the floating version "${version}"`);
  }

  // C6
  const ini = exists("ig.ini") ? read("ig.ini") : "";
  if (!ini.startsWith("[IG]")) err("C6", "ig.ini must start with [IG] in line 1");
  const template = ini.match(/^\s*template\s*=\s*(\S+)\s*$/m)?.[1];
  if (!template || !TEMPLATE_URL.test(template)) err("C6", `ig.ini template "${template}" is not ig-template-mihub at a release tag`);
  let trusted = [];
  try { trusted = JSON.parse(read(".github/fhir-settings.json")).trustedTemplates ?? []; } catch { err("C6", ".github/fhir-settings.json is missing or not JSON"); }
  if (template && !trusted.includes(template)) err("C6", `.github/fhir-settings.json does not trust ${template}`);
  if (trusted.includes("all")) err("C6", "trustedTemplates must not contain all");

  // C7
  const dePages = listFiles(root, (f) => f.endsWith(".md"), "input/pagecontent").map((f) => path.basename(f));
  const enPages = new Set(listFiles(root, (f) => f.endsWith(".md"), "input/translations/en/pagecontent").map((f) => path.basename(f)));
  for (const page of dePages) if (!enPages.has(page)) err("C7", `input/translations/en/pagecontent/${page} is missing`);
  for (const page of enPages) if (!dePages.includes(page)) err("C7", `input/translations/en/pagecontent/${page} has no German page`);
  for (const page of cfg.pages.filter((f) => f.endsWith(".md"))) if (!dePages.includes(page)) err("C7", `page ${page} of sushi-config.yaml is not in input/pagecontent`);
  if (!exists("input/translations/en/includes/menu.xml")) err("C7", "input/translations/en/includes/menu.xml is missing");
  if (cfg.id && !exists(`input/translations/en/ImplementationGuide-${cfg.id}.po`)) err("C7", `input/translations/en/ImplementationGuide-${cfg.id}.po is missing`);

  // C8 to C11 and C13 on generated resources
  const allow = readAllowlist(path.join(root, "terminology/snomed-gps-allowlist.txt"));
  if (gpsFile) {
    const gps = readGps(gpsFile);
    for (const code of allow) if (!gps.has(code)) err("C11", `terminology/snomed-gps-allowlist.txt: ${code} is not an active member of the Global Patient Set in ${path.basename(gpsFile)}`);
  } else if (allow.size) skipped.push("C11 against a Global Patient Set release: set SNOMED_GPS_FILE or pass --gps-file");
  const checkSnomed = (rel, json, isConformance) => {
    const found = snomedCodes(json);
    if (!found.codes.size && !found.filters) return;
    if (isConformance && !/SNOMED/.test(json.copyright ?? "")) err("C10", `${rel}: uses SNOMED CT codes without the SNOMED notice (insert SnomedLicense)`);
    for (const code of found.codes) if (!allow.has(code)) err("C11", `${rel}: SNOMED CT code ${code} is not in terminology/snomed-gps-allowlist.txt`);
    if (found.filters) err("C11", `${rel}: ${found.filters} SNOMED CT filter(s) or whole-system include(s) cannot be checked against the Global Patient Set. List the codes instead.`);
  };
  const checkNotices = (rel, json) => {
    const text = JSON.stringify(json);
    for (const n of NOTICES) {
      if (text.includes(`"${n.system}"`) && !n.marker.test(json.copyright ?? "")) err("C10", `${rel}: uses codes of ${n.name} without the notice of the publisher (insert ${n.ruleset})`);
    }
  };
  const generated = "fsh-generated/resources";
  if (!exists(generated)) skipped.push("C8, C9, C10, C11, C13 on generated resources: run SUSHI first");
  else {
    for (const file of listFiles(root, (f) => f.endsWith(".json"), generated)) {
      let json;
      try { json = JSON.parse(read(file)); } catch { err("C8", `${file}: not JSON`); continue; }
      const type = json.resourceType; const id = json.id ?? "";
      if (type === "ImplementationGuide") continue;
      const isConformance = CONFORMANCE.has(type);
      if (id.length > 64) err("C8", `${file}: id is longer than 64 characters`);
      const m = id.match(ID);
      if (type === "StructureDefinition" && json.kind === "logical") logicalModelErrors(json).forEach((e) => err("C8", `${file}: ${e}`));
      else if (!m) err("C8", `${file}: id "${id}" does not follow mihub-<kind>-<module>-<name>`);
      else {
        const kind = m[1];
        if (isConformance && !KINDS[kind]?.includes(type)) err("C8", `${file}: kind "${kind}" does not fit ${type}`);
        if (!isConformance && kind !== "exa") err("C8", `${file}: ${type} is an instance and needs the kind "exa"`);
        if (type === "StructureDefinition") {
          const want = json.type === "Extension" ? "ext" : "pr";
          if (kind !== want) err("C8", `${file}: this StructureDefinition needs the kind "${want}"`);
        }
      }
      if (isConformance && cfg.canonical && !(json.url ?? "").startsWith(`${cfg.canonical}/`)) {
        const special = p["special-url"] ?? [];
        if (!special.includes(json.url)) err("C9", `${file}: url "${json.url}" is outside ${cfg.canonical} and not listed under special-url`);
      }
      checkSnomed(file, json, isConformance);
      if (isConformance) checkNotices(file, json);
      if (type === "PlanDefinition" || type === "ActivityDefinition") {
        for (const key of ["url", "version", "title", "description"]) if (!json[key]) err("C13", `${file}: ${key} is missing`);
        if (json.version && json.version !== cfg.version) err("C13", `${file}: version "${json.version}" differs from the version "${cfg.version}" of the IG (insert DefinitionVersion)`);
      }
    }
  }
  for (const file of listFiles(root, (f) => f.endsWith(".json"), "input/resources")) {
    try { const json = JSON.parse(read(file)); checkSnomed(file, json, CONFORMANCE.has(json.resourceType)); } catch { err("C8", `${file}: not JSON`); }
  }
  // SNOMED codes written in pages
  for (const file of [...listFiles(root, (f) => f.endsWith(".md"), "input/pagecontent"), ...listFiles(root, (f) => f.endsWith(".md"), "input/translations")]) {
    for (const m of read(file).matchAll(/(?:snomed\.info\/sct[|#\s"`]*|\$sct#)(\d{6,18})/g)) {
      if (!allow.has(m[1])) err("C11", `${file}: SNOMED CT code ${m[1]} is not in terminology/snomed-gps-allowlist.txt`);
    }
  }

  // C12
  for (const file of listFiles(root, (f) => /\.ya?ml$/.test(f), ".github")) {
    read(file).split("\n").forEach((line, i) => {
      if (/medizininformatik-initiative/i.test(line)) err("C12", `${file}:${i + 1}: refers to a repository of the Medical Informatics Initiative`);
      const uses = line.match(/^\s*(?:-\s*)?uses:\s*([^\s#]+)/);
      if (uses && !uses[1].startsWith("./") && !/@[0-9a-f]{40}$/.test(uses[1])) err("C12", `${file}:${i + 1}: "${uses[1]}" is not pinned to a commit`);
    });
  }
  return { errors, skipped };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf("--root");
  const root = path.resolve(i > 0 ? process.argv[i + 1] : path.join(path.dirname(fileURLToPath(import.meta.url)), ".."));
  const g = process.argv.indexOf("--gps-file");
  const { errors, skipped } = check(root, g > 0 ? { gpsFile: path.resolve(process.argv[g + 1]) } : {});
  skipped.forEach((s) => console.log(`skipped: ${s}`));
  errors.forEach((e) => console.error(`error: ${e}`));
  console.log(errors.length ? `${errors.length} convention error(s).` : "Convention check passed.");
  process.exit(errors.length ? 1 : 0);
}
