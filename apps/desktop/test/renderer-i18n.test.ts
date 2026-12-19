import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DICTS, getLocale, statusLabel, summaryText, t } from '../src/renderer/i18n';

const en = JSON.parse(readFileSync(join(__dirname, '../src/renderer/i18n/locales/en.json'), 'utf8')) as Record<
  string,
  string
>;

describe('i18n values', () => {
  it('has no unclosed or empty braces in any value', () => {
    for (const [key, value] of Object.entries(en)) {
      expect(value, key).not.toMatch(/\{\s*\}/);
      const opens = (value.match(/\{/g) ?? []).length;
      const closes = (value.match(/\}/g) ?? []).length;
      expect(opens, key).toBe(closes);
    }
  });
});

describe('i18n runtime helpers', () => {
  it('t() interpolates variables, keeps missing placeholders intact, and falls back to key', () => {
    expect(getLocale()).toBe('en');
    expect(t('doctor.error', { msg: 'boom' })).toContain('boom');
    expect(t('doctor.error')).toContain('{msg}');
    expect(t('nonexistent.key.for.test')).toBe('nonexistent.key.for.test');
  });

  it('summaryText handles zero, singular and many', () => {
    expect(summaryText(0, 0)).toBe(DICTS.en['summary.none']);
    expect(summaryText(1, 0)).toBe('1 worker · 0 working');
    expect(summaryText(3, 2)).toBe('3 workers · 2 working');
  });

  it('statusLabel maps agent statuses', () => {
    expect(statusLabel('idle')).toBe(DICTS.en['status.idle']);
    expect(statusLabel('typing')).toBe(DICTS.en['status.typing']);
    expect(statusLabel('error')).toBe(DICTS.en['status.error']);
  });
});
