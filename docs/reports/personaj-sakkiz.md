# Eight characters for each AI tool

## What was done

- 32 people, eight for each tool, listed in `packages/world/src/cast.json`. They differ by hair style and colour, skin and cap; the hoodie colour tells the tool: Claude amber, Codex white, Gemini blue, Antigravity green. The pictures are drawn by `docs/design/site-characters.py` into `apps/desktop/src/renderer/public/team/<id>.png`.
- A worker always wears one of its own tool's eight. Picked in the add dialog (saved in `spriteKey`), else named like the worker, else one chosen from its id (older workers).
- The add dialog shows the tool's eight, by picture, only when the tool already has a worker; the first free one is preselected. The first worker of a tool gets its first (Mia, Noa, Luna, Amir).
- Office, list and chat read the same choice.

## Checks

typecheck, lint, format:check, knip, build: 0. desktop tests 825 passed, world 119 passed. e2e: 16 passed.

![office](belgi-shots/ofis8-1440.png)
![add dialog](belgi-shots/add8-1440.png)

## Not done

Demo data only; not tried with many real workers. Faces of one hair style look alike apart from colours. The download page keeps its five.
