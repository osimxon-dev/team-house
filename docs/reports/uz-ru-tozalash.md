# Uzbek and Russian texts removed

## What was done

- Deleted `uz.json` and `ru.json`; `i18n/index.ts` is English only (no language switch, no plural rules for other languages).
- Notifications, the team split messages and the instruction to workers ("Write in English") have only English text.
- Tests that checked Uzbek or Russian text were rewritten for English or removed (the language-parity and language-detection tests).
- `AGENTS.md`: the rule "every text in three languages" now says English only.

## Checks

typecheck, lint, format:check, knip, build: 0. desktop tests: 825 passed, 2 skipped. e2e: 16 passed.

## Not done

- Voice input keeps uz, en and ru (a speech model choice). The `locale` setting stays in the shared contract (`packages/shared`, Runtime owner) and is ignored.
- `apps/worker` has its own language texts; not touched.
- The download page and the CLI are unchanged.
