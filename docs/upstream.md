# Relation to the template of the Medical Informatics Initiative

Source: `medizininformatik-initiative/mii-kds-module-template` v1.0.3, commit `24fb6aeb5fddf946405ec79d662286adc3ec95cc`, CC BY 4.0, read on 2026-12-24.

MiHUB takes the method and none of the build resources. The upstream repository has about 15,800 lines of workflows and scripts that are bound to the organisation, the servers and the release rules of the MII. They were not copied and adapted line by line. The files of this repository were written for MiHUB along the upstream structure.

## Taken over in adapted form

| Upstream | Here |
| --- | --- |
| Reusable workflows in one place, thin callers pinned to a commit (ADR 0005, 0006) | `ci_build.yml`, `ci_validation.yml`, callers under `ig-files/.github/workflows` |
| Pinned tools with checksum and a test against drift (ADR 0007) | `scripts/toolchain.env`, `env:` blocks, `scripts/toolchain-pins.test.mjs` |
| Cleaned installation of a package the publisher refuses (ADR 0010) | `scripts/prepare-build.sh` with `scripts/preinstall-packages.txt`. Source is the FHIR registry with a checksum, not the package store of the MII |
| Snapshot step with Gefyra/fhir-pkg-tool | same action and pin |
| One command before SUSHI for all workflows | `pre-sushi-command`, default `scripts/prepare-build.sh` |
| Convention check as a script with tests | `scripts/convention-check.mjs`, rules rewritten for MiHUB |
| Page structure and bilingual layout | twelve pages, with German as default and English as translation (upstream is the other way round) |
| RuleSet `SnomedLicense` with the wording of SNOMED International | `input/fsh/rulesets/license.fsh` |
| Switches `ENABLE_*` per workflow | same idea, fewer switches |
| Template by URL and `trustedTemplates` (ADR 0004, 0008) | `ig-template-mihub` at a fixed tag. No vendored copy, no sync |

## Left out

| Upstream | Reason |
| --- | --- |
| `su-termserv-proxy`, `set-su-termserv-secrets.sh` | needs certificates of the MII. No agreement for use in GitHub Actions |
| `zts-packages` | needs acceptance of BfArM conditions by the maintainer |
| `notify-zulip`, `publish-simplifier`, `ci_dotnet_validation.yml` | accounts and channels of the MII, Firely pipeline |
| `module-release.yml`, CalVer | replaced by Release Please with SemVer |
| `go-publish.yml` and its helper scripts | bound to the canonical and the registry entry of the MII. A MiHUB version is open, see `docs/workflows.md` |
| `ig-publisher.yml` branch previews, `cleanup-gh-pages.yml`, `release-demo.yml` | open, see `docs/workflows.md` |
| `sync-ig-template`, `sync-scripts`, vendored `ig-template/` | no copy of the publisher template. Script sync is open |
| CRMI metadata profile and `kerndatensatz.meta` as default dependencies | the skeleton builds without them. An IG adds them when it needs them |
| `check-updates.mjs`, `dependency-check.yml`, `security-scan.yml` | Dependabot covers the pinned actions. The repository has no package manifest to scan |
| Dev container, issue forms, skills | not needed for the first version |

## How to follow upstream

Read the changelog of a new upstream release. Take over a change when it fixes a problem that also exists here. Record the upstream version and date in this file.
