import { stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const GEMINI_DEFAULTS_ENV = 'GEMINI_CLI_SYSTEM_DEFAULTS_PATH';

export async function allowsGeminiTeamTools(env: NodeJS.ProcessEnv): Promise<boolean> {
  // Preserve locally or centrally configured Gemini defaults. System overrides stay in force either way.
  if (env[GEMINI_DEFAULTS_ENV]) return false;
  const file =
    process.platform === 'win32'
      ? join(env['ProgramData'] ?? 'C:\\ProgramData', 'gemini-cli', 'system-defaults.json')
      : process.platform === 'darwin'
        ? '/Library/Application Support/GeminiCli/system-defaults.json'
        : '/etc/gemini-cli/system-defaults.json';
  try {
    await stat(file);
    return false;
  } catch (e) {
    return (e as NodeJS.ErrnoException).code === 'ENOENT';
  }
}

export async function configureTeamLaunch(
  provider: 'codex' | 'gemini',
  dir: string,
  command: string,
  script: string,
  credentials: { url: string; token: string },
  env: Record<string, string>,
): Promise<string[]> {
  const credentialPath = join(dir, 'team-credentials.json');
  await writeFile(credentialPath, JSON.stringify(credentials), { mode: 0o600 });
  const server = { command, args: [script, credentialPath], env: { ELECTRON_RUN_AS_NODE: '1' } };
  if (provider === 'codex') {
    return [
      '-c',
      `mcp_servers.teamhouse.command=${JSON.stringify(server.command)}`,
      '-c',
      `mcp_servers.teamhouse.args=${JSON.stringify(server.args)}`,
      '-c',
      'mcp_servers.teamhouse.env.ELECTRON_RUN_AS_NODE="1"',
    ];
  }
  const settings = join(dir, 'gemini-defaults.json');
  await writeFile(settings, JSON.stringify({ mcpServers: { teamhouse: server } }), { mode: 0o600 });
  env[GEMINI_DEFAULTS_ENV] = settings;
  return [];
}
