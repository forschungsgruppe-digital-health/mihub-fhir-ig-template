# mihub-fhir-ig-template

> **Not for production use — AI-generated working basis.** This template repository was
> created by *vibe coding* with an AI coding agent, not by *augmented coding*:
> the content, scripts, workflows and documentation were generated largely
> autonomously and have not been reviewed line by line by a human. It is a
> working basis of the research group. Do not use it in production or in any
> clinical setting.

Template repository for the FHIR Implementation Guides of MiHUB. It holds three things:

1. the **skeleton of an IG**: configuration, German pages with a complete English translation, example profile, RuleSets for licence notices,
2. the **reusable GitHub workflows** that every MiHUB IG calls at a pinned commit (`ci_build.yml`, `ci_validation.yml`),
3. the **conventions** and the scripts that check them.

The page design comes from the IG Publisher template [ig-template-mihub](https://github.com/forschungsgruppe-digital-health/ig-template-mihub), referenced by a fixed release tag.

Method and structure follow [mii-kds-module-template](https://github.com/medizininformatik-initiative/mii-kds-module-template) v1.0.3 of the Medical Informatics Initiative (CC BY 4.0). No workflow, package cache or server of the MII is used. See [NOTICE.md](NOTICE.md) and [docs/upstream.md](docs/upstream.md).

## Create a new IG

1. Create the repository from this template on GitHub ("Use this template").
2. Run the conversion once in the new repository:

   ```bash
   node scripts/new-ig.mjs \
     --slug lung-cancer-pathway \
     --title-de "FHIR-Implementierungsleitfaden für den Patientenpfad Lungenkrebs" \
     --title-en "Lung Cancer Patient Pathway FHIR Implementation Guide" \
     --package-id de.mihub.lung-cancer-pathway \
     --canonical https://mihub.digital/fhir/lung-cancer-pathway \
     --repo mihub-lung-cancer-pathway-fhir-ig \
     --license CC-BY-SA-4.0 \
     --name MiHUBLungCancerPathway \
     --version 0.1.0
   ```

   The script copies the files of the IG from `ig-files/` to the root, removes the files that belong to the template only, replaces the placeholders in contents and file names, and stops when one is left. `--dry-run` prints the steps without writing.
3. Build: `bash scripts/build-local.sh`. Check: `node scripts/convention-check.mjs`.
4. Commit and push. The workflow `IG build` runs.

| Placeholder | Meaning | Example |
| --- | --- | --- |
| `{{IG_SLUG}}` | short name | `lung-cancer-pathway` |
| `{{IG_TITLE_DE}}` | German title, the title of the IG | |
| `{{IG_TITLE_EN}}` | English title, goes into the `.po` file | |
| `{{PACKAGE_ID}}` | package id and id of the IG, starts with `de.mihub.` | `de.mihub.lung-cancer-pathway` |
| `{{CANONICAL}}` | canonical base | `https://mihub.digital/fhir/lung-cancer-pathway` |
| `{{REPO_NAME}}` | repository name without the organisation | |
| `{{LICENSE}}` | SPDX id: `CC-BY-4.0`, `CC-BY-SA-4.0` or `CC0-1.0` | |
| `{{IG_NAME}}` | computable name | `MiHUBLungCancerPathway` |
| `{{VERSION}}` | SemVer | `0.1.0` |
| `{{TEMPLATE_REF}}`, `{{TEMPLATE_VERSION}}` | commit and tag of this template for the workflow pins. The script looks them up | |

## Work on the template

```bash
node --test scripts/*.test.mjs
node scripts/new-ig.mjs --target /tmp/test-ig --template-ref "$(git rev-parse HEAD)" --slug demo ...   # a test IG beside the template
```

The workflow `Template self-test` runs the tests and builds the self-check IG on every push. This repository itself does not build: `sushi-config.yaml` carries placeholders.

## Documentation

| File | Content |
| --- | --- |
| [docs/conventions.md](docs/conventions.md) | identifiers, versions, language, terminology and licence rules, the rules of the convention check |
| [docs/build.md](docs/build.md) | local build, tool versions, packages the publisher refuses, packages without snapshots |
| [docs/workflows.md](docs/workflows.md) | workflows, variables, what is switched off |
| [docs/upstream.md](docs/upstream.md) | what was taken from the MII template and what was not |
| [docs/adr/](docs/adr/README.md) | decisions |

## Licence

CC BY 4.0, see [LICENSE](LICENSE). An IG created from the template carries its own licence. Use of AI tools is disclosed in [AI_USAGE.md](AI_USAGE.md).
