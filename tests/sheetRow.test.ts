import { describe, expect, it } from 'vitest';
import { assessReadiness } from '@/domain/readiness';
import { checkRules } from '@/domain/rules';
import { SHEET_COLUMNS, toCsv, toSheetRow } from '@/domain/sheetRow';
import { specWith, threadWith } from './helpers';

describe('sheet export', () => {
  it('escapes commas, quotes and line breaks', () => {
    expect(toCsv([['a,b', 'say "hi"', 'two\nlines', 'plain']])).toBe('"a,b","say ""hi""","two\nlines",plain');
  });

  it('marks unconfirmed values, leaves missing ones blank and says what we are waiting on', () => {
    const spec = specWith({ widthMm: 800 });
    const row = toSheetRow(threadWith([]), spec, assessReadiness(spec, checkRules(spec)));
    expect(row).toHaveLength(SHEET_COLUMNS.length);
    expect(row[SHEET_COLUMNS.indexOf('Width (mm)')]).toBe('800mm (unconfirmed)');
    expect(row[SHEET_COLUMNS.indexOf('Taps')]).toBe('');
    expect(row[SHEET_COLUMNS.indexOf('Waiting on')]).toContain('Taps');
  });
});
