# Conventions

`node scripts/convention-check.mjs` checks the rules marked C1 to C13. Run SUSHI first.

## Identifiers (C8, C9)

| Thing | Rule | Example |
| --- | --- | --- |
| Package id and id of the IG | `de.mihub.<slug>` | `de.mihub.lung-cancer-pathway` |
| Canonical | `https://mihub.digital/fhir/<slug>` (C3) | |
| Resource id | `mihub-<kind>-<module>-<name>`, lowercase, at most 64 characters | `mihub-pr-screening-smoking-status` |
| Resource name | English, `MiHUB_<KIND>_<Module>_<Name>` | `MiHUB_PR_Screening_SmokingStatus` |
| Logical model | `MiHUB<Module><Name>` in UpperCamelCase without separators. Id, name and the last part of `url` and `type` are the same word | `MiHUBScreeningDataElements` |

Kinds: `pr` profile, `ext` extension, `vs` ValueSet, `cs` CodeSystem, `cm` ConceptMap, `sm` StructureMap, `pd` PlanDefinition, `ad` ActivityDefinition, `qst` Questionnaire, `cps` CapabilityStatement, `od` OperationDefinition, `exa` example and every other instance.

### Why logical models differ

The id of a logical model becomes the first part of every element path. The invariant `eld-20` of FHIR allows only letters and digits there. An id with hyphens gives one warning per element.

| Source | Identifier of a logical model | Hyphens in the element path |
| --- | --- | --- |
| EHDS models of Xt-EHR (`xtehr.eu.ehds.models` 1.0.0) | `EHDSCarePlan`. Id, name, `url` and `type` end with the same word | no |
| HL7 Europe, the FHIR side of the EEHRxF (`hl7.fhir.eu.laboratory` 0.1.1, `hl7.fhir.eu.hdr` 0.1.0-ballot, `cancer-common` 1.0.0-ballot) | `LabReport`, `CancerStage`. The final guides hold no models of their own and use the EHDS models | no |
| xShare (`hl7-eu/xshare-careplan` 0.1.0) | `CarePlanXShare` | no |
| Medical Informatics Initiative | `mii-lm-<module>`. Several modules set `type` to a separate word such as `Person` | partly |
| gematik | no common pattern, for example `GEM-ERP-LOG-MedicationDispense` and `VSDDatensatzGKV` | partly |
| KBV MIO | the nine packages checked hold no logical models | |

The rule follows the European pattern. The prefix `MiHUB` takes the place of `EHDS`. Checked on 2026-12-25 in the packages of https://packages.fhir.org and in the repositories of the publishers.

A resource whose canonical lies outside the canonical of the IG needs an entry under `special-url` in `sushi-config.yaml`.

## Versions (C2, C5, C13)

SemVer. Pre-releases are `-alpha.N`, `-ballot.N` and `-rc.N` and nothing else, so that versions sort correctly. Release Please writes the version. While the major version is 0, a breaking change raises the minor version.

Dependencies carry exact versions. `current`, `latest`, `dev` and `x` ranges fail the check.

Every artifact states its version algorithm (SemVer) through the extension `artifact-versionAlgorithm`. The RuleSets `Publisher` and `PublisherInstance` set it.

Every PlanDefinition and ActivityDefinition carries `url`, `version`, `title` and `description` (C13). That is the minimum of the shareable profiles of CRMI. The guide does not depend on CRMI. `insert DefinitionVersion` sets the version, and Release Please raises it.

## Language (C4, C7)

German is the default language of the IG and the binding text. English is a complete translation.

- German pages are in `input/pagecontent`. Every page has an English page of the same name in `input/translations/en/pagecontent`.
- The menu exists twice: `input/includes/menu.xml` and `input/translations/en/includes/menu.xml`.
- Titles of the IG and of the pages are translated in `input/translations/en/ImplementationGuide-<id>.po`. The `msgid` must equal the German text in `sushi-config.yaml`. The publisher finds the file by its name. A wrong name is not reported by the publisher, which is why the check looks for it.
- Titles and descriptions of artifacts are German. The RuleSet `Translation` adds the English text.
- Names of resources, ids and elements are English.

## Template (C6)

`ig.ini` names `ig-template-mihub` by the URL of a release tag. The same URL is listed under `trustedTemplates` in `.github/fhir-settings.json`. No branch, no `#current`, no local copy.

## Terminology and licences (C10, C11)

1. Check the licence of a code system before you use it. Record publisher, licence, source and what implementers need on the page `terminology.md`.
2. An artifact that uses codes of SNOMED CT, LOINC, ICD-10-GM, OPS or ICD-O-3 carries the notice of the publisher in `copyright`. The RuleSets `SnomedLicense`, `LoincLicense`, `Icd10GmSource`, `OpsSource` and `IcdO3Source` hold the wording. It belongs to the publishers. `copyright` is one field: for several code systems join the notices unchanged.
3. From SNOMED CT only codes of the Global Patient Set. Every SNOMED CT code in generated resources, in `input/resources` and in pages must be listed in `terminology/snomed-gps-allowlist.txt`. Filters and includes of the whole code system fail, because they cannot be checked against the list. For a concept outside the Global Patient Set use another code system or leave `TODO(MS)`.
4. Check the list against a release of the Global Patient Set before you add a code. Download the release from https://www.snomed.org/gps and keep it outside the repository. Then run `node scripts/convention-check.mjs --gps-file <path>/der2_Refset_GPSSimpleSnapshot_INT_<date>.txt`, or set `SNOMED_GPS_FILE`. The check fails on a listed code that is not an active member. The release of 2025-07-01 has 29,577 active members. Never commit the release or parts of it.
5. TNM (UICC) and Lung-RADS (ACR) have no open licence and no notice to copy. Both publishers ask for a permission request. Without a written permission an artifact binds to a category code only and names the edition. It contains no definitions, criteria, stage groupings or tables of these works.
6. No full content of code systems that require a licence in the repository. Refer to codes. Never commit `input-cache/` or a terminology cache.
7. Download conditions of third parties are accepted by the maintainer only and recorded in an ADR.

## Workflows (C12)

Actions and reusable workflows are pinned to a full commit SHA with the version as comment. No workflow refers to a repository of the Medical Informatics Initiative.

## Placeholders (C1)

No placeholder in double curly braces is left after `scripts/new-ig.mjs` has run.

## Open content

What is not known stays as `TODO(MS): ...` or `TODO(Partner: <short name>)`. Do not guess identifiers, codes, persons, licences or approvals. A module without confirmation by its domain experts stays in status `draft`.
