# 01. Getting started

TeamHouse runs several AI coding agents in one pixel-art office. Each agent (a **worker**) is a real terminal tool working in a project folder of yours: Claude Code, Codex CLI, Gemini CLI or Antigravity (`agy`).

> **Status:** alpha. There are builds for Linux (AppImage), Windows (installer) and macOS on Apple Silicon (DMG). The Windows and macOS builds have not been tried on real machines yet.

## What you need

1. At least one of the AI tools, installed and signed in. For Claude Code, `claude --version` works in a terminal and `claude auth status` says `"loggedIn": true`.
2. Linux x86_64, Windows 10 or newer (x64), or macOS on Apple Silicon.

TeamHouse gives you no account and no API key. Every tool runs with your own account and uses your own limits.

## Install

On Linux, with Node.js 22.18 or newer:

```bash
npm install -g teamhouse
teamhouse install    # downloads the app, checks it, puts it in ~/Applications
teamhouse open
```

Without Node, and on Windows and macOS, take the file for your system from the [download page](https://osimxon-dev.github.io/team-house/). The steps for each system, the checksums and updating are in the [README](../../../README.md#install).

## First start

The **Getting started** window has three steps:

1. **Claude Code is installed** and
2. **Claude Code is signed in** are checked for you. They matter only if you want Claude workers. When you have fixed something, press **Check again**.
3. **Choose a project folder**: press **Add worker** ([02](02-workers.md)).

**Later** closes the window. To see it again: menu **⋯** → **Getting started**.

## What is where

- **Top bar:** what is left of your Claude limit ([07](07-limits.md)), **Saving**, **Add worker** and the menu **⋯**. **Stop worker** appears when a worker is chosen.
- **Office:** the workers at their desks ([03](03-office.md)).
- **Terminal:** the chosen worker's terminal ([08](08-terminal.md)).
- **Chat:** the worker list, the team chat and the plan ([04](04-chat.md)).
- **Menu ⋯:** Changes ([06](06-changes.md)), Timeline, Usage ([07](07-limits.md)), History ([02](02-workers.md)), Getting started, System check ([09](09-troubleshooting.md)), Settings and About.

The app is in English.

## Privacy, and where your data is

- TeamHouse itself sends nothing to any server: no telemetry, no automatic updates.
- The workers are the official tools. Your prompts, chat messages and the files they read go to that tool's company, just as when you use it in a terminal.
- The worker list, chat and log stay on your computer. Linux: `~/.config/@teamhouse/desktop/`, macOS: `~/Library/Application Support/@teamhouse/desktop/`, Windows: `%APPDATA%\@teamhouse\desktop\`.
- The team chat starts empty each time the app opens. To keep it, use **Export chat** first.
