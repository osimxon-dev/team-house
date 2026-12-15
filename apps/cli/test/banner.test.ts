import { describe, expect, it } from 'vitest';
import { bannerLines, logoRows } from '../src/banner.js';

const input = {
  version: '0.3.0',
  provider: 'gemini',
  name: 'proj-gemini',
  folder: '/home/me/proj',
  home: '/home/me',
  color: false,
};

describe('banner', () => {
  it('is TeamHouse Code with our own version, the tool, the worker and the folder, next to a four-row logo', () => {
    const lines = bannerLines(input);
    expect(lines).toHaveLength(4);
    expect(lines[0]).toContain('TeamHouse Code v0.3.0');
    expect(lines[1]).toContain('Gemini worker proj-gemini');
    expect(lines[2]).toContain('~/proj');
    expect(lines.join('\n')).not.toContain('Claude Code');
    expect(lines.join('\n')).not.toContain('\x1b');
  });

  it('colours the tool in its own accent and the title in amber', () => {
    const text = bannerLines({ ...input, color: true }).join('\n');
    expect(text).toContain('\x1b[38;2;122;167;255mGemini worker'); // #7aa7ff
    expect(text).toContain('\x1b[38;2;232;180;84mTeamHouse Code'); // #e8b454
    expect(bannerLines({ ...input, provider: 'agy', color: true }).join('\n')).toContain('\x1b[38;2;111;211;166m');
  });

  it('draws the house in four rows of equal width, and never leaves a colour switched on', () => {
    for (const color of [false, true]) {
      const rows = logoRows(color);
      expect(rows).toHaveLength(4);
      // eslint-disable-next-line no-control-regex
      const widths = rows.map((r) => r.replace(/\x1b\[[0-9;]*m/g, '').length);
      expect(new Set(widths)).toEqual(new Set([12]));
    }
    // eslint-disable-next-line no-control-regex
    expect(logoRows(true).join('')).not.toMatch(/48;2;[0-9;]+m▀(?!\x1b\[0m)/);
  });
});
