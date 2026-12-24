import { parseArgs } from 'node:util';
import { add, list, open, sendMessage, status, stopWorker } from './commands.js';
import { installApp } from './install.js';
import { CliError, EXIT } from './errors.js';
import { runAttach } from './attach.js';
import { PROVIDERS } from './brand.js';
import { office, officeLive } from './office.js';
import { runShell } from './shell.js';
import type { Env } from './types.js';

export const HELP = `teamhouse: control the TeamHouse desktop app from a terminal

Usage:
  teamhouse                                  this folder's worker in your terminal, like claude (Ctrl+] leaves)
  teamhouse claude|agy|codex|gemini [folder] that AI tool as a worker of the folder
  teamhouse attach [worker]                  the terminal of a worker
  teamhouse chat                             team chat in your terminal
  teamhouse office [--once] [--json]         who works on what, with which AI tool (live)
  teamhouse list [--json]                    workers and their status
  teamhouse add <folder> [--name <n>] [--provider <claude|codex|gemini|agy>]  start a worker
  teamhouse send <worker> "<text>"           message a worker (id, id prefix or name)
  teamhouse stop <worker>                    end a worker (id, id prefix or name)
  teamhouse status [--json]                  app version, worker counts, pending permissions
  teamhouse open                             open the app window
  teamhouse install | update                 download the latest app (Linux x64) into ~/Applications

The app must be running (except for "open"). Permission requests are answered in the app, or in the worker's own terminal while you are attached.
Exit codes: 0 ok, 1 error, 2 bad arguments, 3 app not running, 4 worker not found, 5 app refused.`;

/** Runs one command line and returns the exit code. Never throws. */
export async function main(argv: string[], e: Env, version: string): Promise<number> {
  try {
    const [cmd, ...rest] = argv;
    // In a terminal, no arguments opens this folder's worker (like `claude`); in a script or a pipe it prints the help.
    if (cmd === undefined && e.tty) return await runAttach(e, e.tty(), { version });
    if (cmd === undefined || cmd === '--help' || cmd === '-h' || cmd === 'help') {
      e.out(HELP);
      return cmd === undefined ? EXIT.usage : EXIT.ok;
    }
    if (cmd === '--version' || cmd === '-v') {
      e.out(version);
      return EXIT.ok;
    }
    let parsed;
    try {
      parsed = parseArgs({
        args: rest,
        allowPositionals: true,
        strict: true,
        options: {
          json: { type: 'boolean' },
          once: { type: 'boolean' },
          provider: { type: 'string' },
          name: { type: 'string' },
          help: { type: 'boolean', short: 'h' },
        },
      });
    } catch (err) {
      throw new CliError(EXIT.usage, `${err instanceof Error ? err.message : 'bad arguments'}\n\n${HELP}`);
    }
    const { values, positionals } = parsed;
    if (values.help) {
      e.out(HELP);
      return EXIT.ok;
    }
    const o = { json: values.json === true, ...(values.name !== undefined ? { name: values.name } : {}) };
    if (values.once && cmd !== 'office') throw new CliError(EXIT.usage, `--once does not apply to "${cmd}"`);
    const only = (max: number, usage: string): void => {
      if (positionals.length > max) throw new CliError(EXIT.usage, `usage: ${usage}`);
    };
    const noFlags = (...bad: string[]): void => {
      for (const b of bad)
        if ((b === 'json' && values.json) || (b === 'name' && values.name !== undefined))
          throw new CliError(EXIT.usage, `--${b} does not apply to "${cmd}"`);
    };
    if (values.provider !== undefined && cmd !== 'add')
      throw new CliError(EXIT.usage, `--provider does not apply to "${cmd}"`);
    if ((PROVIDERS as readonly string[]).includes(cmd)) {
      only(1, `teamhouse ${cmd} [folder]`);
      noFlags('json', 'name');
      if (!e.tty) throw new CliError(EXIT.usage, `teamhouse ${cmd} needs a terminal`);
      return await runAttach(e, e.tty(), {
        version,
        provider: cmd,
        ...(positionals[0] ? { folder: positionals[0] } : {}),
      });
    }
    switch (cmd) {
      case 'list':
        only(0, 'teamhouse list [--json]');
        noFlags('name');
        await list(e, o);
        break;
      case 'add':
        only(1, 'teamhouse add <folder> [--name <name>]');
        noFlags('json');
        await add(e, positionals[0], { ...o, ...(values.provider !== undefined ? { provider: values.provider } : {}) });
        break;
      case 'send':
        only(2, 'teamhouse send <worker> "<text>"');
        noFlags('json', 'name');
        await sendMessage(e, positionals[0], positionals[1]);
        break;
      case 'stop':
        only(1, 'teamhouse stop <worker>');
        noFlags('json', 'name');
        await stopWorker(e, positionals[0]);
        break;
      case 'chat':
        only(0, 'teamhouse chat');
        noFlags('json', 'name');
        if (!e.terminal) throw new CliError(EXIT.usage, 'teamhouse chat needs a terminal');
        return await runShell(e, e.terminal(), version);
      case 'attach':
        only(1, 'teamhouse attach [worker]');
        noFlags('json', 'name');
        if (!e.tty) throw new CliError(EXIT.usage, 'teamhouse attach needs a terminal');
        return await runAttach(e, e.tty(), { version, ...(positionals[0] ? { who: positionals[0] } : {}) });
      case 'office': {
        only(0, 'teamhouse office [--once] [--json]');
        noFlags('name');
        const color = !e.env['NO_COLOR'];
        if (e.tty && !o.json && !values.once) await officeLive(e, e.tty(), color);
        else await office(e, o, e.tty ? color : false, e.tty ? 100 : 0);
        break;
      }
      case 'status':
        only(0, 'teamhouse status [--json]');
        noFlags('name');
        await status(e, o, version);
        break;
      case 'install':
      case 'update':
        only(0, `teamhouse ${cmd}`);
        noFlags('json', 'name');
        await installApp(e);
        break;
      case 'open':
        only(0, 'teamhouse open');
        noFlags('json', 'name');
        await open(e);
        break;
      default:
        throw new CliError(EXIT.usage, `unknown command "${cmd}"\n\n${HELP}`);
    }
    return EXIT.ok;
  } catch (err) {
    if (err instanceof CliError) {
      e.err(`error: ${err.message}`);
      return err.exit;
    }
    e.err('error: unexpected failure');
    return EXIT.error;
  }
}
