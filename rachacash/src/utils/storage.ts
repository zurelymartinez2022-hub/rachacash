import type { AppState, HabitCounter, ThemeMode, ThemeStyle } from '../types';

const STORAGE_KEY = 'rachacash_state_v1';

export const DEFAULT_STATE: AppState = {
  counters: [],
  activeCounterId: null,
  themeMode: 'dark',
  themeStyle: 'standard',
  isPro: false,
  proActivatedAt: null,
};

function sanitizeCounter(raw: unknown): HabitCounter | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.id !== 'string' || typeof obj.name !== 'string') return null;
  const weekly = Number(obj.weeklySpendCLP);
  const startedAt = typeof obj.startedAt === 'string' ? obj.startedAt : new Date().toISOString();
  return {
    id: obj.id,
    name: obj.name,
    presetKey: (typeof obj.presetKey === 'string' ? obj.presetKey : 'custom') as HabitCounter['presetKey'],
    weeklySpendCLP: Number.isFinite(weekly) && weekly > 0 ? weekly : 10000,
    startedAt,
    bestStreakMs: Number.isFinite(Number(obj.bestStreakMs)) ? Number(obj.bestStreakMs) : 0,
    relapseHistory: Array.isArray(obj.relapseHistory) ? obj.relapseHistory : [],
    createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : startedAt,
  };
}

export function loadAppState(): AppState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const counters = Array.isArray(parsed.counters)
      ? parsed.counters.map(sanitizeCounter).filter((c): c is HabitCounter => c !== null)
      : [];
    const themeMode: ThemeMode = parsed.themeMode === 'light' ? 'light' : 'dark';
    const isPro = Boolean(parsed.isPro);
    const rawStyle = parsed.themeStyle;
    const themeStyle: ThemeStyle =
      rawStyle === 'gold' || rawStyle === 'cyber'
        ? isPro
          ? rawStyle
          : 'standard'
        : 'standard';

    const activeCounterId =
      typeof parsed.activeCounterId === 'string' &&
      counters.some((c) => c.id === parsed.activeCounterId)
        ? parsed.activeCounterId
        : counters[0]?.id ?? null;

    return {
      counters,
      activeCounterId,
      themeMode,
      themeStyle,
      isPro,
      proActivatedAt: typeof parsed.proActivatedAt === 'string' ? parsed.proActivatedAt : null,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveAppState(state: AppState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `rc_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}
