# 04. Chat and plans

The **Chat** tab has the worker list, the team chat and the plan.

## Writing

- `Enter` sends, `Shift+Enter` starts a new line.
- **Chat (to team workers)** goes to everyone in the team.
- Start with `@` to write to **one worker**: choose the name from the list with the arrow keys and `Enter`, or click it.
- **Make a plan (to the coordinator)** asks the coordinator to split the work into tasks. It needs a running worker with the **Coordinator** role ([02](02-workers.md)).

Claude workers get chat messages by themselves. Codex and Gemini read them when you send their **Copy team prompt** ([08](08-terminal.md)). Antigravity is not in the chat.

You can also hold the microphone button and speak ([11](11-voice.md)).

## The plan

1. The coordinator writes the plan. Each task has a description, **Done when**, who it is for and what it waits on.
2. Nobody starts until you press **Approve**. **Cancel plan** drops it.
3. The workers take the tasks and write their results into the plan. The card counts the finished ones.
4. **Stop team** cancels what is unfinished and interrupts all workers.
5. When the plan is over, **Export session summary** saves the results as a text file.

There is one active plan at a time.

## So that a team does not run away

- At most 40 messages from workers between two messages of yours, and at most 4 answers in a chain.
- The same message again and again, or two workers only answering each other, is stopped.
- When a worker ends in the middle of a task, the task goes to another worker once.

## Keep the chat

The chat starts empty each time the app opens. **Export chat** saves it as a text file.
