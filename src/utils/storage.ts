import type {
  EnergyMode,
  LearnerLens,
  MasteryRecord,
  StudyBlock,
} from '../types/bridgelearn';

const STORAGE_KEY = 'bridgelearn.state.v1';
const SESSION_KEY_NAME = 'bridgelearn.gemini.key';

export interface PersistedBridgeState {
  dailyBudgetMinutes: number;
  energyMode: EnergyMode;
  lens: LearnerLens;
  bionicEnabled: boolean;
  syllabusText: string;
  blocks: StudyBlock[];
  mastery: MasteryRecord[];
}

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

export function safeLoadState(
  storage: StorageLike | undefined,
  fallback: PersistedBridgeState
): PersistedBridgeState {
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedBridgeState>;
    if (!parsed || typeof parsed !== 'object') return fallback;

    return {
      dailyBudgetMinutes:
        typeof parsed.dailyBudgetMinutes === 'number' && parsed.dailyBudgetMinutes >= 15
          ? parsed.dailyBudgetMinutes
          : fallback.dailyBudgetMinutes,
      energyMode:
        parsed.energyMode === 'low' ||
        parsed.energyMode === 'balanced' ||
        parsed.energyMode === 'focus'
          ? parsed.energyMode
          : fallback.energyMode,
      lens:
        parsed.lens === 'standard' ||
        parsed.lens === 'adhd' ||
        parsed.lens === 'dyslexia' ||
        parsed.lens === 'esl'
          ? parsed.lens
          : fallback.lens,
      bionicEnabled:
        typeof parsed.bionicEnabled === 'boolean'
          ? parsed.bionicEnabled
          : fallback.bionicEnabled,
      syllabusText:
        typeof parsed.syllabusText === 'string'
          ? parsed.syllabusText
          : fallback.syllabusText,
      blocks: Array.isArray(parsed.blocks) ? parsed.blocks : fallback.blocks,
      mastery: Array.isArray(parsed.mastery) ? parsed.mastery : fallback.mastery,
    };
  } catch {
    return fallback;
  }
}

export function safeSaveState(
  storage: StorageLike | undefined,
  state: PersistedBridgeState
): void {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota/storage errors cleanly
  }
}

export function clearSavedState(storage: StorageLike | undefined): void {
  if (!storage) return;
  try {
    storage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore cleanly
  }
}

export function loadSessionApiKey(): string {
  try {
    const envKey = import.meta.env?.VITE_GEMINI_API_KEY;
    const sessionKey =
      typeof window !== 'undefined'
        ? window.sessionStorage.getItem(SESSION_KEY_NAME)
        : null;
    return (sessionKey ?? envKey ?? '').trim();
  } catch {
    return '';
  }
}

export function saveSessionApiKey(key: string): void {
  try {
    if (typeof window === 'undefined') return;
    if (key.trim()) {
      window.sessionStorage.setItem(SESSION_KEY_NAME, key.trim());
    } else {
      window.sessionStorage.removeItem(SESSION_KEY_NAME);
    }
  } catch {
    // Ignore cleanly
  }
}
