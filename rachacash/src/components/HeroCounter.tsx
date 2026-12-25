import { Flame, Pencil, RotateCcw, Share2, Trash2, TrendingUp } from 'lucide-react';
import type { HabitCounter } from '../types';
import {
  formatCLP,
  formatShortDate,
  pad2,
  projectSavings,
  splitCLPWithCents,
  splitDuration,
} from '../utils/format';
import { HabitIcon } from './HabitIcons';

interface HeroCounterProps {
  counter: HabitCounter;
  elapsedMs: number;
  savedCLP: number;
  canDelete: boolean;
  onShare: () => void;
  onEdit: () => void;
  onRelapse: () => void;
  onDelete: () => void;
}

export function HeroCounter({
  counter,
  elapsedMs,
  savedCLP,
  canDelete,
  onShare,
  onEdit,
  onRelapse,
  onDelete,
}: HeroCounterProps) {
  const duration = splitDuration(elapsedMs);
  const { whole, cents } = splitCLPWithCents(savedCLP);
  const yearlyCLP = projectSavings(counter.weeklySpendCLP, 1);
  const monthlyCLP = yearlyCLP / 12;
  const dailyCLP = counter.weeklySpendCLP / 7;

  const clockUnits = [
    { label: duration.days === 1 ? 'Día' : 'Días', value: String(duration.days) },
    { label: 'Horas', value: pad2(duration.hours) },
    { label: 'Min', value: pad2(duration.minutes) },
    { label: 'Seg', value: pad2(duration.seconds) },
  ];

  return (
    <section className="rc-card rc-hero-glow rounded-3xl p-5 sm:p-8 lg:p-10">
      {/* Top row: Habit metadata & subtle actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
            style={{
              backgroundColor: 'var(--rc-streak-soft)',
              color: 'var(--rc-streak-text)',
            }}
            aria-hidden="true"
          >
            <HabitIcon presetKey={counter.presetKey} className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h1
              className="truncate text-lg font-bold tracking-tight sm:text-2xl"
              style={{ color: 'var(--rc-text)' }}
            >
              {counter.name}
            </h1>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--rc-text-muted)' }}>
              Inicio {formatShortDate(counter.startedAt)} · {formatCLP(counter.weeklySpendCLP)} por semana
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onEdit}
            aria-label="Editar hábito"
            title="Editar hábito"
            className="flex h-9 w-9 items-center justify-center rounded-lg border transition-colors hover:opacity-80"
            style={{
              backgroundColor: 'var(--rc-surface-elevated)',
              borderColor: 'var(--rc-border)',
              color: 'var(--rc-text-muted)',
            }}
          >
            <Pencil className="h-4 w-4" />
          </button>
          {canDelete && (
            <button
              type="button"
              onClick={onDelete}
              aria-label="Eliminar contador"
              title="Eliminar contador"
              className="flex h-9 w-9 items-center justify-center rounded-lg border transition-colors hover:text-rose-500"
              style={{
                backgroundColor: 'var(--rc-surface-elevated)',
                borderColor: 'var(--rc-border)',
                color: 'var(--rc-text-muted)',
              }}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main focal display: Live CLP savings */}
      <div className="mt-8 text-center sm:mt-10">
        <p
          className="text-xs font-semibold sm:text-sm"
          style={{ color: 'var(--rc-text-muted)' }}
        >
          Dinero ahorrado en vivo
        </p>

        <div
          className="mt-2 flex items-baseline justify-center gap-1 tabular-nums"
          aria-live="off"
        >
          <span
            className="font-black tracking-tight"
            style={{
              color: 'var(--rc-accent-text)',
              fontSize: 'clamp(2.75rem, 8vw, 5.25rem)',
              lineHeight: 1.02,
            }}
          >
            {whole}
          </span>
          <span
            className="text-xl font-bold tabular-nums opacity-70 sm:text-3xl"
            style={{ color: 'var(--rc-accent-text)' }}
          >
            ,{cents}
          </span>
          <span
            className="ml-1.5 text-sm font-bold sm:text-lg"
            style={{ color: 'var(--rc-text-subtle)' }}
          >
            CLP
          </span>
        </div>

        {/* Live Clock Grid */}
        <div className="mx-auto mt-7 grid max-w-xl grid-cols-4 gap-2 sm:mt-9 sm:gap-3.5">
          {clockUnits.map((unit, idx) => (
            <div
              key={unit.label}
              className="rounded-2xl py-3 px-2 sm:py-4 sm:px-3"
              style={{
                backgroundColor: 'var(--rc-surface-elevated)',
                border: '1px solid var(--rc-border-subtle)',
              }}
            >
              <div
                className="flex items-center justify-center gap-1 text-2xl font-extrabold tabular-nums tracking-tight sm:text-4xl"
                style={{
                  color: idx === 0 && duration.days > 0 ? 'var(--rc-streak-text)' : 'var(--rc-text)',
                }}
              >
                {idx === 0 && duration.days > 0 && (
                  <Flame className="h-5 w-5 shrink-0 sm:h-6 sm:w-6" style={{ color: 'var(--rc-streak)' }} />
                )}
                <span>{unit.value}</span>
              </div>
              <p
                className="mt-1 text-[11px] font-medium sm:text-xs"
                style={{ color: 'var(--rc-text-subtle)' }}
              >
                {unit.label}
              </p>
            </div>
          ))}
        </div>

        {/* Motivational 1-Year Projection */}
        <div
          className="mt-6 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm sm:mt-7 sm:text-base"
          style={{ color: 'var(--rc-text-muted)' }}
        >
          <TrendingUp className="h-4 w-4 shrink-0" style={{ color: 'var(--rc-accent)' }} />
          <span>A este ritmo ahorrarás</span>
          <strong
            className="font-bold tabular-nums"
            style={{ color: 'var(--rc-text)' }}
          >
            {formatCLP(yearlyCLP)} CLP
          </strong>
          <span>en 1 año</span>
        </div>

        {/* Subtle pace metrics separated cleanly */}
        <div
          className="mt-2 flex items-center justify-center gap-3 text-xs tabular-nums"
          style={{ color: 'var(--rc-text-subtle)' }}
        >
          <span>{formatCLP(dailyCLP)} / día</span>
          <span aria-hidden="true">·</span>
          <span>{formatCLP(monthlyCLP)} / mes</span>
        </div>
      </div>

      {/* Primary Action + Discreet Relapse button */}
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:mt-9 sm:flex-row">
        <button
          type="button"
          onClick={onShare}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl px-6 text-sm font-bold transition-transform active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 sm:w-auto sm:min-w-[260px] sm:text-base"
          style={{
            backgroundColor: 'var(--rc-accent)',
            color: 'var(--rc-accent-fg)',
            outlineColor: 'var(--rc-accent)',
          }}
        >
          <Share2 className="h-4 w-4 shrink-0" />
          <span>Compartir Tarjeta de Racha</span>
        </button>

        <button
          type="button"
          onClick={onRelapse}
          className="flex h-11 items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-medium transition-colors hover:text-rose-500 sm:text-sm"
          style={{ color: 'var(--rc-text-subtle)' }}
        >
          <RotateCcw className="h-3.5 w-3.5 shrink-0" />
          <span>Tuve una recaída (Reiniciar reloj)</span>
        </button>
      </div>
    </section>
  );
}
