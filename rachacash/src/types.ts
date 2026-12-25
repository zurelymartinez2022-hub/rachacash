export type HabitPresetKey =
  | 'delivery'
  | 'cigarros'
  | 'alcohol'
  | 'cafe'
  | 'compras'
  | 'apuestas'
  | 'custom';

export type ThemeMode = 'dark' | 'light';

export type ThemeStyle = 'standard' | 'gold' | 'cyber';

export interface RelapseRecord {
  id: string;
  habitName: string;
  startedAt: string;
  endedAt: string;
  durationMs: number;
  savedCLP: number;
  note?: string;
}

export interface HabitCounter {
  id: string;
  name: string;
  presetKey: HabitPresetKey;
  weeklySpendCLP: number;
  startedAt: string; // ISO string
  bestStreakMs: number;
  relapseHistory: RelapseRecord[];
  createdAt: string;
}

export interface AppState {
  counters: HabitCounter[];
  activeCounterId: string | null;
  themeMode: ThemeMode;
  themeStyle: ThemeStyle;
  isPro: boolean;
  proActivatedAt: string | null;
}

export interface HabitPreset {
  key: HabitPresetKey;
  label: string;
  shortLabel: string;
  suggestedWeeklyCLP: number;
  hint: string;
}

export interface ChileanGoal {
  id: string;
  amountCLP: number;
  title: string;
  description: string;
  iconKey: 'utensils' | 'pizza' | 'ticket' | 'footprints' | 'compass' | 'plane' | 'smartphone';
}

export interface AchievementMedal {
  id: string;
  title: string;
  subtitle: string;
  durationMs: number;
  tier: 'inicio' | 'impulso' | 'habito' | 'control' | 'leyenda';
}
