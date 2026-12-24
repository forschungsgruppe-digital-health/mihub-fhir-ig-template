# 0008 — Licences of terminologies

- Status: accepted
- Date: 2026-12-24
- Deciders: Forschungsgruppe Digital Health (FGDH), TU Dresden

## Context

Code systems carry terms of their publishers. The maintainer asked to respect them and to follow the practice of the MII where it fits (2026-12-24). The research group holds a SNOMED CT affiliate licence.

## Decision

Artifacts with SNOMED CT codes carry the notice of SNOMED International. The repositories contain SNOMED CT codes of the Global Patient Set only, checked against a list in the repository. No full content of code systems that require a licence is committed. Notices of other publishers are added with their original wording and are not written from memory. Download conditions of third parties are accepted by the maintainer only.

## Consequences

Rules C10 and C11 enforce the SNOMED part. The list starts empty. Source and licence of the Global Patient Set list still have to be checked before the first code is added.

**Amended 2026-12-24:** The Global Patient Set is published at https://www.snomed.org/gps under Creative Commons Attribution-NoDerivatives 4.0. The download needs a registration. Notices for LOINC, ICD-10-GM and OPS were added with the wording of the publishers. Rule C10 now also covers these three code systems.
