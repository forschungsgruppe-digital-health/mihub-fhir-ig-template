# 0004 — Identifiers

- Status: accepted
- Date: 2026-12-24
- Deciders: Forschungsgruppe Digital Health (FGDH), TU Dresden

## Context

Resources of several IGs and modules must stay distinguishable and movable.

## Decision

Package ids are `de.mihub.<slug>`. Canonicals are `https://mihub.digital/fhir/<slug>`. Resource ids are `mihub-<kind>-<module>-<name>` with the kinds listed in `docs/conventions.md`. The id of the IG equals the package id.

## Consequences

A module can move to another IG with unchanged canonicals through `special-url`. Rules C3, C8 and C9 check the form. The owner of the domain has not yet confirmed redirects for the canonical host. That is a condition for 1.0.0.
