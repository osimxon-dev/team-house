# 02. Workers

## Add one

Press **Add worker**.

1. **AI tool:** Claude Code, Codex CLI, Gemini CLI or Antigravity.
2. **Folder:** type the full path, press **Choose folder**, or pick one under **Recent folders**. Choose one project, not your whole home folder.
3. **Team:** **One worker**, or a ready team: Developer + Reviewer + Tests, or Coordinator + Developer + Reviewer. A team needs only the folder.
4. **Role:** the **Coordinator** makes plans for the others ([04](04-chat.md)) and is always a Claude worker. The other roles tell the worker what it is there for.
5. **Name (optional):** without one it becomes `Agent 1`, `Agent 2` and so on. Two workers never have the same name.
6. **Character:** asked only when that tool already has a worker. Each tool has eight characters in its own colour.
7. **Add.** The worker's terminal opens.

**Save preset** keeps these choices for the folder, **Load preset** brings them back.

The first time Claude enters a folder it asks whether you trust it. Answer in the terminal ([08](08-terminal.md)).

## What each tool can do in TeamHouse

|                                             | Claude Code | Codex CLI            | Gemini CLI                                            | Antigravity     |
| ------------------------------------------- | ----------- | -------------------- | ----------------------------------------------------- | --------------- |
| Its own terminal in the app                 | yes         | yes                  | yes                                                   | yes             |
| Shows what it is doing (thinking, typing …) | yes         | no                   | no                                                    | no              |
| Permission requests answered in the app     | yes         | in its terminal      | in its terminal                                       | in its terminal |
| Limits, tokens, changed files               | yes         | no                   | no                                                    | no              |
| Team chat and tasks                         | by itself   | **Copy team prompt** | **Copy Gemini setup** once, then **Copy team prompt** | no              |
| Can be reopened from History                | yes         | no                   | no                                                    | no              |

## How many at once

At most **3** workers run at the same time, **2** in saving mode ([07](07-limits.md)). To add another, stop one first.

## Stop, reopen, remove

- **Stop worker** ends the chosen worker's session. It asks once: press it again to confirm.
- When you close the app while workers run, it asks first, because they stop with it.
- Stopped workers are under **⋯ → History**. **Reopen** continues a Claude worker's conversation (only if something was ever said to it).
- **Remove from history** forgets the worker. Your project files are not touched.

## When you look away

While the TeamHouse window is not in front, a system notification tells you that a worker:

- needs a permission, asks something, or could not go on;
- has finished, if the turn took longer than half a minute;
- has a plan ready for you, or that the plan is over.

A click on it opens the right place: the requests, the worker's terminal or the chat. **⋯ → Settings → Notifications** turns them off, **Sound cues** adds sounds.

## A separate copy of the project for each worker

Workers in the same folder see each other's half-finished work. With **Settings → A separate worktree per worker** every new worker in a git repository gets its own git worktree and branch (`teamhouse/…`). You see its work after its branch is merged; **Open PR** in the Changes window pushes the branch and opens a pull request on GitHub (it needs the `gh` tool and shows you everything first).

If a worktree cannot be made, the app asks before it uses the original folder. **Remove from history** also deletes the worktree when nothing in it was changed.

## Which model

**Settings → Coordinator model** and **Worker model** apply to Claude workers added or reopened afterwards.
