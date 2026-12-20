import { readFile } from 'node:fs/promises';
import { afterEach, expect, it } from 'vitest';
import { allowsGeminiTeamTools } from '../src/main/agents/teamLaunch.js';
import { mcpClient, runCleanups, setup } from './harness.js';

afterEach(runCleanups);

it('keeps a configured Gemini defaults file in effect', async () => {
  expect(await allowsGeminiTeamTools({ GEMINI_CLI_SYSTEM_DEFAULTS_PATH: '/custom/defaults.json' })).toBe(false);
});

it('lets Claude coordinate Codex and Gemini on one approved plan through real MCP', async () => {
  const t = await setup();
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
  const geminiConfig = JSON.parse(await readFile(geminiPty!.opts.env['GEMINI_CLI_SYSTEM_DEFAULTS_PATH']!, 'utf8')) as {
    mcpServers: { teamhouse: { args: string[] } };
  };
  const codexMcp = mcpClient(process.execPath, codexArgs, process.env);
  const geminiMcp = mcpClient(process.execPath, geminiConfig.mcpServers.teamhouse.args, process.env);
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
