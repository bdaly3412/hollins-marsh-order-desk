import { describe, expect, it } from 'vitest';
import { formatValue } from '@/domain/format';

describe('formatValue', () => {
  it('shows sizes in millimetres', () => expect(formatValue('widthMm', 800)).toBe('800mm'));
  it('shows catalogue names, not ids', () => expect(formatValue('basin', 'ellis-500')).toBe('Ellis undermount basin, 500mm'));
  it('says when nothing has been given', () => expect(formatValue('taps', null)).toBe('Not given yet'));
});
