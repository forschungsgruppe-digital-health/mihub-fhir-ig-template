# 0002 — SemVer with Release Please

- Status: accepted
- Date: 2026-12-24
- Deciders: Forschungsgruppe Digital Health (FGDH), TU Dresden

## Context

The MII uses calendar versions and its own release workflow. Mixed pre-release names sorted wrongly there.

## Decision

Versions follow SemVer. Release Please writes version and changelog from Conventional Commits. Pre-releases are `-alpha.N`, `-ballot.N` and `-rc.N` only. While the major version is 0, a breaking change raises the minor version.

## Consequences

The package of a release is attached to the GitHub release. Rule C2 rejects other version forms.
