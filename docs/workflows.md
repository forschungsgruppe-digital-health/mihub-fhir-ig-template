# Workflows

## In the template repository

| Workflow | Purpose |
| --- | --- |
| `ci_build.yml` | reusable: prepare, snapshots, SUSHI, convention check, IG Publisher, QA gate, artifacts |
| `ci_validation.yml` | reusable: second validation run with the HL7 Java validator against a second terminology server |
| `template-selftest.yml` | unit tests, then build and validation of the self-check IG |
| `release-please.yml` | release pull request and tag of the template |
| `pr-title.yml` | title of a pull request follows Conventional Commits |

## In an IG repository

| Workflow | Purpose |
| --- | --- |
| `ig-build.yml` | calls `ci_build.yml` and `ci_validation.yml` at a pinned commit of the template |
| `release.yml` | Release Please. After a release it builds the package and attaches it to the GitHub release |
| `pr-title.yml` | as above |

The first release of a guide is 0.1.0. `initial-version` in `release-please-config.json` sets it, because Release Please proposes 1.0.0 for a repository without a release (source: `schemas/config.json` and `src/strategies/base.ts` of googleapis/release-please, read 2026-12-25).

Dependabot proposes updates of all pinned actions and of the pin to the template once a week.

## Variables

No workflow needs a secret.

| Variable | Default | Effect |
| --- | --- | --- |
| `TX_SERVER` | `https://tx.fhir.org` | terminology server of the build. It routes German terminologies to `tx.fhir.de` |
| `TX_SERVER_VALIDATION` | `https://tx.fhir.de/fhir` | terminology server of the second validation run |
| `ENABLE_VALIDATION` | on | `false` skips the second validation run |
| `ENABLE_CONVENTION_CHECK` | on | `false` skips the convention check in the build |
| `ENABLE_SNAPSHOT_DEPENDENCIES` | on | `false` skips the snapshot step |
| `ENABLE_RELEASE_PLEASE` | on | `false` switches Release Please off |

The second validation run reports and does not fail a pull request by default. `tx.fhir.de` does not carry the international edition of SNOMED CT, so errors there need a look and are not always real.

## Settings a maintainer has to make

- While `mihub-fhir-ig-template` is private: Settings, Actions, General, Access, "Accessible from repositories in the organisation". Otherwise an IG repository cannot call the reusable workflows.
- `ig-template-mihub` must be public and carry the release tag named in `ig.ini`. The IG Publisher downloads the template without credentials.
- Settings, Actions, General, Workflow permissions: allow GitHub Actions to create pull requests, for Release Please.

## Not part of the template yet

| Thing | State |
| --- | --- |
| Publication to `https://mihub.digital/fhir` (`go-publish`) | not built. Needed before the first formal publication. The canonical host has not been confirmed |
| Preview of branches on GitHub Pages | not built. The rendered guide is the artifact `ig-site` of a run. The job `pages` of `ig-build.yml` publishes the build of `main` on GitHub Pages once Pages is switched on with the source "GitHub Actions". That page is the continuous build and not a release |
| Comparison with the previous version, gate "0 new errors against main" | not built. The gate is an absolute limit, default 0 errors |
| Link check of the rendered guide | the IG Publisher reports broken links in the QA report. They do not fail the build |
| Sync of scripts from the template into existing IGs | not built. Copy changed scripts by hand until then |
| SU-TermServ, packages from the BfArM server, Simplifier, Zulip, Firely validation | left out on purpose, see `docs/adr` in the template repository |
