import { describe, expect, it } from 'vitest';
import { onPath, resolveLaunch, type LaunchFs } from '../src/main/agents/command.js';

const fakeFs = (files: Record<string, string>): LaunchFs => ({
  exists: (p) => p in files,
  read: (p) => files[p] ?? '',
});
const env = { Path: 'C:\\tools;C:\\npm;C:\\node', USERPROFILE: 'C:\\Users\\dev' };
const evil = ['--append-system-prompt', 'Your role: a & calc.exe'];

describe('resolveLaunch', () => {
  it('leaves the name to the OS outside Windows', () => {
    expect(resolveLaunch('claude', ['-v'], {}, 'linux', fakeFs({}))).toEqual({ file: 'claude', args: ['-v'] });
  });

  it('finds the .exe on PATH, and the native install folder even when PATH lacks it', () => {
    const onPath = fakeFs({ 'C:\\tools\\claude.exe': '' });
    expect(resolveLaunch('claude', ['-v'], env, 'win32', onPath)).toEqual({
      file: 'C:\\tools\\claude.exe',
      args: ['-v'],
    });
    const native = fakeFs({ 'C:\\Users\\dev\\.local\\bin\\claude.exe': '' });
    expect(resolveLaunch('claude', [], env, 'win32', native)?.file).toBe('C:\\Users\\dev\\.local\\bin\\claude.exe');
  });

  it('starts what an npm shim points at instead of the shim', () => {
    const exe = fakeFs({
      'C:\\npm\\claude.cmd': '@"%~dp0\\node_modules\\cc\\bin\\claude.exe" %*',
      'C:\\npm\\node_modules\\cc\\bin\\claude.exe': '',
    });
    expect(resolveLaunch('claude', evil, env, 'win32', exe)).toEqual({
      file: 'C:\\npm\\node_modules\\cc\\bin\\claude.exe',
      args: evil,
    });
    const js = fakeFs({
      'C:\\npm\\pnpm.cmd': 'IF EXIST "%dp0%\\node.exe" (\n) \n"%_prog%" "%dp0%\\node_modules\\pnpm\\bin\\pnpm.cjs" %*',
      'C:\\npm\\node_modules\\pnpm\\bin\\pnpm.cjs': '',
      'C:\\node\\node.exe': '',
    });
    expect(resolveLaunch('pnpm', ['--version'], env, 'win32', js)).toEqual({
      file: 'C:\\node\\node.exe',
      args: ['C:\\npm\\node_modules\\pnpm\\bin\\pnpm.cjs', '--version'],
    });
  });

  it('uses cmd.exe for an unknown shim only when there are no arguments to inject through', () => {
    const fs = fakeFs({ 'C:\\npm\\gemini.cmd': '@echo off' });
    expect(resolveLaunch('gemini', [], env, 'win32', fs)).toEqual({
      file: 'cmd.exe',
      args: ['/d', '/c', 'C:\\npm\\gemini.cmd'],
    });
    expect(resolveLaunch('gemini', evil, env, 'win32', fs)).toBeNull();
  });

  it('is null when nothing is installed, and never looks in relative PATH entries', () => {
    expect(resolveLaunch('claude', [], env, 'win32', fakeFs({}))).toBeNull();
    const planted = fakeFs({ 'claude.exe': '', '.\\claude.exe': '' });
    expect(resolveLaunch('claude', [], { PATH: '.;' }, 'win32', planted)).toBeNull();
  });

  it('keeps a full path as given', () => {
    expect(resolveLaunch('C:\\a\\app.exe', ['-e', '0'], env, 'win32', fakeFs({}))).toEqual({
      file: 'C:\\a\\app.exe',
      args: ['-e', '0'],
    });
  });
});

describe('onPath', () => {
  const exists = (p: string): boolean => p === '/usr/bin/codex';
  it('finds a program in one of the PATH folders', () => {
    expect(onPath('codex', '/bin:/usr/bin', exists)).toBe(true);
    expect(onPath('gemini', '/bin:/usr/bin', exists)).toBe(false);
  });
  it('leaves a full path, or a missing PATH, to the system', () => {
    expect(onPath('/opt/codex', '/bin', exists)).toBe(true);
    expect(onPath('gemini', undefined, exists)).toBe(true);
  });
});
