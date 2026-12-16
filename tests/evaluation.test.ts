import { describe, expect, it } from 'vitest';
import { scoreField } from '@/domain/evaluation';
import type { FieldState } from '@/domain/spec';

const state = (status: FieldState['status'], value: FieldState['value']): FieldState =>
  ({ field: 'widthMm', status, value, evidence: null, history: [], rejected: [] });

describe('scoreField', () => {
  it('is correct when it asserts the right value', () =>
    expect(scoreField({ status: 'known', value: 800 }, state('proposed', 800))).toBe('correct'));
  it('is confidently wrong when it asserts the wrong value', () =>
    expect(scoreField({ status: 'known', value: 800 }, state('changed', 1000))).toBe('confident-wrong'));
  it('is a safe miss when it holds back on something that was known', () =>
    expect(scoreField({ status: 'known', value: 800 }, state('unclear', 800))).toBe('safe-miss'));
  it('is confidently wrong when it invents a value', () =>
    expect(scoreField({ status: 'missing', value: null }, state('proposed', 800))).toBe('confident-wrong'));
  it('is correct when it holds back on something genuinely unclear', () =>
    expect(scoreField({ status: 'unclear', value: 1200 }, state('unclear', 1200))).toBe('correct'));
});
