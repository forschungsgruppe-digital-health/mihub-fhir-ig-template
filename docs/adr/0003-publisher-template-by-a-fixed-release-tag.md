# 0003 — Publisher template by a fixed release tag

- Status: accepted
- Date: 2026-12-24
- Deciders: Forschungsgruppe Digital Health (FGDH), TU Dresden

## Context

The MII build follows the default branch of its template and keeps a vendored copy in step by a sync workflow.

## Decision

`ig.ini` names `ig-template-mihub` by the URL of a release tag. `.github/fhir-settings.json` trusts exactly that URL. There is no vendored copy and no sync.

## Consequences

A new template version reaches an IG by a pull request that changes both files. The template repository must be public and tagged. Rule C6 checks the form.
