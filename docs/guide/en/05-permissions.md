# 05. Permissions

A Claude worker asks before it changes a file or runs a command. TeamHouse shows the question in the app, so you do not have to look for the right terminal.

## Answering

1. **"N waiting for permission"** appears in the office and above the worker list, and the system shows a notification.
2. Press it. The **Permissions** window lists the requests of all workers, each with the whole command or file.
3. Press **Allow** or **Deny**.

A question with several answers, or a plan Claude wants to show you, cannot be answered with these two buttons. The chat then says which worker asks: answer in its terminal.

If nobody answers for 4 minutes, TeamHouse stops waiting, the chat says so, and the question stays open in the worker's own terminal.

While your own terminal is attached to a worker (`teamhouse`, `teamhouse attach`), its questions appear there and not in the app.

Codex, Gemini and Antigravity always ask in their own terminals.

## How much to ask

**⋯ → Settings → Permissions**, for workers started or reopened afterwards:

| Choice                           | What Claude does                                         |
| -------------------------------- | -------------------------------------------------------- |
| **Ask every time**               | Asks before every change and command (the default)       |
| **Accept file edits**            | Changes files without asking, still asks before commands |
| **Plan only (changes no files)** | Reads and plans, changes nothing                         |

TeamHouse never starts a worker in a mode that skips all questions.
