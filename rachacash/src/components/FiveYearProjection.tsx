import { useState } from 'react';
import { Crown, Lock, TrendingUp } from 'lucide-react';
import { formatCLP, projectCompoundSavings, projectSavings } from '../utils/format';

interface FiveYearProjectionProps {
  weeklySpendCLP: number;
  isPro: boolean;
  onUnlockPro: () => void;
}

const HORIZONS = [1, 2, 3, 5];

export function FiveYearProjection({
  weeklySpendCLP,
  isPro,
  onUnlockPro,
}: FiveYearProjectionProps) {
  const [investMode, setInvestMode] = useState(false);

  const maxAmount = Math.max(
    1,
    investMode
      ? projectCompoundSavings(weeklySpendCLP, 5, 0.06)
      : projectSavings(weeklySpendCLP, 5)
  );

  const fiveYearPlain = projectSavings(weeklySpendCLP, 5);
  const fiveYearInvested = projectCompoundSavings(weeklySpendCLP, 5, 0.06);
  const extraGain = fiveYearInvested - fiveYearPlain;

  return (
    <section className="rc-card relative overflow-hidden rounded-3xl p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4.5 w-4.5" style={{ color: 'var(--rc-accent)' }} />
            <h2 className="text-lg font-bold tracking-tight sm:text-xl" style={{ color: 'var(--rc-text)' }}>
              Proyección a 5 Años
            </h2>
          </div>
          <p className="mt-1 text-xs sm:text-sm" style={{ color: 'var(--rc-text-muted)' }}>
            El impacto real de mantener tu racha en el largo plazo.
          </p>
        </div>

        {isPro ? (
          <div
            className="flex items-center gap-1 rounded-xl p-1"
            style={{ backgroundColor: 'var(--rc-surface-elevated)' }}
          >
            <button
              type="button"
              onClick={() => setInvestMode(false)}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap"
              style={
                !investMode
                  ? { backgroundColor: 'var(--rc-accent)', color: 'var(--rc-accent-fg)' }
                  : { color: 'var(--rc-text-muted)' }
              }
            >
              Solo ahorro
            </button>
            <button
              type="button"
              onClick={() => setInvestMode(true)}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap"
              style={
                investMode
                  ? { backgroundColor: 'var(--rc-accent)', color: 'var(--rc-accent-fg)' }
                  : { color: 'var(--rc-text-muted)' }
              }
            >
              Invertido (6% anual)
            </button>
          </div>
        ) : (
          <span
            className="inline-flex items-center gap-1 text-xs font-semibold"
            style={{ color: 'var(--rc-streak-text)' }}
          >
            <Crown className="h-3.5 w-3.5" />
            Función Pro
          </span>
        )}
      </div>

      <div className="relative mt-6">
        <div
          className={`space-y-4 transition-all ${
            !isPro ? 'pointer-events-none select-none blur-[6px] opacity-60' : ''
          }`}
          aria-hidden={!isPro}
        >
          {HORIZONS.map((year) => {
            const val = investMode
              ? projectCompoundSavings(weeklySpendCLP, year, 0.06)
              : projectSavings(weeklySpendCLP, year);
            const pct = Math.min(100, (val / maxAmount) * 100);

            return (
              <div key={year} className="space-y-1.5">
                <div className="flex items-baseline justify-between text-sm">
                  <span className="font-medium" style={{ color: 'var(--rc-text-muted)' }}>
                    En {year} {year === 1 ? 'año' : 'años'}
                  </span>
                  <span
                    className="font-bold tabular-nums"
                    style={{ color: year === 5 ? 'var(--rc-accent-text)' : 'var(--rc-text)' }}
                  >
                    {formatCLP(val)} CLP
                  </span>
                </div>
                <div
                  className="h-2.5 w-full overflow-hidden rounded-full"
                  style={{ backgroundColor: 'var(--rc-surface-elevated)' }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: year === 5 ? 'var(--rc-accent)' : 'var(--rc-streak)',
                    }}
                  />
                </div>
              </div>
            );
          })}

          {investMode && (
            <p className="pt-2 text-xs tabular-nums" style={{ color: 'var(--rc-text-muted)' }}>
              Con un fondo conservador o depósito a plazo (~6% anual), ganarías{' '}
              <strong style={{ color: 'var(--rc-accent-text)' }}>
                +{formatCLP(extraGain)} CLP
              </strong>{' '}
              extra solo por interés compuesto.
            </p>
          )}
        </div>

        {!isPro && (
          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl p-4 text-center">
            <span
              className="flex h-11 w-11 items-center justify-center rounded-xl"
              style={{
                backgroundColor: 'var(--rc-streak-soft)',
                color: 'var(--rc-streak-text)',
              }}
            >
              <Lock className="h-5 w-5" />
            </span>
            <p className="mt-3 text-sm font-bold" style={{ color: 'var(--rc-text)' }}>
              Mira cuánto acumularás en 5 años
            </p>
            <p className="mt-1 max-w-xs text-xs" style={{ color: 'var(--rc-text-muted)' }}>
              Compara ahorro puro vs interés compuesto al 6% anual con Plan Pro.
            </p>
            <button
              type="button"
              onClick={onUnlockPro}
              className="mt-4 flex h-10 items-center gap-1.5 rounded-xl px-5 text-xs font-bold transition-transform active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--rc-accent)',
                color: 'var(--rc-accent-fg)',
              }}
            >
              <Crown className="h-3.5 w-3.5" />
              Desbloquear Pro ($3 USD/mes)
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
