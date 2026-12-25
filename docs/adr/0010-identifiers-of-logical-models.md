# 0010 — Identifiers of logical models

- Status: accepted, amends [0004](0004-identifiers.md)
- Date: 2026-12-25
- Deciders: Forschungsgruppe Digital Health (FGDH), TU Dresden

## Context

The id of a logical model becomes the first part of every element path. Invariant `eld-20` of FHIR allows only letters and digits there. The pattern `mihub-lm-<module>-<name>` gave one warning per element and can break code generators. The models of the EHDS, of HL7 Europe and of xShare use one UpperCamelCase word. The German sources have no common pattern. `docs/conventions.md` lists the comparison.

## Decision

Logical models are named `MiHUB<Module><Name>`, for example `MiHUBScreeningDataElements`. Id, name and the last part of `url` and `type` are the same word. All other resources keep the pattern of decision 0004.

## Consequences

The kind `lm` is no longer used. Rule C8 of the convention check enforces the new pattern. An IG that already has logical models must rename them, and their canonicals change.
