import { describe, expect, it } from 'vitest';
import { bugReportUrl } from '../src/main/bugReport.js';

describe('bugReportUrl', () => {
  it('opens a new issue on our repository with the text and the app version, nothing else', () => {
    const url = new URL(
      bugReportUrl(' Voice ', 'The mic does nothing & more', {
        version: '0.6.0',
        platform: 'linux x64',
        electron: '45.5.0',
      }),
    );
    expect(url.origin + url.pathname).toBe('https://github.com/osimxon-dev/team-house/issues/new');
    expect(url.searchParams.get('title')).toBe('Voice');
    expect(url.searchParams.get('body')).toBe(
      'The mic does nothing & more\n\n---\nTeamHouse 0.6.0 · linux x64 · Electron 45.5.0',
    );
    expect([...url.searchParams.keys()]).toEqual(['title', 'body', 'labels']);
  });
  it('cuts long text', () => {
    const body = new URL(
      bugReportUrl('t', 'x'.repeat(5000), { version: '1', platform: 'p', electron: 'e' }),
    ).searchParams.get('body')!;
    expect(body.startsWith('x'.repeat(2000) + '\n')).toBe(true);
  });
});
