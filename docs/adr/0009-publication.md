# 0009 — Publication

- Status: accepted
- Date: 2026-12-24
- Deciders: Forschungsgruppe Digital Health (FGDH), TU Dresden

## Context

The MII publishes with `go-publish` to its own canonical and registry entry.

## Decision

Until the canonical host is confirmed, a release is a GitHub release with the package attached, and the rendered guide is a workflow artifact. A publication workflow for `https://mihub.digital/fhir` is built before the first formal publication, with a dry run as default and an environment that needs approval by the maintainer.

## Consequences

IGs are not registered in the FHIR registry yet.
