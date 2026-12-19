# English only, and the chat starts empty

## What was done

- The language buttons are gone from the settings. The app always uses English: the screen, the main process (notifications, system messages) and the stored language of older versions is ignored.
- The chat is cleared when the app starts (`SqliteStore.clearChat()` in `apps/desktop/src/main/index.ts`). Message numbers are not reused.
- Tests: the Uzbek/Russian language-switch tests were replaced by one "English only" test; tests that expected the default Uzbek now expect English.

## Checks

typecheck, lint, format:check, knip, build: 0. desktop tests: all passed. e2e: 16 passed.

## Not done

- The `uz.json` and `ru.json` files and the Uzbek/Russian strings in the main process stay in the code, unused. Deleting them touches about 30 test files.
- Voice input keeps its own languages (uz, en, ru): it is a speech model choice, not the screen language.
- The download page and the CLI are unchanged.
- The "clear on start" line in `index.ts` has no test of its own (the store method has). No screenshot of the settings dialog.
