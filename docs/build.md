# Build

## Local build

```bash
bash scripts/build-local.sh          # prepare, SUSHI, IG Publisher
bash scripts/build-local.sh --sushi  # prepare and SUSHI only
```

You need Node 22, Java 17 or newer, Ruby with Jekyll 4.4.1, Graphviz for diagrams and network access to `packages.fhir.org`, `github.com` and the terminology server. `TX_SERVER` overrides the terminology server. `PUBLISHER_JAR` points to an existing `publisher.jar`. The script checks its SHA-256 in every case.

The build ends with an error when the IG Publisher reports one or more errors.

## Tool versions

| Tool | Version | Source, checked on 2026-12-24 |
| --- | --- | --- |
| IG Publisher | 3.0.11 | https://github.com/HL7/fhir-ig-publisher/releases/tag/3.0.11 |
| SUSHI | 3.21.1 | https://www.npmjs.com/package/fsh-sushi |
| Jekyll | 4.4.1 | https://rubygems.org/gems/jekyll |
| HL7 Java validator | 6.5.7 | https://github.com/hapifhir/org.hl7.fhir.core/releases/tag/6.5.7 |
| Gefyra/fhir-pkg-tool | 0.5.0 | https://github.com/Gefyra/fhir-pkg-tool |

The versions are in `scripts/toolchain.env` for local builds and in the `env:` blocks of the reusable workflows of `mihub-fhir-ig-template`. In an IG repository the workflows decide. Raise a version in the template repository, not in an IG.

## Packages the IG Publisher refuses

`scripts/prepare-build.sh` runs before SUSHI, locally and in every workflow. It installs the packages listed in `scripts/preinstall-packages.txt` from the FHIR registry into the package cache, after checking the SHA-256 of the tarball and without the listed path.

Today the list has one entry: `de.ihe-d.terminology` 3.0.1 ships a packed `.git` directory under `package/other`. The IG Publisher 3.x stops on it. The package is a transitive dependency of `de.gematik.isik` and of modules of the MII core data set.

## Packages without snapshots

`de.gematik.isik` 6.0.0 ships its StructureDefinitions without snapshots. SUSHI cannot derive from them. In GitHub Actions the step `Install dependencies and generate missing snapshots` of `ci_build.yml` runs [Gefyra/fhir-pkg-tool](https://github.com/Gefyra/fhir-pkg-tool), which writes the snapshots into the package cache. For a local build run the same tool once before `build-local.sh`. Its README describes the download of the binary.

TODO(MS): this path has been tested in GitHub Actions only after the first run of the self-test. A profile that derives from `ISiKRaucherStatus` is the planned first test.

## Packages from the BfArM server

`de.medizininformatikinitiative.kerndatensatz.base` 2027.0.0 needs packages that exist on the terminology server of the BfArM only (`kbv.all.terminology.allergyintolerance`, `bfarm.terminologien.icdo3`). Their download requires accepting conditions of the BfArM. This template has no step for it. Use `base` 2026.0.1, or ask the maintainer, who alone may accept such conditions.
