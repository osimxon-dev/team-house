# One character per AI tool, picked by picture

## What was done

- The colour words (Lead, Blue, Green ...) are gone from the add dialog.
- Each AI tool has its own character, as on the download page: Claude is Mia, Codex is Noa, Gemini is Luna, Antigravity is Amir. The first worker of a tool gets it without being asked.
- A second (third ...) worker of the same tool asks which character, by five pictures (Mia, Kai, Luna, Amir, Noa). The one preselected is the first nobody wears.
- The choice is saved in the worker's `spriteKey`. The office, the list and the chat read it; older workers get their tool's character.
- A ready team (Developer + Reviewer + Tests) takes the characters one after another.

## Checks

typecheck, lint, format:check, knip, build: 0. desktop tests 825 passed, world 118 passed. e2e: the add-provider test now also checks that the choice is hidden for the first worker and shown for the second.

![dialog 1440](belgi-shots/add-1440.png)
![dialog 375](belgi-shots/add-375.png)

## Not done

Screenshots are demo data (every demo worker is Claude, so the choice shows). Not tried with real second workers of every tool.
