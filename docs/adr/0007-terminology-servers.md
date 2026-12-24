# 0007 — Terminology servers

- Status: accepted
- Date: 2026-12-24
- Deciders: Forschungsgruppe Digital Health (FGDH), TU Dresden

## Context

The MII builds against its own server with client certificates. MiHUB has no agreement to use it in GitHub Actions. Tests on 2026-12-24 showed that `tx.fhir.de` (HL7 Deutschland) carries the German terminologies and not the international edition of SNOMED CT, and that `tx.fhir.org` routes German terminologies to `tx.fhir.de`.

## Decision

The build uses `https://tx.fhir.org`. A second validation run uses `https://tx.fhir.de/fhir` and reports only. Both are variables. No server needs credentials.

## Consequences

No secret is needed. SU-TermServ stays out until its operator agrees.
