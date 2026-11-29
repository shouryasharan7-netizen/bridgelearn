import { describe, expect, it } from 'vitest';
import { safeLoadState, type PersistedBridgeState } from './storage';

describe('storage', () => {
  it('recovers gracefully to default state when stored JSON is corrupted', () => {
    const fallback: PersistedBridgeState = {
      dailyBudgetMinutes: 45,
      energyMode: 'balanced',
      lens: 'standard',
      bionicEnabled: false,
      syllabusText: 'BIO 101 | Lab | due 2026-12-01 | 30m',
      blocks: [],
      mastery: [],
    };

    const mockStorage = {
      getItem: () => '{bad json!!!',
      setItem: () => {},
      removeItem: () => {},
    };

    const loaded = safeLoadState(mockStorage, fallback);
    expect(loaded).toEqual(fallback);
  });

  it('merges valid persisted state over fallback safely', () => {
    const fallback: PersistedBridgeState = {
      dailyBudgetMinutes: 45,
      energyMode: 'balanced',
      lens: 'standard',
      bionicEnabled: false,
      syllabusText: '',
      blocks: [],
      mastery: [],
    };

    const mockStorage = {
      getItem: () =>
        JSON.stringify({
          dailyBudgetMinutes: 75,
          lens: 'dyslexia',
          bionicEnabled: true,
        }),
      setItem: () => {},
      removeItem: () => {},
    };

    const loaded = safeLoadState(mockStorage, fallback);
    expect(loaded.dailyBudgetMinutes).toBe(75);
    expect(loaded.lens).toBe('dyslexia');
    expect(loaded.bionicEnabled).toBe(true);
    expect(loaded.energyMode).toBe('balanced');
  });
});
