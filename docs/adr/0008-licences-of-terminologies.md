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

**Amended 2026-12-25:** The maintainer downloaded the Global Patient Set (release 2025-07-01, package `SnomedCT_GPS_PRODUCTION_20251015T120000Z`). Its readme places the package under the SNOMED CT Affiliate License. The page https://www.snomed.org/gps names Creative Commons Attribution-NoDerivatives 4.0. The release stays outside the repository. The convention check reads it from a local path and fails on a listed code that is not an active member. A source citation for the ICD-O-3 was added with the wording of the BfArM, and rule C10 covers it. For the TNM classification (UICC, published by Wiley) and Lung-RADS (ACR) no public licence and no notice exist. Both publishers ask for a permission request. Until a written permission exists, artifacts refer to category codes only.
