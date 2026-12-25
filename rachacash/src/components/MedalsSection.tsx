import { Award, Check, Lock } from 'lucide-react';
import { ACHIEVEMENT_MEDALS } from '../data/catalog';
import { formatRemainingTime } from '../utils/format';

interface MedalsSectionProps {
  elapsedMs: number;
}

export function MedalsSection({ elapsedMs }: MedalsSectionProps) {
  const unlockedCount = ACHIEVEMENT_MEDALS.filter((m) => elapsedMs >= m.durationMs).length;

  return (
    <section className="rc-card rounded-3xl p-5 sm:p-7">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold tracking-tight sm:text-xl" style={{ color: 'var(--rc-text)' }}>
            Medallas y Logros
          </h2>
          <p className="mt-1 text-xs sm:text-sm" style={{ color: 'var(--rc-text-muted)' }}>
            Hitos de constancia que se desbloquean automáticamente.
          </p>
        </div>
        <span
          className="text-xs font-semibold tabular-nums sm:text-sm"
          style={{ color: 'var(--rc-streak-text)' }}
        >
          {unlockedCount} / {ACHIEVEMENT_MEDALS.length} logradas
        </span>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {ACHIEVEMENT_MEDALS.map((medal) => {
          const unlocked = elapsedMs >= medal.durationMs;
          const pct = Math.min(100, (elapsedMs / medal.durationMs) * 100);

          return (
            <div
              key={medal.id}
              className="flex flex-col justify-between rounded-2xl p-4 transition-colors"
              style={{
                backgroundColor: unlocked
                  ? 'var(--rc-streak-soft)'
                  : 'var(--rc-surface-elevated)',
                border: `1px solid ${unlocked ? 'var(--rc-streak)' : 'var(--rc-border-subtle)'}`,
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-lg"
                  style={{
                    backgroundColor: unlocked ? 'var(--rc-streak)' : 'var(--rc-surface)',
                    color: unlocked ? '#09090b' : 'var(--rc-text-subtle)',
                  }}
                  aria-hidden="true"
                >
                  {unlocked ? <Award className="h-4 w-4" /> : <Lock className="h-3.5 w-3.5" />}
                </span>
                {unlocked && (
                  <span
                    className="flex items-center gap-0.5 text-[11px] font-semibold"
                    style={{ color: 'var(--rc-streak-text)' }}
                  >
                    <Check className="h-3 w-3" />
                    Lista
                  </span>
                )}
              </div>

              <div className="mt-3">
                <p
                  className="text-sm font-bold tabular-nums"
                  style={{ color: 'var(--rc-text)' }}
                >
                  {medal.title}
                </p>
                <p
                  className="mt-0.5 text-[11px]"
                  style={{ color: 'var(--rc-text-muted)' }}
                >
                  {unlocked
                    ? medal.subtitle
                    : formatRemainingTime(medal.durationMs, elapsedMs)}
                </p>
              </div>

              {!unlocked && (
                <div
                  className="mt-3 h-1.5 w-full overflow-hidden rounded-full"
                  style={{ backgroundColor: 'var(--rc-surface)' }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: 'var(--rc-streak)',
                    }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
