# Contributing

## Commits

Commits follow [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/). Types: `feat`, `fix`, `perf`, `revert`, `docs`, `build`, `ci`, `chore`, `refactor`, `test`, `style`. One logical change per commit. A breaking change needs `!` and a `BREAKING CHANGE: ` footer. Pull requests are squash-merged, so the title of the pull request follows the same rule. The workflow `PR title` checks it.

Release Please owns `CHANGELOG.md`, the version in `sushi-config.yaml` and `.release-please-manifest.json`. Do not edit them by hand.

## Before you open a pull request

```bash
node --test scripts/*.test.mjs
bash scripts/build-local.sh --sushi
node scripts/convention-check.mjs
```

A full build with `bash scripts/build-local.sh` must end with 0 errors. Do not switch a check off to get a green build. Report a failing check with its output.

## Rules for content

- German is the default language and the binding text. Every German page has an English page of the same name. Titles and descriptions of artifacts are German with an English translation.
- Identifiers, versions and canonicals follow [docs/conventions.md](docs/conventions.md).
- Examples contain synthetic data only.
- Terminologies: check the licence of a code system before you use it. From SNOMED CT only codes of the Global Patient Set, listed in `terminology/snomed-gps-allowlist.txt`. No content of code systems that require a licence in the repository.
- Modules of the MII core data set may be package dependencies. Do not copy files from their repositories.
- No internal project documents, no secrets, no real patient data.

## AI tools

Use of AI tools is disclosed in [AI_USAGE.md](AI_USAGE.md). AI-assisted commits carry a `Co-Authored-By` trailer.
