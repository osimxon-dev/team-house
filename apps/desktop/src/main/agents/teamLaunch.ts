import { readFile, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';

const GEMINI_MCP_PATH = 'TEAMHOUSE_GEMINI_MCP_PATH';
const GEMINI_CREDENTIAL_PATH = 'TEAMHOUSE_GEMINI_CREDENTIAL_PATH';

export function geminiTeamSetup() {
  return {
    mcpServers: {
      teamhouse: {
        command: 'node',
        args: ['${' + GEMINI_MCP_PATH + '}', '${' + GEMINI_CREDENTIAL_PATH + '}'],
      },
    },
  };
}

export async function allowsGeminiTeamTools(
  env: NodeJS.ProcessEnv,
  expected: ReturnType<typeof geminiTeamSetup>,
): Promise<boolean> {
  // Read only the supported user settings location. Gemini still enforces project trust and system policies.
  const file = join(env['GEMINI_CLI_HOME'] || homedir(), '.gemini', 'settings.json');
  try {
    // shortcut: detect standard JSON, add JSONC support if commented settings are needed.
    const config = JSON.parse(await readFile(file, 'utf8')) as Partial<typeof expected> | null;
    const actual = config?.mcpServers?.teamhouse;
    const server = expected.mcpServers.teamhouse;
    return actual?.command === server.command && JSON.stringify(actual.args) === JSON.stringify(server.args);
  } catch {
    return false;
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
  if (provider === 'gemini') {
    env[GEMINI_MCP_PATH] = script;
    env[GEMINI_CREDENTIAL_PATH] = credentialPath;
    return [];
  }
  return [
    '-c',
    `mcp_servers.teamhouse.command=${JSON.stringify(command)}`,
    '-c',
    `mcp_servers.teamhouse.args=${JSON.stringify([script, credentialPath])}`,
    '-c',
    'mcp_servers.teamhouse.env.ELECTRON_RUN_AS_NODE="1"',
  ];
}
