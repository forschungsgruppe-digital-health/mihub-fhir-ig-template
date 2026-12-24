# 0005 — German as default language, English as complete translation

- Status: accepted
- Date: 2026-12-24
- Deciders: Forschungsgruppe Digital Health (FGDH), TU Dresden

## Context

The audience is German. Partners and reuse need English. The MII template has English as default.

## Decision

`i18n-default-lang` is `de` and `i18n-lang` lists `en`. German pages are in `input/pagecontent`, English ones in `input/translations/en`. The German text is binding. Names of resources, ids and elements are English.

## Consequences

Every page exists twice. Rule C7 fails when an English page or the `.po` file is missing.
