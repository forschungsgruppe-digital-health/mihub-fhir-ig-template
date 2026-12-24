# 0001 — Derive the method of the MII template and use none of its resources

- Status: accepted
- Date: 2026-12-24
- Deciders: Forschungsgruppe Digital Health (FGDH), TU Dresden

## Context

MiHUB wants the proven mechanics of the MII module template. It must not depend on workflows, package caches, servers or accounts of the MII (decision of the maintainer, 2026-12-24).

## Decision

This repository follows the structure of mii-kds-module-template v1.0.3 and rewrites its files. No workflow or script calls a repository or server of the MII. Modules of the MII core data set are allowed as package dependencies of an IG. Files from their repositories are never copied, and their repositories are never changed.

## Consequences

Updates of the upstream template are not merged automatically. `docs/upstream.md` records what was taken. A test and rule C12 guard the boundary.
