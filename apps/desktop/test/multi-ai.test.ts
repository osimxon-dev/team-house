import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, expect, it } from 'vitest';
import { geminiTeamSetup } from '../src/main/agents/teamLaunch.js';
import { cleanups, mcpClient, runCleanups, setup } from './harness.js';

afterEach(runCleanups);

it('leaves Gemini in terminal mode until normal user settings contain the team server', async () => {
  const home = await mkdtemp(join(tmpdir(), 'teamhouse-gemini-'));
  cleanups.push(() => rm(home, { recursive: true, force: true }));
  const t = await setup(undefined, { env: { GEMINI_CLI_HOME: home } });
  const gemini = await t.manager.spawn({ projectPath: t.proj, provider: 'gemini' });
  expect(gemini.teamTools).toBeUndefined();
  expect(gemini.teamSetup).toContain('mcpServers');
});

it('lets Claude coordinate Codex and Gemini on one approved plan through real MCP', async () => {
  const home = await mkdtemp(join(tmpdir(), 'teamhouse-gemini-'));
  cleanups.push(() => rm(home, { recursive: true, force: true }));
  await mkdir(join(home, '.gemini'));
  await writeFile(join(home, '.gemini', 'settings.json'), JSON.stringify(geminiTeamSetup()));
  const t = await setup(undefined, { env: { GEMINI_CLI_HOME: home } });
  await t.manager.spawn({ projectPath: t.proj, name: 'Lead', role: 'coordinator' });
  const codex = await t.manager.spawn({ projectPath: t.proj, name: 'Codex', provider: 'codex' });
  const gemini = await t.manager.spawn({ projectPath: t.proj, name: 'Gemini', provider: 'gemini' });
  expect(codex.teamTools).toBe(true);
  expect(gemini.teamTools).toBe(true);
  const [leadPty, codexPty, geminiPty] = t.sp.ptys;
  const lead = await t.mcp(leadPty!);
  const codexArgs = JSON.parse(
    codexPty!.args.find((arg) => arg.startsWith('mcp_servers.teamhouse.args='))!.split('args=')[1]!,
  ) as string[];
  const codexMcp = mcpClient(process.execPath, codexArgs, process.env);
  const geminiMcp = mcpClient(
    process.execPath,
    [geminiPty!.opts.env['TEAMHOUSE_GEMINI_MCP_PATH']!, geminiPty!.opts.env['TEAMHOUSE_GEMINI_CREDENTIAL_PATH']!],
    process.env,
  );
  const task = (key: string, assignee: string) => ({
    key,
    title: `Test ${key}`,
    brief: 'Check output',
    acceptance: 'OK',
    assignee,
  });
  expect(
    (await lead.tool('team_task_create', { tasks: [task('a', codex.name), task('b', gemini.name)] })).isError,
  ).toBe(false);
  const plan = t.manager.currentPlan()!;
  expect((await t.call('plan.approve', { planId: plan.id })).ok).toBe(true);
  // Nothing is typed into them, so the chat tells the user to pass the work on.
  const notices = t.manager.chatHistory().filter((m) => m.key === 'chat.system.copyPrompt');
  expect(notices.map((m) => m.params?.['name']).sort()).toEqual(['Codex', 'Gemini']);
  for (const [mcp, key] of [
    [codexMcp, 'a'],
    [geminiMcp, 'b'],
  ] as const) {
    expect((await mcp.tool('team_read')).text).toContain(`"key":"${key}"`);
    expect((await mcp.tool('team_task_claim')).isError).toBe(false);
    expect((await mcp.tool('team_task_done', { id: key, result: 'Passed' })).isError).toBe(false);
  }
  expect(t.manager.planSnapshotEvent()?.payload).toMatchObject({ status: 'done' });
  expect(codexPty!.written).toEqual([]);
  expect(geminiPty!.written).toEqual([]);
});
