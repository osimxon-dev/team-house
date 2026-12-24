// Main process shell (CONTRACT §5). IPC handlers, storage and tools are added by 04.
import { existsSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import {
  app,
  BrowserWindow,
  dialog,
  ipcMain,
  Menu,
  Notification,
  screen,
  session,
  shell,
  utilityProcess,
} from 'electron';
import type { AgentEvent } from '@teamhouse/shared';
import { AgentManager } from './agents/manager.js';
import { broadcast, registerAgentIpc } from './agents/ipc.js';
import { SqliteStore } from './store.js';
import { createLogger, type Logger } from './log.js';
import { createNotifier } from './notify.js';
import { realExec, realReadGlobalSettings, runDoctor } from './doctor.js';
import { recordSmokeEvent, recordSmokeHook, runChatSmoke, runReopenSmoke, runTeamSmoke } from './reopenSmoke.js';
import { nodePtySpawn } from './agents/pty.js';
import { applyLegacyEnv, migrateProfile } from './legacy.js';
import { enginePathFor } from './voice/engine.js';
import { installAppPermissions, ownPageFor } from './voice/permission.js';
import { VoiceService } from './voice/service.js';
import { MIN_HEIGHT, MIN_WIDTH, openWith } from './windowState.js';
import { createUtilityStt } from './voice/sttProcess.js';
import {
  removeControlFile,
  startControlServer,
  writeControlFile,
  CONTROL_API_VERSION,
  type ControlServer,
} from './control.js';

/** Old OLAM_* variables still work for one more version (TEAMHOUSE_* wins). Must run before any variable is read. */
applyLegacyEnv(process.env);

/** Set TEAMHOUSE_SMOKE=/path/shot.png to open the window, save a screenshot and quit. */
const smoke = process.env['TEAMHOUSE_SMOKE'];
/** Set TEAMHOUSE_AGENT_SMOKE=/path/to/project to spawn one real claude, watch its events, kill it and quit. */
const agentSmoke = process.env['TEAMHOUSE_AGENT_SMOKE'];
/** TEAMHOUSE_REOPEN_SMOKE=1|2 (+ TEAMHOUSE_REOPEN_DIRS, TEAMHOUSE_REOPEN_STATE): the close-and-reopen test, see scripts/smoke-reopen.mjs. */
const reopenSmoke =
  process.env['TEAMHOUSE_REOPEN_SMOKE'] ??
  (process.env['TEAMHOUSE_CHAT_SMOKE'] ? 'chat' : process.env['TEAMHOUSE_TEAM_SMOKE'] ? 'team' : undefined);
const smokeEvents: AgentEvent[] = [];

/** TEAMHOUSE_USER_DATA=/dir keeps the database and session files away from the real profile (smoke tests). Must run before `ready`. */
if (process.env['TEAMHOUSE_USER_DATA']) app.setPath('userData', process.env['TEAMHOUSE_USER_DATA']);
/**
 * One app per profile: two copies would write the same database, and the terminal CLI (cli.json) needs exactly one.
 * The second start quits at once and the first one brings its window to the front.
 */
// Windows shows notifications only for an app whose id matches its Start menu shortcut (electron-builder's appId).
if (process.platform === 'win32') app.setAppUserModelId('dev.teamhouse.desktop');
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) app.exit(0);
else
  app.on('second-instance', (_event, argv) => {
    if (!argv.includes('--background')) focusMainWindow();
  });
/** Started by the terminal CLI: everything runs, the window stays hidden until `teamhouse open` (or a second start). */
const background = process.argv.includes('--background');
let windowShown = !background;

/** The terminal that started a hidden app ends it again. A window the user has opened is theirs: it stays. */
function quitIfHidden(): boolean {
  if (windowShown) return false;
  setImmediate(() => app.quit());
  return true;
}
/** Data from before the rename (database, journal, sessions, browser storage) is copied to the new profile folder; the old one stays. */
const migrated = gotLock
  ? migrateProfile(app.getPath('appData'), app.getPath('userData'))
  : { copiedFrom: null, renamed: [] as string[] };

/** Listeners of the control server (terminal streams); the manager's `emit` below reads this set whenever it runs. */
const eventListeners = new Set<(event: AgentEvent) => void>();
let manager: AgentManager | null = null;
let store: SqliteStore | null = null;
let logger: Logger | null = null;
let control: ControlServer | null = null;
let voice: VoiceService | null = null;

function focusMainWindow(): void {
  const win = BrowserWindow.getAllWindows().find((w) => !w.isDestroyed());
  if (!win) return;
  if (win.isMinimized()) win.restore();
  windowShown = true;
  win.show();
  win.focus();
}

process.on('uncaughtException', (e) => {
  logger?.error('process', `uncaughtException: ${e.name}: ${e.message}`);
});
process.on('unhandledRejection', (e) => {
  logger?.error('process', `unhandledRejection: ${e instanceof Error ? `${e.name}: ${e.message}` : 'non-error'}`);
});

/** Size and place for the next start. The place of a maximized window is the one it goes back to. */
function rememberWindow(window: BrowserWindow): void {
  store?.setWindowState({ ...window.getNormalBounds(), maximized: window.isMaximized() });
}

/** Set by `before-quit`: the app is told to end (the CLI's /quit, the system), so nobody is asked. */
let quitting = false;
let asking = false;
const runningWorkers = (): number => manager?.list().filter((a) => a.status !== 'exited').length ?? 0;

/** The person wants to end the app, and every worker with it. Asks when somebody still runs. */
function quitByPerson(): void {
  const running = runningWorkers();
  if (running === 0) return app.quit();
  if (asking) return;
  asking = true;
  const options: Electron.MessageBoxOptions = {
    type: 'question',
    message: `${running === 1 ? '1 worker is' : `${running} workers are`} still running. Quit TeamHouse?`,
    detail: 'Quitting stops them. You can open Claude workers again from History, other tools start anew.',
    buttons: ['Keep working', 'Quit'],
    defaultId: 0,
    cancelId: 0,
  };
  const window = BrowserWindow.getAllWindows()[0]; // none on macOS after it was closed
  void (window ? dialog.showMessageBox(window, options) : dialog.showMessageBox(options)).then(({ response }) => {
    asking = false;
    if (response === 1) app.quit();
  });
}

/** Electron's own menu, except that its Quit (Ctrl+Q, Cmd+Q) would end running workers without a question. */
function setMenu(): void {
  const quit = { label: 'Quit TeamHouse', accelerator: 'CommandOrControl+Q', click: quitByPerson };
  const first: Electron.MenuItemConstructorOptions =
    process.platform === 'darwin'
      ? {
          label: app.name,
          submenu: [{ role: 'about' }, { role: 'hide' }, { role: 'hideOthers' }, { role: 'unhide' }, quit],
        }
      : { label: 'File', submenu: [quit] };
  Menu.setApplicationMenu(
    Menu.buildFromTemplate([first, { role: 'editMenu' }, { role: 'viewMenu' }, { role: 'windowMenu' }]),
  );
}

function createWindow(): BrowserWindow {
  const saved = store?.getWindowState();
  const window = new BrowserWindow({
    ...openWith(
      saved,
      screen.getAllDisplays().map((d) => d.workArea),
    ),
    minWidth: MIN_WIDTH,
    minHeight: MIN_HEIGHT,
    show: windowShown,
    backgroundColor: '#000000',
    autoHideMenuBar: true,
    title: 'TeamHouse',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      // Off, and off for the whole session in whenReady (no dictionary download).
      spellcheck: false,
    },
  });

  if ((saved as { maximized?: unknown } | undefined)?.maximized === true) {
    // maximize() also shows a window, so one that starts hidden waits until it is shown.
    if (windowShown) window.maximize();
    else window.once('show', () => window.maximize());
  }
  window.on('close', (event) => {
    rememberWindow(window);
    // On macOS the app and its workers go on without a window.
    if (quitting || process.platform === 'darwin' || runningWorkers() === 0) return;
    event.preventDefault();
    quitByPerson();
  });

  // No remote content and no new windows.
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (event) => event.preventDefault());
  window.webContents.on('will-attach-webview', (event) => event.preventDefault());

  const devUrl = process.env['ELECTRON_RENDERER_URL'];
  if (!app.isPackaged && devUrl) void window.loadURL(devUrl);
  else void window.loadFile(join(__dirname, '../renderer/index.html'));

  return window;
}

void app.whenReady().then(async () => {
  if (!gotLock) return;
  // Limit push-to-talk and sanitized clipboard writes to the app's main page.
  installAppPermissions(
    session.defaultSession,
    () => BrowserWindow.getAllWindows().find((w) => !w.isDestroyed())?.webContents.id,
    ownPageFor(join(__dirname, '../renderer/index.html'), process.env['ELECTRON_RENDERER_URL'], app.isPackaged),
  );
  // No spellchecker and no spellcheck language. On Linux and Windows Chromium otherwise downloads a Hunspell dictionary
  // from a Google server (redirector.gvt1.com) at start-up, even with webPreferences.spellcheck and the session switch
  // off: an empty language list leaves nothing to download. Apart from the speech model download the user starts (voice/download.ts)
  // the app makes no outside requests (README "Maxfiylik").
  session.defaultSession.setSpellCheckerEnabled(false);
  session.defaultSession.setSpellCheckerLanguages([]);

  logger = createLogger(join(app.getPath('userData'), 'logs', 'teamhouse.log'));
  logger.info('app', `start ${app.getVersion()} electron ${process.versions.electron}`);
  if (migrated.copiedFrom || migrated.renamed.length || 'error' in migrated)
    logger.info(
      'app',
      `data of an older version (AgentLounge or Olam) carried over: profile folder ${migrated.copiedFrom ? 'copied' : 'not needed'}, renamed ${JSON.stringify(migrated.renamed)}${'error' in migrated ? `, error: ${migrated.error}` : ''}`,
    );
  store = new SqliteStore(join(app.getPath('userData'), 'teamhouse.db'));
  store.clearChat(); // the chat of an earlier run is not kept
  const notifier = createNotifier({
    isSupported: () => Notification.isSupported(),
    isFocused: () => BrowserWindow.getAllWindows().some((w) => !w.isDestroyed() && w.isFocused()),
    isEnabled: () => store?.getSettings().notifications ?? true,
    createNotification: (opts) => new Notification(opts),
    open: (ev) => {
      focusMainWindow();
      manager?.notificationOpened(ev);
    },
  });
  const m = new AgentManager({
    dataDir: join(app.getPath('userData'), 'sessions'),
    worktreeDir: join(app.getPath('userData'), 'worktrees'),
    spawnPty: nodePtySpawn(),
    store,
    log: logger,
    notify: (ev) => notifier.notify(ev),
    claudeVersion: async () => (await realExec('claude', ['--version'], 8000)).stdout,
    // Gemini runs standard Node, which needs the unpacked file.
    teamMcpPath: app.isPackaged
      ? join(process.resourcesPath, 'app.asar.unpacked/resources/team-mcp.cjs')
      : join(__dirname, '../../resources/team-mcp.cjs'),
    onHookRaw: reopenSmoke ? recordSmokeHook : undefined,
    emit: (event) => {
      if (reopenSmoke) {
        recordSmokeEvent(event);
        smokeEvents.push(event);
      }
      for (const w of BrowserWindow.getAllWindows()) broadcast(w.webContents)(event);
      for (const l of eventListeners) l(event);
      if (agentSmoke || reopenSmoke) smokeLog(event);
    },
  });
  manager = m;
  // Push-to-talk: the speech engine runs in its own process (crashes stay there); models are downloaded on first use.
  const enginePath = enginePathFor(__dirname, process.platform, process.arch);
  const v = new VoiceService({
    root: join(app.getPath('userData'), 'voice'),
    hasEngine: () => enginePath !== null && existsSync(enginePath),
    stt: createUtilityStt({
      fork: () =>
        utilityProcess.fork(join(__dirname, 'sttWorker.js'), [], {
          serviceName: 'TeamHouse speech',
          stdio: 'ignore',
        }),
      libPath: enginePath ?? '',
      idleMs: 5 * 60_000,
      timeoutMs: 60_000,
    }),
    log: logger,
  });
  await v.init();
  voice = v;
  // Handlers exist before the page loads, so the renderer never calls a missing handler.
  const doctorChecks = (): ReturnType<typeof runDoctor> =>
    runDoctor({
      exec: realExec,
      hookProbe: () => m.hookSelfTest(),
      ptyProbe: () => m.ptyProbe(),
      readGlobalSettings: realReadGlobalSettings,
    });
  await m.start();
  registerAgentIpc(ipcMain, m, {
    devUrl: process.env['ELECTRON_RENDERER_URL'],
    store,
    log: logger,
    doctor: doctorChecks,
    voice: v,
    appVersion: app.getVersion(),
    openExternal: (url) => shell.openExternal(url),
    // Selects teamhouse.log in the file manager. Before the first line is written there is no file yet: open its folder instead.
    openLogs: async () => {
      const file = logger?.file;
      if (!file) throw new Error('no log file');
      if (existsSync(file)) {
        shell.showItemInFolder(file);
        return;
      }
      const err = await shell.openPath(dirname(file));
      if (err) throw new Error(err);
    },
    saveText: async (transcript, kind) => {
      const parent = BrowserWindow.getFocusedWindow() ?? BrowserWindow.getAllWindows()[0];
      const options = {
        title: kind === 'chat' ? 'Export TeamHouse chat' : 'Export session summary',
        defaultPath: kind === 'chat' ? 'teamhouse-chat.txt' : 'teamhouse-session-summary.txt',
        filters: [{ name: 'Text files', extensions: ['txt'] }],
      };
      const result = parent ? await dialog.showSaveDialog(parent, options) : await dialog.showSaveDialog(options);
      if (result.canceled || !result.filePath) return false;
      try {
        await writeFile(result.filePath, transcript, { flag: 'wx' });
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code === 'EEXIST')
          throw new Error(
            kind === 'chat' ? 'Choose a new filename for the chat export.' : 'Choose a new filename for the summary.',
            { cause: e },
          );
        throw e;
      }
      return true;
    },
    pickFolder: async () => {
      const parent = BrowserWindow.getFocusedWindow() ?? BrowserWindow.getAllWindows()[0];
      const opts = { properties: ['openDirectory' as const], title: 'Choose a project folder' };
      const r = parent ? await dialog.showOpenDialog(parent, opts) : await dialog.showOpenDialog(opts);
      return r.canceled || !r.filePaths[0] ? null : r.filePaths[0];
    },
  });
  // Control API for the `teamhouse` terminal CLI. Off in the smoke runs and with TEAMHOUSE_NO_CLI=1.
  if (!agentSmoke && !reopenSmoke && !process.env['TEAMHOUSE_NO_CLI']) {
    try {
      const log = logger;
      const dir = app.getPath('userData');
      const server = await startControlServer({
        manager: m,
        focusWindow: focusMainWindow,
        quitIfHidden,
        subscribe: (cb) => {
          eventListeners.add(cb);
          return () => void eventListeners.delete(cb);
        },
        log,
        version: app.getVersion(),
      });
      await writeControlFile(dir, {
        apiVersion: CONTROL_API_VERSION,
        port: server.port,
        token: server.token,
        pid: process.pid,
        version: app.getVersion(),
      });
      control = server;
      log.info('control', `listening on 127.0.0.1:${server.port}`);
    } catch (e) {
      logger.warn('control', `not started: ${e instanceof Error ? e.message : 'error'}`);
    }
  }
  setMenu();
  const openWindow = (): BrowserWindow => {
    const window = createWindow();
    window.webContents.on('did-finish-load', () => fillPage(window));
    return window;
  };
  // Every load gets the full list: the first start, a reload, and a window opened again on macOS.
  const fillPage = (window: BrowserWindow): void => {
    const send = broadcast(window.webContents);
    send(m.snapshot());
    const plan = m.planSnapshotEvent();
    if (plan) send(plan);
    for (const e of m.pendingPermissionEvents()) send(e); // requests still waiting for an answer (page reload)
    for (const e of m.subagentEvents()) send(e); // sub-agents still running (page reload)
    for (const e of m.usageEvents()) send(e); // usage and limits are sent only when they change: a reloaded page would stay "unknown"
    // First-open check (Claude installed and logged in, pnpm, hooks, pty). Results arrive as `doctor.result` a moment later.
    if (!agentSmoke && !reopenSmoke) {
      void doctorChecks()
        .then((checks) => {
          for (const c of checks) if (!c.ok) logger?.warn('doctor', `${c.id} failed`);
          if (smoke) console.log(`doctor ${checks.map((c) => `${c.id}=${c.ok ? 'ok' : 'FAIL'}`).join(' ')}`);
          if (!window.isDestroyed()) send(m.doctorEvent(checks));
        })
        .catch((e: unknown) => logger?.error('doctor', e instanceof Error ? e.message : 'failed'));
    }
  };
  const window = openWindow();
  if (agentSmoke) void runAgentSmoke(m, agentSmoke);
  if (process.env['TEAMHOUSE_CHAT_SMOKE'])
    void runChatSmoke(m, smokeEvents, (code) => {
      if (code === 0) app.quit();
      else app.exit(code);
    });
  else if (process.env['TEAMHOUSE_TEAM_SMOKE'])
    void runTeamSmoke(m, smokeEvents, (code) => {
      if (code === 0) app.quit();
      else app.exit(code);
    });
  else if (reopenSmoke)
    void runReopenSmoke(m, (code) => {
      if (code === 0) app.quit();
      else app.exit(code);
    });

  if (smoke) {
    window.webContents.once('did-finish-load', () => {
      setTimeout(() => {
        void window.webContents.capturePage().then(async (image) => {
          await writeFile(smoke, image.toPNG());
          console.log('smoke: window loaded');
          app.quit();
        });
      }, 6000);
    });
    window.webContents.once('did-fail-load', (_event, code, description) => {
      console.error(`smoke: load failed ${code} ${description}`);
      app.exit(1);
    });
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length > 0) return;
    windowShown = true;
    openWindow();
  });
});

app.on('before-quit', () => {
  quitting = true;
  if (control) {
    removeControlFile(app.getPath('userData'), control.token);
    void control.close();
    control = null;
  }
  voice?.dispose();
  void manager?.dispose();
  for (const window of BrowserWindow.getAllWindows()) rememberWindow(window);
  store?.close();
  store = null; // the windows close after this
});

function smokeLog(event: { type: string; seq: number; payload: unknown }): void {
  if (event.type === 'terminal.data') {
    if (!smokeFirstData) {
      smokeFirstData = true;
      console.log(`agent-smoke first terminal data at ${Date.now() - smokeT0}ms`);
    }
    return;
  }
  const p = event.payload as { status?: string; patch?: { status?: string }; reason?: string; id?: string };
  console.log(
    `agent-smoke ${Date.now() - smokeT0}ms seq=${event.seq} ${event.type} ${p.patch?.status ?? p.status ?? p.reason ?? ''}`,
  );
}
const smokeT0 = Date.now();
let smokeFirstData = false;

async function runAgentSmoke(m: AgentManager, project: string): Promise<void> {
  // eslint-disable-next-line no-useless-assignment -- left as is: P1b changes only the format of src/main (Runtime owns it)
  let bytes = 0;
  const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
  const agent = await m.spawn({ projectPath: project });
  console.log(`agent-smoke spawned ${agent.id} at ${Date.now() - smokeT0}ms`);
  await sleep(2500);
  bytes = m.replay(agent.id).data.length;
  console.log(`agent-smoke terminal bytes after 2.5s: ${bytes}`);
  m.resize(agent.id, 100, 40);
  m.kill(agent.id);
  await sleep(2500);
  console.log(`agent-smoke agents left: ${m.list().length}`);
  app.exit(bytes > 0 && m.list().length === 0 ? 0 : 1);
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
