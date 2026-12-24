# AGENTS.md

Guidance for coding agents in this repository. The rules for humans are in [CONTRIBUTING.md](CONTRIBUTING.md).

## What this is

A repository for a FHIR R4 Implementation Guide of MiHUB, or the template such repositories are created from. Sources are FHIR Shorthand under `input/fsh` and Markdown pages under `input/pagecontent` (German) and `input/translations/en` (English). SUSHI and the IG Publisher generate everything else.

## Commands

```bash
node --test scripts/*.test.mjs          # unit tests
bash scripts/build-local.sh --sushi     # prepare and SUSHI
node scripts/convention-check.mjs       # after SUSHI
bash scripts/build-local.sh             # full build, needs Java, Jekyll, network
```

Run the tests and the convention check after each step. Then commit.

## Rules that must hold

- Write access only to the MiHUB FHIR IG repositories of the organisation `forschungsgruppe-digital-health`. Every other repository is read-only.
- No workflow, action, package cache or server of the Medical Informatics Initiative. `scripts/no-mii-resources.test.mjs` and rule C12 enforce it.
- Modules of the MII core data set are allowed as package dependencies. Never copy files from their repositories.
- SNOMED CT: only codes of the Global Patient Set, listed in `terminology/snomed-gps-allowlist.txt`. Never add a code to the list without checking it against the current GPS release.
- Do not guess identifiers, codes, persons, licences or approvals. Leave `TODO(MS): ...` and report it.
- Do not write licence notices of terminology publishers from memory. Take the wording from the publisher.
- Versions of tools, actions and packages are pinned. Verify a version against its primary source when you change it and record source and date next to the pin.
- Never commit `fsh-generated/`, `output/`, `input-cache/` or a terminology cache.
- Release Please owns `CHANGELOG.md` and the version fields. Do not edit them by hand.
- Secrets are entered by the maintainer. Never ask for a value and never print one.
- Keep `AI_USAGE.md` up to date when the use of AI tools changes.

## Ask the maintainer first

Creating repositories, releases, tags and pull requests. Changing repository settings. Making a repository public. Accepting download conditions of third parties, for example of the BfArM. Adding a dependency. Raising a pinned tool version.

## Writing

Repository documentation is in English. The guide is in German with an English translation. Do not separate clauses with semicolons in prose. Write separate sentences. Do not add features, dependencies or files that the task does not ask for.
