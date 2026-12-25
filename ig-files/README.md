# {{IG_TITLE_EN}}

> **Not for production use — AI-generated working basis.** This implementation guide was
> created by *vibe coding* with an AI coding agent, not by *augmented coding*:
> the content, scripts, workflows and documentation were generated largely
> autonomously and have not been reviewed line by line by a human. It is a
> working basis of the research group. Do not use it in production or in any
> clinical setting.

**{{IG_TITLE_DE}}**

FHIR Implementation Guide of the MiHUB project. German is the default language of the guide and the binding text. English is a complete translation.

| | |
| --- | --- |
| Package | `{{PACKAGE_ID}}` |
| Canonical | `{{CANONICAL}}` |
| FHIR version | R4 (4.0.1) |
| Licence | {{LICENSE}}, see [LICENSE](LICENSE) and [NOTICE.md](NOTICE.md) |
| Status | Draft. Not approved for use in patient care, see [DISCLAIMER.md](DISCLAIMER.md) |

This repository was created from [mihub-fhir-ig-template](https://github.com/forschungsgruppe-digital-health/mihub-fhir-ig-template) {{TEMPLATE_VERSION}}.

## Build

```bash
bash scripts/build-local.sh          # prepare, SUSHI, IG Publisher
bash scripts/build-local.sh --sushi  # SUSHI only
node scripts/convention-check.mjs    # after SUSHI
node --test scripts/*.test.mjs
```

You need Node 22, Java 17 or newer and Ruby with Jekyll 4.4.1. [docs/build.md](docs/build.md) has the details, including packages without snapshots.

## Where things are

| Path | Content |
| --- | --- |
| `sushi-config.yaml`, `ig.ini` | configuration of the IG |
| `input/fsh` | profiles, extensions, value sets, examples in FHIR Shorthand |
| `input/pagecontent` | German pages |
| `input/translations/en` | English pages, menu and titles |
| `terminology/snomed-gps-allowlist.txt` | SNOMED CT codes the repository may contain |
| `docs/conventions.md` | identifiers, versions, language, terminology rules |

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Commits follow Conventional Commits. Use of AI tools is disclosed in [AI_USAGE.md](AI_USAGE.md).
