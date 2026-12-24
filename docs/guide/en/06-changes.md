# 06. Changes

**⋯ → Changes** shows which files each Claude worker has changed, newest worker first.

- **Show diff** opens the difference from the file as it was before the worker touched it.
- **Revert** next to a file, or **Revert all** for a worker, puts the old version back. The window first says exactly what will happen: which file is deleted, how many lines go and come back.
- If someone changed the file after the worker, it says **Changed since by someone else** and is left alone, unless you choose **Force revert**.

## What it cannot do

- Without git the list is shown, but nothing can be reverted.
- Changes made by shell commands are marked **Bash**. They are seen only in a git repository, and can be reverted only when it is certain what the file was before.
- Files over 5 MB are not copied, so they cannot be reverted.
- Codex, Gemini and Antigravity do not report their changes: look at them with git.

## Review and pull request

- **Inspect worker** ([08](08-terminal.md)) has **Ask … to review**: it sends the worker's changes to another Claude worker with the **Reviewer** role in the same project. The findings come to the chat.
- **Open PR** in the Changes window pushes a worker's own branch and opens a pull request on GitHub. It is there for workers with a separate worktree ([02](02-workers.md)).

**⋯ → Timeline** shows everything that happened, in order: tasks, files, chat and permissions.
