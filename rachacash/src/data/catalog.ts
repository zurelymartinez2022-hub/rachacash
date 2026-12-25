import type { AchievementMedal, ChileanGoal, HabitPreset, ThemeStyle } from '../types';

export const HABIT_PRESETS: HabitPreset[] = [
  {
    key: 'delivery',
    label: 'Sin PedidosYa / Delivery',
    shortLabel: 'Delivery',
    suggestedWeeklyCLP: 28000,
    hint: 'Ej: 3 pedidos de comida rápida a la semana',
  },
  {
    key: 'cigarros',
    label: 'Sin Cigarros',
    shortLabel: 'Cigarros',
    suggestedWeeklyCLP: 21000,
    hint: 'Ej: 4 cajetillas por semana',
  },
  {
    key: 'alcohol',
    label: 'Sin Alcohol',
    shortLabel: 'Alcohol',
    suggestedWeeklyCLP: 25000,
    hint: 'Ej: salidas o compras del fin de semana',
  },
  {
    key: 'cafe',
    label: 'Sin Café Caro',
    shortLabel: 'Café',
    suggestedWeeklyCLP: 18000,
    hint: 'Ej: 5 cafés de cadena a la semana',
  },
  {
    key: 'compras',
    label: 'Sin Compras Impulsivas',
    shortLabel: 'Compras',
    suggestedWeeklyCLP: 35000,
    hint: 'Ej: pedidos online o antojos no planeados',
  },
  {
    key: 'apuestas',
    label: 'Sin Apuestas',
    shortLabel: 'Apuestas',
    suggestedWeeklyCLP: 30000,
    hint: 'Ej: recargas semanales o combinadas',
  },
];

export const WEEKLY_AMOUNT_PRESETS = [10000, 20000, 25000, 40000, 60000];

export const CHILEAN_GOALS: ChileanGoal[] = [
  {
    id: 'completo',
    amountCLP: 5000,
    title: 'Un completo y bebida',
    description: 'Tu primera victoria tangible del día',
    iconKey: 'utensils',
  },
  {
    id: 'pizza',
    amountCLP: 15000,
    title: 'Sushi o pizza grande',
    description: 'Una comida rica sin culpa financiera',
    iconKey: 'pizza',
  },
  {
    id: 'cine',
    amountCLP: 25000,
    title: 'Entradas al cine con cabritas',
    description: 'Panoramas pagados con tu propio ahorro',
    iconKey: 'ticket',
  },
  {
    id: 'zapatillas',
    amountCLP: 80000,
    title: 'Zapatillas nuevas',
    description: 'Renovarte sin usar cuotas ni tarjeta',
    iconKey: 'footprints',
  },
  {
    id: 'escapada',
    amountCLP: 160000,
    title: 'Escapada de fin de semana',
    description: 'Dos días fuera para premiar tu disciplina',
    iconKey: 'compass',
  },
  {
    id: 'pasaje',
    amountCLP: 350000,
    title: 'Pasaje ida y vuelta en avión',
    description: 'Un viaje nacional o regional pagado al contado',
    iconKey: 'plane',
  },
  {
    id: 'iphone',
    amountCLP: 900000,
    title: 'iPhone / Consola nueva',
    description: 'Una meta mayor que antes parecía imposible',
    iconKey: 'smartphone',
  },
];

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

export const ACHIEVEMENT_MEDALS: AchievementMedal[] = [
  {
    id: '24h',
    title: '24 Horas',
    subtitle: 'Primer día completo',
    durationMs: 24 * HOUR,
    tier: 'inicio',
  },
  {
    id: '3d',
    title: '3 Días',
    subtitle: 'Rompes la inercia',
    durationMs: 3 * DAY,
    tier: 'inicio',
  },
  {
    id: '7d',
    title: '7 Días',
    subtitle: 'Una semana entera',
    durationMs: 7 * DAY,
    tier: 'impulso',
  },
  {
    id: '15d',
    title: '15 Días',
    subtitle: 'Quincena de control',
    durationMs: 15 * DAY,
    tier: 'impulso',
  },
  {
    id: '30d',
    title: '30 Días',
    subtitle: 'Un mes de hábito real',
    durationMs: 30 * DAY,
    tier: 'habito',
  },
  {
    id: '90d',
    title: '90 Días',
    subtitle: 'Identidad renovada',
    durationMs: 90 * DAY,
    tier: 'control',
  },
  {
    id: '180d',
    title: '180 Días',
    subtitle: 'Medio año invicto',
    durationMs: 180 * DAY,
    tier: 'control',
  },
  {
    id: '365d',
    title: '1 Año',
    subtitle: 'Disciplina de élite',
    durationMs: 365 * DAY,
    tier: 'leyenda',
  },
];

export interface ThemeStyleOption {
  id: ThemeStyle;
  name: string;
  description: string;
  isPro: boolean;
  swatchPrimary: string;
  swatchSecondary: string;
  swatchBg: string;
}

export const THEME_STYLE_OPTIONS: ThemeStyleOption[] = [
  {
    id: 'standard',
    name: 'Esmeralda',
    description: 'Estilo estándar fintech',
    isPro: false,
    swatchPrimary: '#10b981',
    swatchSecondary: '#f59e0b',
    swatchBg: '#18181b',
  },
  {
    id: 'gold',
    name: 'Lujo Dorado',
    description: 'Obsidiana y oro champán',
    isPro: true,
    swatchPrimary: '#eab308',
    swatchSecondary: '#b45309',
    swatchBg: '#16130e',
  },
  {
    id: 'cyber',
    name: 'Cyberpunk',
    description: 'Cian eléctrico y fucsia',
    isPro: true,
    swatchPrimary: '#22d3ee',
    swatchSecondary: '#e879f9',
    swatchBg: '#12101f',
  },
];
