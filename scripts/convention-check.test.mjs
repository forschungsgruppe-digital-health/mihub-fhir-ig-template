import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { check, readGps, readSushiConfig, snomedCodes } from "./convention-check.mjs";

const TEMPLATE = "https://github.com/forschungsgruppe-digital-health/ig-template-mihub/tree/v0.1.0";
const NOTICE = "This material includes SNOMED Clinical Terms® (SNOMED CT®) ...";

function repo(overrides = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "cc-"));
  const files = {
    "sushi-config.yaml": `id: de.mihub.demo\npackageId: de.mihub.demo\ncanonical: https://mihub.digital/fhir/demo\nversion: 0.1.0 # x-release-please-version\ndependencies:\n  de.basisprofil.r4: 1.6.0\nparameters:\n  i18n-default-lang: de\n  i18n-lang:\n    - en\n  translation-sources:\n    - input/translations/en\npages:\n  index.md:\n    title: Startseite\n`,
    "ig.ini": `[IG]\nig = fsh-generated/resources/ImplementationGuide-de.mihub.demo.json\ntemplate = ${TEMPLATE}\n`,
    ".github/fhir-settings.json": JSON.stringify({ trustedTemplates: [TEMPLATE] }),
    ".github/workflows/build.yml": `jobs:\n  a:\n    steps:\n      - uses: actions/checkout@${"a".repeat(40)} # v1\n`,
    "input/pagecontent/index.md": "Start\n",
    "input/translations/en/pagecontent/index.md": "Home\n",
    "input/translations/en/includes/menu.xml": "<ul/>\n",
    "input/translations/en/ImplementationGuide-de.mihub.demo.po": "",
    "terminology/snomed-gps-allowlist.txt": "# list\n38341003 # hypertension\n",
    "fsh-generated/resources/StructureDefinition-mihub-pr-core-patient.json": JSON.stringify({ resourceType: "StructureDefinition", id: "mihub-pr-core-patient", url: "https://mihub.digital/fhir/demo/StructureDefinition/mihub-pr-core-patient", type: "Patient", kind: "resource" }),
    ...overrides,
  };
  for (const [rel, content] of Object.entries(files)) {
    if (content === null) continue;
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    fs.writeFileSync(path.join(root, rel), content);
  }
  return root;
}
const rules = (root) => check(root).errors.map((e) => e.split(" ")[0]);
const sd = (o) => JSON.stringify({ resourceType: "StructureDefinition", type: "Patient", kind: "resource", ...o });

test("a clean repository passes", () => {
  assert.deepEqual(check(repo()).errors, []);
});

test("C1 finds a placeholder", () => {
  assert.ok(rules(repo({ "input/pagecontent/index.md": `${"{"}{IG_TITLE_DE}}\n` })).includes("C1"));
});

test("C1 ignores Liquid and GitHub expressions", () => {
  const root = repo({ "input/pagecontent/index.md": "{{site.data.repo.url}} ${{ vars.TX_SERVER }}\n" });
  assert.deepEqual(check(root).errors, []);
});

test("C2 rejects a pre-release name outside the three allowed ones", () => {
  const cfg = fs.readFileSync(path.join(repo(), "sushi-config.yaml"), "utf8");
  assert.ok(rules(repo({ "sushi-config.yaml": cfg.replace("0.1.0", "0.1.0-draft.1") })).includes("C2"));
  assert.ok(rules(repo({ "sushi-config.yaml": cfg.replace("0.1.0", "2026.0.1-beta") })).includes("C2"));
  assert.deepEqual(check(repo({ "sushi-config.yaml": cfg.replace("0.1.0", "1.0.0-rc.2") })).errors, []);
});

test("C3 rejects a canonical outside mihub.digital", () => {
  const cfg = fs.readFileSync(path.join(repo(), "sushi-config.yaml"), "utf8");
  assert.ok(rules(repo({ "sushi-config.yaml": cfg.replace("https://mihub.digital/fhir/demo", "https://example.org/fhir/demo") })).includes("C3"));
});

test("C4 requires German as default language", () => {
  const cfg = fs.readFileSync(path.join(repo(), "sushi-config.yaml"), "utf8");
  assert.ok(rules(repo({ "sushi-config.yaml": cfg.replace("i18n-default-lang: de", "i18n-default-lang: en") })).includes("C4"));
});

test("C5 rejects floating dependency versions", () => {
  const cfg = fs.readFileSync(path.join(repo(), "sushi-config.yaml"), "utf8");
  for (const v of ["current", "latest", "dev", "1.6.x"]) {
    assert.ok(rules(repo({ "sushi-config.yaml": cfg.replace("1.6.0", v) })).includes("C5"), v);
  }
});

test("C6 requires the template at a release tag and trusted", () => {
  const ini = (t) => `[IG]\nig = x\ntemplate = ${t}\n`;
  assert.ok(rules(repo({ "ig.ini": ini("https://github.com/forschungsgruppe-digital-health/ig-template-mihub") })).includes("C6"));
  assert.ok(rules(repo({ "ig.ini": ini("https://github.com/forschungsgruppe-digital-health/ig-template-mihub/tree/main") })).includes("C6"));
  assert.ok(rules(repo({ "ig.ini": ini("https://github.com/medizininformatik-initiative/ig-template-mii-kds") })).includes("C6"));
  assert.ok(rules(repo({ ".github/fhir-settings.json": JSON.stringify({ trustedTemplates: [] }) })).includes("C6"));
  assert.ok(rules(repo({ "ig.ini": `; comment\n${ini(TEMPLATE)}` })).includes("C6"));
});

test("C7 requires an English page for every German page", () => {
  assert.ok(rules(repo({ "input/pagecontent/extra.md": "x\n" })).includes("C7"));
  assert.ok(rules(repo({ "input/translations/en/ImplementationGuide-de.mihub.demo.po": null })).includes("C7"));
});

test("C8 rejects wrong ids", () => {
  const f = "fsh-generated/resources/StructureDefinition-x.json";
  const url = "https://mihub.digital/fhir/demo/StructureDefinition/x";
  for (const id of ["MII-PR-Person-Patient", "mihub-pr-patient", "mihub-xx-core-patient", "example-patient", "mihub-vs-core-patient", "mihub-ext-core-patient"]) {
    assert.ok(rules(repo({ [f]: sd({ id, url }) })).includes("C8"), id);
  }
  assert.ok(rules(repo({ [f]: sd({ id: `mihub-pr-core-${"a".repeat(60)}`, url }) })).includes("C8"));
  assert.ok(rules(repo({ "fsh-generated/resources/Patient-p.json": JSON.stringify({ resourceType: "Patient", id: "mihub-pr-core-max" }) })).includes("C8"));
  assert.deepEqual(check(repo({ "fsh-generated/resources/Patient-p.json": JSON.stringify({ resourceType: "Patient", id: "mihub-exa-core-max" }) })).errors, []);
  assert.deepEqual(check(repo({ [f]: sd({ id: "mihub-ext-core-flag", type: "Extension", kind: "complex-type", url }) })).errors, []);
});

test("C8 asks for one UpperCamelCase word for logical models", () => {
  const f = "fsh-generated/resources/StructureDefinition-x.json";
  const base = "https://mihub.digital/fhir/demo/StructureDefinition/";
  const lm = (id, o = {}) => repo({ [f]: sd({ id, name: id, kind: "logical", url: base + id, type: base + id, ...o }) });
  assert.deepEqual(check(lm("MiHUBCoreDataElements")).errors, []);
  for (const id of ["mihub-lm-core-data-elements", "MiHUB_LM_Core", "MiHUBCore", "CoreDataElements", "MiHUBcoreData"]) assert.ok(rules(lm(id)).includes("C8"), id);
  assert.deepEqual(rules(lm("MiHUBCoreDataElements", { name: "MiHUB_LM_Core_DataElements" })), ["C8"]);
  assert.deepEqual(rules(lm("MiHUBCoreDataElements", { type: `${base}DataElements` })), ["C8"]);
  assert.deepEqual(rules(lm("MiHUBCoreDataElements", { url: `${base}DataElements` })), ["C8"]);
  // The word pattern is for logical models only.
  assert.ok(rules(repo({ [f]: sd({ id: "MiHUBCorePatient", name: "MiHUBCorePatient", url: `${base}MiHUBCorePatient` }) })).includes("C8"));
});

test("C9 rejects a canonical outside the IG unless it is a special-url", () => {
  const f = "fsh-generated/resources/StructureDefinition-x.json";
  const other = "https://mihub.digital/fhir/other/StructureDefinition/mihub-pr-core-x";
  assert.ok(rules(repo({ [f]: sd({ id: "mihub-pr-core-x", url: other }) })).includes("C9"));
  const cfg = fs.readFileSync(path.join(repo(), "sushi-config.yaml"), "utf8").replace("pages:", `  special-url:\n    - ${other}\npages:`);
  assert.deepEqual(check(repo({ "sushi-config.yaml": cfg, [f]: sd({ id: "mihub-pr-core-x", url: other }) })).errors, []);
});

test("C10 and C11 guard SNOMED CT", () => {
  const f = "fsh-generated/resources/ValueSet-v.json";
  const vs = (o, concept) => JSON.stringify({ resourceType: "ValueSet", id: "mihub-vs-core-v", url: "https://mihub.digital/fhir/demo/ValueSet/mihub-vs-core-v", compose: { include: [concept] }, ...o });
  const listed = { system: "http://snomed.info/sct", concept: [{ code: "38341003" }] };
  assert.deepEqual(check(repo({ [f]: vs({ copyright: NOTICE }, listed) })).errors, []);
  assert.deepEqual(rules(repo({ [f]: vs({}, listed) })), ["C10"]);
  assert.deepEqual(rules(repo({ [f]: vs({ copyright: NOTICE }, { system: "http://snomed.info/sct", concept: [{ code: "254637007" }] }) })), ["C11"]);
  assert.deepEqual(rules(repo({ [f]: vs({ copyright: NOTICE }, { system: "http://snomed.info/sct", filter: [{ property: "concept", op: "is-a", value: "38341003" }] }) })), ["C11"]);
  assert.deepEqual(rules(repo({ [f]: vs({ copyright: NOTICE }, { system: "http://snomed.info/sct" }) })), ["C11"]);
  assert.deepEqual(rules(repo({ "input/pagecontent/index.md": "Code `$sct#254637007`\n", "input/translations/en/pagecontent/index.md": "x\n" })), ["C11"]);
});

test("snomedCodes finds pattern codings in profiles", () => {
  const found = snomedCodes({ differential: { element: [{ patternCodeableConcept: { coding: [{ system: "http://snomed.info/sct", code: "38341003" }] } }] } });
  assert.deepEqual([...found.codes], ["38341003"]);
  assert.equal(found.filters, 0);
});

test("C12 guards workflows", () => {
  const wf = (uses) => `jobs:\n  a:\n    steps:\n      - uses: ${uses}\n`;
  assert.ok(rules(repo({ ".github/workflows/build.yml": wf("actions/checkout@v4") })).includes("C12"));
  assert.ok(rules(repo({ ".github/workflows/build.yml": wf(`medizininformatik-initiative/mii-kds-module-template/.github/workflows/ci_build.yml@${"a".repeat(40)}`) })).includes("C12"));
  assert.deepEqual(check(repo({ ".github/workflows/build.yml": wf("./.github/workflows/ci_build.yml") })).errors, []);
});

test("C13 asks for the minimum of definitions", () => {
  const f = "fsh-generated/resources/PlanDefinition-p.json";
  const pd = (o) => repo({ [f]: JSON.stringify({ resourceType: "PlanDefinition", id: "mihub-pd-core-plan", url: "https://mihub.digital/fhir/demo/PlanDefinition/mihub-pd-core-plan", version: "0.1.0", title: "Plan", description: "Plan", ...o }) });
  assert.deepEqual(check(pd({})).errors, []);
  for (const key of ["version", "title", "description"]) assert.deepEqual(rules(pd({ [key]: undefined })), ["C13"], key);
  assert.deepEqual(rules(pd({ version: "0.0.9" })), ["C13"]);
});

test("generated-resource rules are reported as skipped without SUSHI output", () => {
  const root = repo();
  fs.rmSync(path.join(root, "fsh-generated"), { recursive: true });
  const result = check(root);
  assert.deepEqual(result.errors, []);
  assert.equal(result.skipped.filter((s) => /SUSHI/.test(s)).length, 1);
});

test("readSushiConfig reads dependencies with a version key", () => {
  const cfg = readSushiConfig("dependencies:\n  a.b:\n    version: 1.0.0\n    id: x\n  c.d: 2.0.0\n");
  assert.deepEqual(cfg.dependencies, { "a.b": "1.0.0", "c.d": "2.0.0" });
});

test("C10 asks for the notices of LOINC and the BfArM", () => {
  const f = "fsh-generated/resources/ValueSet-v.json";
  const vs = (system, copyright) => JSON.stringify({ resourceType: "ValueSet", id: "mihub-vs-core-v", url: "https://mihub.digital/fhir/demo/ValueSet/mihub-vs-core-v", copyright, compose: { include: [{ system, concept: [{ code: "x" }] }] } });
  assert.deepEqual(rules(repo({ [f]: vs("http://loinc.org") })), ["C10"]);
  assert.deepEqual(check(repo({ [f]: vs("http://loinc.org", "This material contains content from LOINC (http://loinc.org). LOINC is copyright © Regenstrief Institute, Inc. ...") })).errors, []);
  assert.deepEqual(rules(repo({ [f]: vs("http://fhir.de/CodeSystem/bfarm/icd-10-gm") })), ["C10"]);
  assert.deepEqual(rules(repo({ [f]: vs("http://fhir.de/CodeSystem/bfarm/ops", "LOINC is copyright") })), ["C10"]);
  assert.deepEqual(check(repo({ [f]: vs("http://fhir.de/CodeSystem/bfarm/ops", "Herausgegeben vom Bundesinstitut für Arzneimittel und Medizinprodukte (BfArM) ...") })).errors, []);
});

test("C10 asks for the source citation of the ICD-O-3", () => {
  const f = "fsh-generated/resources/ValueSet-v.json";
  const vs = (copyright) => JSON.stringify({ resourceType: "ValueSet", id: "mihub-vs-core-v", url: "https://mihub.digital/fhir/demo/ValueSet/mihub-vs-core-v", copyright, compose: { include: [{ system: "http://terminology.hl7.org/CodeSystem/icd-o-3", concept: [{ code: "x" }] }] } });
  assert.deepEqual(rules(repo({ [f]: vs("Herausgegeben vom Bundesinstitut für Arzneimittel und Medizinprodukte (BfArM) ...") })), ["C10"]);
  assert.deepEqual(check(repo({ [f]: vs("... ICD-O-3-Kodes, -Begriffe und -Texte © Bundesinstitut für Arzneimittel und Medizinprodukte (BfArM), ...") })).errors, []);
});

test("C11 checks the list against a Global Patient Set release when one is given", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "gps-"));
  const gps = path.join(dir, "der2_Refset_GPSSimpleSnapshot_INT_20250701.txt");
  const row = (active, code) => ["id", "20250701", active, "890195008", "787778008", code].join("\t");
  fs.writeFileSync(gps, ["id\teffectiveTime\tactive\tmoduleId\trefsetId\treferencedComponentId", row(1, "38341003"), row(0, "254637007")].join("\r\n") + "\r\n");
  assert.deepEqual([...readGps(gps)], ["38341003"]);
  assert.deepEqual(check(repo(), { gpsFile: gps }).errors, []);
  const inactive = repo({ "terminology/snomed-gps-allowlist.txt": "38341003\n254637007 # inactive member\n" });
  assert.deepEqual(check(inactive, { gpsFile: gps }).errors.map((e) => e.split(" ")[0]), ["C11"]);
  assert.match(check(repo(), { gpsFile: undefined }).skipped.join(" "), /SNOMED_GPS_FILE/);
  fs.writeFileSync(gps, "a\tb\n");
  assert.throws(() => readGps(gps), /not a refset file/);
});
