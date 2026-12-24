# Changelog

All notable changes to **TeamHouse** (formerly AgentLounge) will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.2.0] - 2026-12-24

### Added

- A notification when a worker has finished a long turn, and when a plan is over. A click on any notification opens the right place: the requests, the worker's terminal or the chat (#245, #249).
- Type `@` in the chat and choose the worker from a list (#236).
- Code blocks in the chat, and a selection that stays when a new message arrives (#234).
- `teamhouse stop <worker>`, and `/stop` in `teamhouse chat` (#233).
- The app remembers the size and place of its window (#223), and asks before it quits while workers run, also with Ctrl+Q (#224, #249).
- `teamhouse install` and `teamhouse update` go on with a broken download where it stopped (#231).
- `teamhouse status` says when the app is older than the command (#232).

### Changed

- `Enter` sends a chat message, `Shift+Enter` starts a new line (#235).
- Two workers never have the same name, and workers can write to each other by name (#226).
- Changes shows the newest worker first and leaves out workers removed from the history (#222).
- The user guide is new, in English, Uzbek and Russian (#242, #243, #244).

### Fixed

- A permission request shows the whole command, not only its beginning (#219).
- A question or a plan from Claude is no longer shown as something to allow or deny: the chat says who asks, and you answer in its terminal (#220).
- A worker whose turn ended with an error from Claude's service, or at the usage limit, no longer looks as if it were thinking (#221, #249).
- Changes can be reverted in a git project even when another worker's project has no git (#222).
- **Stop worker** stops at once: nothing is typed into its terminal any more, and a tool that does not react is ended after 5 seconds (#228).
- A finished plan is handed to each worker once, which saves tokens (#227).
- A worktree in which nothing was changed goes away with its worker (#230).
- `teamhouse chat` understands `@` names with a space, and the messages on leaving are right (#232).
- The parts of the top bar no longer lie on top of each other in small windows (#240).
- Names under the desks can be read over a bubble, and are not cut off at the bottom (#241).
- macOS: a window that was closed and opened again gets all its data (#223).
- The log no longer gets a line for every key typed through `teamhouse` (#229).
- Screen readers are told that the Chat tab lists the workers as text (#246).

## [1.1.0] - 2026-12-22

### Added

- Edit the office in place: drag desks with the mouse or move them with the arrow keys, and drop one desk on another to swap the workers (#200).
- Empty desks can be put away, and the coffee machine, fridge, kitchen table, sofa, TV, radio, plant and bookcase can be moved (#202, #203).
- The Terminal tab always opens and has a row of workers to switch between (#213).
- Pictures and arrow keys in the ⋯ menu (#214).

### Changed

- The office editor shows pictures of each choice instead of words (#201).
- **Stop worker** asks once before it ends a session (#207).
- Every time of day is written in 24 hours (#209).

### Fixed

- The office shows "waiting for permission" in windows wider than 900px too (#204).
- The buttons of the Add worker dialog stay in view (#205).
- The message box stays in view in small windows with a plan (#206).
- Menu items and their windows have the same names, and the privacy text covers Codex, Gemini and Antigravity (#208).
- Terminal text no longer runs under the scroll bar (#210).
- Small looks in Settings, Changes, System check and Usage (#212).
- A comma or colon after an `@name` mention in the chat no longer makes the worker unknown (#199).
- The usage of Codex, Gemini and Antigravity workers shows as unknown instead of 0 tokens (#199).
- When new team work waits for a Codex or Gemini worker, the chat says so: nothing is typed into their terminals (#199).

## [1.0.1] - 2026-12-21

### Fixed

- `teamhouse open` starts the newest downloaded app when an older one is still in `~/Applications` (#197).

## [1.0.0] - 2026-12-20

### Added

- Codex CLI and Gemini CLI can use TeamHouse chat and approved tasks alongside Claude Code. Use **Copy team prompt** to check for work from their terminals. Gemini requires a one-time user MCP setup (#194).
- Edit desk rows, room sizes, and the coffee machine position. Active workers can be moved between desks, and the room layout is saved locally (#195).

## [0.9.0] - 2026-12-20

### Added

- Save and load a worker setup or ready-made team for a project folder (#190).
- Request a code review of tracked changes from another Claude reviewer in the same project (#191).
- Export finished plans as text with task results and files tracked during the session (#192).

## [0.8.0] - 2026-12-20

### Added

- Inspect the selected worker from its terminal to see its status, assigned tasks, token usage, and tracked files (#186).
- Start a chat message with `@worker name` to send it to one worker. The chat shows the recipient (#187).

### Changed

- The plan shows how many tasks are complete. After a restart, the latest outcome stays visible when there is no active plan (#188).

## [0.7.0] - 2026-12-20

### Added

- The welcome steps let you start with any of the AI tools (#180).
- History shows each worker's AI tool and whether it can be reopened (#181).
- The current chat can be exported as a text file (#182).
- The plan shows who each task is for, what it waits on and its result (#183).
- A plan that is no longer wanted can be cancelled (#176).

### Changed

- Team messages say who receives them (#175).
- README and project status are up to date (#184).

### Fixed

- Tasks go only to active workers that have team tools (#174).
- A direct message to a terminal-only worker is refused instead of going nowhere (#175).
- Workers being started count against the worker limit, so it cannot be passed (#177).
- When a separate worktree cannot be made, the app asks before using the original folder (#178).
- A pull request pushes only the commit that was reviewed (#179).

## [0.6.6] - 2026-12-19

### Changed

- Each AI tool has eight characters of its own, so tools never look alike: Claude's wear amber hoodies, Codex's white, Gemini's blue, Antigravity's green. The first worker of a tool gets its first character; the add dialog asks which of the eight, by picture, only when the tool already has a worker. The colour names are gone (#171, #172).
- The small faces in the team list and in the chat are the same characters as in the office (#169).
- The unused Uzbek and Russian texts are removed from the app (screen, notifications and the messages workers get). Voice input keeps its languages (#170).

## [0.6.5] - 2026-12-19

### Changed

- The app is English only: the language buttons are gone, and a language saved by an older version is ignored. Voice input keeps its own languages (#167).
- The team chat starts empty each time the app opens: messages of an earlier run are deleted (#167).
- Claude sessions started outside TeamHouse are no longer shown as guests in the office and the team list (#166).

## [0.6.4] - 2026-12-18

### Changed

- The office has the download page's own five characters (Mia, Kai, Luna, Amir, Noa) at desks and walking. A worker named after one of the five is that character (#164).
- The office has square windows and a plain two-tone wall instead of portholes and pipes, a wooden floor, and is less dark (#163, #164).
- A new logo: Kai, the worker with the house on his cap. It is the app icon, the mark in the header, the download page's icon and the picture on the terminal start screens (#161).

### Fixed

- `teamhouse install` and `teamhouse update` try again when GitHub cannot be reached at the first attempt, and say why when they give up (#162).

## [0.6.3] - 2026-12-18

### Changed

- The app's main colour follows the AI tools at work: amber for Claude, white for Codex, blue for Gemini, green for Antigravity. With several at once, the main button and the tab line show all their colours (#153).
- The header shows the TeamHouse logo instead of a plain square (#154).
- The Chat tab is easier to read: workers on the left with their face from the office, the conversation on the right, the user's messages apart from the workers', a line for each day, and the composer in one box (#155).

### Fixed

- The chat opened at the oldest message; it now opens at the newest, and stays in place while you read older ones (#155).
- The note "data may be out of date" no longer appears whenever a worker's terminal prints something (#155).

## [0.6.2] - 2026-12-18

### Added

- The "Add worker" dialog has an AI tool choice: Claude, Codex, Gemini or Antigravity. Before, the app itself could only add Claude workers. The coordinator and the ready teams stay Claude only (#151).

### Fixed

- Adding a worker whose tool is not installed says so, instead of the worker disappearing at once (#151).
- The standalone `teamhouse` binaries, missing from 0.6.1, are built again (#149).

## [0.6.1] - 2026-12-18

### Added

- A **Saving** button in the header turns saving mode on and off in one click (#145).
- The settings are a page in sections (General, Workers, Limit saving, Report a problem), with the workers' permission mode (#146).
- **Report a problem** in Settings opens a filled-in GitHub issue in your browser; you send it from there (#146).
- `teamhouse install` and `teamhouse update` download the latest Linux AppImage into `~/Applications`, checked against the release's `SHA256SUMS`, and remove older ones. When the app is missing, `teamhouse` offers to download it. Windows and macOS still install by hand (#147).
- `teamhouse agy`, `teamhouse codex` and `teamhouse gemini` show the TeamHouse name and version on the tool's start screen, and the house in the tool's own colour for agy and gemini. Only exact known shapes are changed; `TEAMHOUSE_NO_BRAND=1` turns it off (#144).

## [0.6.0] - 2026-12-17

### Added

- A setting to give each new worker (not the coordinator) its own git worktree and branch, so workers never edit the same files (#134). Off by default. Worktrees are not deleted automatically.
- An "Open PR" button in the Changes view for a worker with a worktree: it shows the commits and files, then pushes the branch and runs `gh pr create` after you confirm (#136). It never merges or forces.

### Changed

- A worker is no longer nudged about chat messages it already read with `team_read` (#133).
- The README is in English and explains how to update (#137).

### Fixed

- Voice input: the Linux AppImage now contains the speech library (`libvosk`), which was missing from earlier releases (#138).

### Tested with a real `claude`

- A worker in its own worktree committed on its branch while the main folder stayed clean (#139). Pushing to GitHub and opening a real pull request have not been tried.

## [0.5.1] - 2026-12-16

### Changed

- Settings moved from the menu into their own dialog; the menu keeps the views (#129).
- The limit saving options are grouped under one heading, and the 80% guard shows as on while saving mode is on (#127).
- Ready teams are buttons instead of a list, so long teams are no longer cut off (#130).

### Fixed

- The "No workers" button has side padding (#126).
- A hidden limit tip no longer makes a narrow window scroll sideways (#128).

## [0.5.0] - 2026-12-16

### Added

- A usage panel: tokens spent per worker and per task, with cache reads shown apart (#118, #119).
- Choose the model of the coordinator and of the other workers: default, Opus, Sonnet or Haiku (#120).
- Ready teams in the "Add worker" dialog, and a `developer` role (#123).
- An option to start no new team task once more than 80% of the 5-hour limit is used (#121). Off by default.
- Saving mode: that guard, at most 2 workers, and Sonnet for workers without a chosen model (#122). Off by default.
- A chat hint to run `/compact` when a worker's context grows large (#124).

### Fixed

- The "Add worker" dialog no longer scrolls sideways in a narrow window (#123).

### Not yet tried with a real `claude`

- The 80% guard and the `/compact` hint are covered by unit tests only. How much each option saves has not been measured.

## [0.4.1] - 2026-12-15

### Added

- macOS: an unsigned DMG for Apple Silicon (arm64) is built with the release, and the download page has a macOS button (#114). Not signed or notarized: on first launch, right-click the app and choose Open.

## [0.4.0] - 2026-12-15

### Added

- `teamhouse office`: who works on what, with which AI tool (Claude, Codex, Gemini, Antigravity), live in the terminal (#105).
- `teamhouse claude|agy|codex|gemini [folder]` and `teamhouse add --provider`: one worker per AI tool and folder, attached in your terminal (#106).
- A TeamHouse welcome box above the worker's terminal, and Claude Code's own welcome box shows TeamHouse's house, "TeamHouse Code" and our version. Display only; `TEAMHOUSE_NO_BRAND=1` shows Claude's own screen (#107, #108).
- A download page for GitHub Pages (`site/`) that links to the files of the latest published release (#100).

### Changed

- The app API's worker summary now includes `provider` and `activity` (#105).
- The xterm theme has dark ANSI colours for the light theme (#104).
- README is in three parts: what it is, how to get it, how to use it (#109).

## [0.3.0] - 2026-12-15

### Added

- `teamhouse` in a project folder opens that folder's worker in your terminal, like `claude`; `Ctrl+]` leaves. `teamhouse attach [worker]` and `teamhouse chat`. While a terminal is attached, TeamHouse does not hold that worker's permission requests: the tool asks in that terminal (#102).
- App API: `GET /v1/agents/:id/stream`, `POST /v1/agents/:id/input`, `POST /v1/agents/:id/resize` (#102).

## [0.2.0] - 2026-12-14

### Added

- `teamhouse` on npm (`npm install -g teamhouse`); an interactive team chat in the terminal; `GET` and `POST /v1/chat` (#98).
- `teamhouse` runs the app without its window (`--background`) and stops it on exit (#99).
- Windows x64 installer built in CI (#97); a coffee break for idle workers (#95).

## [0.1.0] - not tagged

First build: Linux AppImage.

### Changed

- Renamed the project from AgentLounge to TeamHouse: packages `@teamhouse/*`, CLI command `teamhouse`, `TEAMHOUSE_*` environment variables, `productName` and AppImage name `TeamHouse-<version>-x86_64.AppImage`. On first start the profile `~/.config/@agentlounge/desktop` is copied (not moved) to `~/.config/@teamhouse/desktop`; the old folder stays. The app icon is still the old placeholder until the new logo arrives.

### Added

- UI: first-open screen (C3), privacy text (C4), terminal in its own tab (D2) (#38)
- Limit: 5-hour and weekly windows with reset time (#34)
- Pre-launch prompt: folder trust and first-run shown in UI (#31)
- `AGENTS.md` rules for coding agents (#30)
- MIT License added to the project (#27)
- Linux AppImage packaging, install docs, and draft-release workflow (#25)
- UI chat panel, plan approval card, dev CSP check, and i18n (#24)
- UI permissions, changes, limit, doctor, and editor design (#23)
- Runtime reliability (A1–A4) and backend features (B5–B8) (#22)
- Voice V0 report (local STT/TTS options) (#20)
- Runtime G4–G8 team board, limits, Stop, error log, and first-open checks (#17)
- Agent/UI office (#16)
- Agent/runtime core (#11, #15)
- Art stage plan for the UI agent (#13)
- Docs/roadmap (#10)
- Spike: real `claude` session + hooks + Electron/xterm/pty character state (#9)
- Agent/01 desktop (#5)
- `feat(design)`: v2 room mockup with a black, neutral colour theme (#3)

### Changed

- `STATUS.md` documentation updates (#37)
- Cleanup, release test step, and `STATUS.md` update (#33)
- State MIT license in `README.md` and `package.json` (#32)
- Release follow-up: observed test results and install notes (#26)
- QA and cleanup: `STATUS.md`, baseline, and privacy check (#19)
- Next-round plan split into one markdown file per agent (#18)
- UI stages 1–3 and pixel office redraw (#12)
- Agent/01 merge v2 (#7)

### Fixed

- `STATUS.md` fix for duplicate versions (#36)
- Terminal colors: `style-src 'unsafe-inline'` in production CSP (#29)
- Quickfix T1–T6: permission mode, folder picker, clear errors, terminal colors, logs, `0.1.0` (#28)
- `fix(design)`: finish v2 room review package (#4)
- `fix(design)`: finish mockup verification and close failing checks (#2)
- `fix(design)`: rebuild stale mockup strings and correct UI/UX report (#1)

### Removed

- Cleaned up `STATUS.md` and removed old zip archives (#35)
- Removed MetroCity screenshots from the working tree (#21)
