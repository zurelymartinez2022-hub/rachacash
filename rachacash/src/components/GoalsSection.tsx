import { CheckCircle2 } from 'lucide-react';
import { CHILEAN_GOALS } from '../data/catalog';
import { formatCLP } from '../utils/format';
import { GoalIcon } from './HabitIcons';

interface GoalsSectionProps {
  savedCLP: number;
}

export function GoalsSection({ savedCLP }: GoalsSectionProps) {
  const unlockedCount = CHILEAN_GOALS.filter((g) => savedCLP >= g.amountCLP).length;
  const nextGoal = CHILEAN_GOALS.find((g) => savedCLP < g.amountCLP);

  return (
    <section className="rc-card rounded-3xl p-5 sm:p-7">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold tracking-tight sm:text-xl" style={{ color: 'var(--rc-text)' }}>
            ¿Qué te puedes comprar hoy?
          </h2>
          <p className="mt-1 text-xs sm:text-sm" style={{ color: 'var(--rc-text-muted)' }}>
            {nextGoal
              ? `Te faltan ${formatCLP(nextGoal.amountCLP - savedCLP)} CLP para "${nextGoal.title}".`
              : 'Desbloqueaste todas las metas de referencia.'}
          </p>
        </div>
        <span
          className="text-xs font-semibold tabular-nums sm:text-sm"
          style={{ color: 'var(--rc-accent-text)' }}
        >
          {unlockedCount} de {CHILEAN_GOALS.length} desbloqueadas
        </span>
      </div>

      <div className="mt-6 divide-y" style={{ borderColor: 'var(--rc-border-subtle)' }}>
        {CHILEAN_GOALS.map((goal) => {
          const progress = Math.min(100, (savedCLP / goal.amountCLP) * 100);
          const unlocked = savedCLP >= goal.amountCLP;
          const remaining = Math.max(0, goal.amountCLP - savedCLP);

          return (
            <div
              key={goal.id}
              className="py-4 first:pt-0 last:pb-0"
              style={{ borderColor: 'var(--rc-border-subtle)' }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <span
                    className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors"
                    style={
                      unlocked
                        ? {
                            backgroundColor: 'var(--rc-accent-soft)',
                            color: 'var(--rc-accent-text)',
                          }
                        : {
                            backgroundColor: 'var(--rc-surface-elevated)',
                            color: 'var(--rc-text-subtle)',
                          }
                    }
                    aria-hidden="true"
                  >
                    {unlocked ? (
                      <CheckCircle2 className="h-4.5 w-4.5" />
                    ) : (
                      <GoalIcon iconKey={goal.iconKey} className="h-4 w-4" />
                    )}
                  </span>

                  <div className="min-w-0">
                    <p
                      className="text-sm font-semibold sm:text-[15px]"
                      style={{ color: 'var(--rc-text)' }}
                    >
                      {goal.title}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--rc-text-subtle)' }}>
                      {unlocked
                        ? 'Listo para comprarlo al contado'
                        : `Faltan ${formatCLP(remaining)}`}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p
                    className="text-sm font-bold tabular-nums"
                    style={{ color: unlocked ? 'var(--rc-accent-text)' : 'var(--rc-text)' }}
                  >
                    {formatCLP(goal.amountCLP)}
                  </p>
                  <p
                    className="text-[11px] font-medium tabular-nums"
                    style={{ color: 'var(--rc-text-subtle)' }}
                  >
                    {unlocked ? 'Desbloqueado' : `${Math.floor(progress)}%`}
                  </p>
                </div>
              </div>

              <div
                className="mt-3 h-2 w-full overflow-hidden rounded-full"
                style={{ backgroundColor: 'var(--rc-surface-elevated)' }}
                role="progressbar"
                aria-valuenow={Math.round(progress)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={goal.title}
              >
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${progress}%`,
                    backgroundColor: unlocked ? 'var(--rc-accent)' : 'var(--rc-streak)',
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
