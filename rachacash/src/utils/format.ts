const MS_PER_SECOND = 1000;
const MS_PER_MINUTE = 60 * MS_PER_SECOND;
const MS_PER_HOUR = 60 * MS_PER_MINUTE;
const MS_PER_DAY = 24 * MS_PER_HOUR;
const MS_PER_WEEK = 7 * MS_PER_DAY;

export interface DurationParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
}

export function splitDuration(elapsedMs: number): DurationParts {
  const safeMs = Math.max(0, elapsedMs);
  const days = Math.floor(safeMs / MS_PER_DAY);
  const remDay = safeMs % MS_PER_DAY;
  const hours = Math.floor(remDay / MS_PER_HOUR);
  const remHour = remDay % MS_PER_HOUR;
  const minutes = Math.floor(remHour / MS_PER_MINUTE);
  const seconds = Math.floor((remHour % MS_PER_MINUTE) / MS_PER_SECOND);
  return { days, hours, minutes, seconds, totalMs: safeMs };
}

export function pad2(value: number): string {
  return String(Math.floor(value)).padStart(2, '0');
}

export function calculateSavedCLP(weeklySpendCLP: number, elapsedMs: number): number {
  if (!Number.isFinite(weeklySpendCLP) || weeklySpendCLP <= 0) return 0;
  return (Math.max(0, elapsedMs) / MS_PER_WEEK) * weeklySpendCLP;
}

export function calculatePerSecondCLP(weeklySpendCLP: number): number {
  return weeklySpendCLP / (7 * 24 * 60 * 60);
}

export function formatCLP(amount: number, showDecimals = false): string {
  const safeAmount = Math.max(0, Number.isFinite(amount) ? amount : 0);
  if (showDecimals) {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(safeAmount);
  }
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.floor(safeAmount));
}

export function splitCLPWithCents(amount: number): { whole: string; cents: string } {
  const safe = Math.max(0, Number.isFinite(amount) ? amount : 0);
  const wholeInt = Math.floor(safe);
  const centsInt = Math.floor((safe - wholeInt) * 100);
  const wholeFormatted = new Intl.NumberFormat('es-CL', {
    maximumFractionDigits: 0,
  }).format(wholeInt);
  return {
    whole: `$${wholeFormatted}`,
    cents: pad2(centsInt),
  };
}

export function projectSavings(weeklySpendCLP: number, years: number): number {
  return weeklySpendCLP * 52.142857 * years;
}

/**
 * Compound interest projection assuming monthly deposits at an annual rate
 * (e.g., 6% annual conservative reference like a deposit/money-market fund).
 */
export function projectCompoundSavings(
  weeklySpendCLP: number,
  years: number,
  annualRate = 0.06
): number {
  const monthlyContribution = (weeklySpendCLP * 52.142857) / 12;
  const monthlyRate = annualRate / 12;
  const months = Math.round(years * 12);
  if (monthlyRate === 0) return monthlyContribution * months;
  return monthlyContribution * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);
}

export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('es-CL', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export function formatDateTimeInputValue(date: Date): string {
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
}

export function formatCompactDuration(ms: number): string {
  const { days, hours, minutes } = splitDuration(ms);
  if (days >= 1) {
    return `${days} ${days === 1 ? 'día' : 'días'}${hours > 0 ? ` ${hours} h` : ''}`;
  }
  if (hours >= 1) {
    return `${hours} h ${minutes} min`;
  }
  return `${Math.max(0, minutes)} min`;
}

export function formatRemainingTime(targetMs: number, elapsedMs: number): string {
  const diff = Math.max(0, targetMs - elapsedMs);
  const { days, hours, minutes } = splitDuration(diff);
  if (days > 0) return `Faltan ${days}d ${hours}h`;
  if (hours > 0) return `Faltan ${hours}h ${minutes}m`;
  return `Faltan ${Math.max(1, minutes)}m`;
}
