import { useState } from 'react';
import { History, RotateCcw, Trophy, X } from 'lucide-react';
import type { HabitCounter } from '../types';
import { formatCLP, formatCompactDuration, formatShortDate } from '../utils/format';

interface RecordsSectionProps {
  counter: HabitCounter;
  elapsedMs: number;
  onTriggerRelapse: () => void;
}

export function RecordsSection({
  counter,
  elapsedMs,
  onTriggerRelapse,
}: RecordsSectionProps) {
  const bestMs = Math.max(counter.bestStreakMs, elapsedMs);
  const history = counter.relapseHistory;

  return (
    <section className="rc-card rounded-3xl p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <History className="h-4 w-4" style={{ color: 'var(--rc-text-muted)' }} />
            <h2 className="text-lg font-bold tracking-tight" style={{ color: 'var(--rc-text)' }}>
              Récords Personales e Historial
            </h2>
          </div>
          <p className="mt-1 text-xs sm:text-sm" style={{ color: 'var(--rc-text-muted)' }}>
            Si tropiezas, no pierdes tu aprendizaje: cada intento queda registrado.
          </p>
        </div>

        <div
          className="flex items-center gap-2.5 rounded-2xl px-4 py-2.5"
          style={{
            backgroundColor: 'var(--rc-surface-elevated)',
            border: '1px solid var(--rc-border-subtle)',
          }}
        >
          <Trophy className="h-4.5 w-4.5 shrink-0" style={{ color: 'var(--rc-streak)' }} />
          <div>
            <p className="text-[11px]" style={{ color: 'var(--rc-text-subtle)' }}>
              Mejor racha histórica
            </p>
            <p
              className="text-sm font-bold tabular-nums"
              style={{ color: 'var(--rc-text)' }}
            >
              {formatCompactDuration(bestMs)}
            </p>
          </div>
        </div>
      </div>

      {history.length === 0 ? (
        <div
          className="mt-5 flex flex-col items-start justify-between gap-3 rounded-2xl border border-dashed px-4 py-5 sm:flex-row sm:items-center"
          style={{ borderColor: 'var(--rc-border)' }}
        >
          <p className="text-sm" style={{ color: 'var(--rc-text-muted)' }}>
            Aún no tienes recaídas registradas. Sigue defendiendo tu racha actual.
          </p>
          <button
            type="button"
            onClick={onTriggerRelapse}
            className="flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors hover:text-rose-500 whitespace-nowrap shrink-0"
            style={{
              backgroundColor: 'var(--rc-surface-elevated)',
              borderColor: 'var(--rc-border)',
              color: 'var(--rc-text-muted)',
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reiniciar reloj
          </button>
        </div>
      ) : (
        <div className="mt-5 divide-y" style={{ borderColor: 'var(--rc-border-subtle)' }}>
          {history.map((rec) => (
            <div
              key={rec.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
              style={{ borderColor: 'var(--rc-border-subtle)' }}
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold tabular-nums" style={{ color: 'var(--rc-text)' }}>
                  {formatCompactDuration(rec.durationMs)}
                </p>
                <p className="text-xs" style={{ color: 'var(--rc-text-subtle)' }}>
                  {formatShortDate(rec.startedAt)} — {formatShortDate(rec.endedAt)}
                  {rec.note ? ` · "${rec.note}"` : ''}
                </p>
              </div>
              <p
                className="text-sm font-bold tabular-nums shrink-0"
                style={{ color: 'var(--rc-accent-text)' }}
              >
                {formatCLP(rec.savedCLP)} ahorrados
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

interface RelapseModalProps {
  habitName: string;
  elapsedMs: number;
  savedCLP: number;
  onConfirm: (note: string) => void;
  onCancel: () => void;
}

export function RelapseModal({
  habitName,
  elapsedMs,
  savedCLP,
  onConfirm,
  onCancel,
}: RelapseModalProps) {
  const [note, setNote] = useState('');

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Registrar recaída y reiniciar reloj"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        className="rc-card w-full max-w-md rounded-t-3xl p-5 sm:rounded-3xl sm:p-6"
        style={{ backgroundColor: 'var(--rc-bg)' }}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold tracking-tight" style={{ color: 'var(--rc-text)' }}>
              Reiniciar "{habitName}"
            </h2>
            <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--rc-text-muted)' }}>
              No te castigues: volver a intentarlo es parte del proceso. Guardaremos tu racha de{' '}
              <strong style={{ color: 'var(--rc-text)' }}>
                {formatCompactDuration(elapsedMs)}
              </strong>{' '}
              y{' '}
              <strong style={{ color: 'var(--rc-accent-text)' }}>
                {formatCLP(savedCLP)} CLP
              </strong>{' '}
              en tu historial antes de volver a cero.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cerrar"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
            style={{
              backgroundColor: 'var(--rc-surface)',
              borderColor: 'var(--rc-border)',
              color: 'var(--rc-text-muted)',
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5">
          <label
            htmlFor="relapse-note"
            className="text-xs font-semibold"
            style={{ color: 'var(--rc-text)' }}
          >
            ¿Qué lo gatilló? (opcional, para aprender)
          </label>
          <input
            id="relapse-note"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={80}
            placeholder="Ej: estrés en la pega, juntarme con amigos..."
            className="mt-2 h-11 w-full rounded-xl border px-3.5 text-sm outline-none"
            style={{
              backgroundColor: 'var(--rc-surface)',
              borderColor: 'var(--rc-border)',
              color: 'var(--rc-text)',
            }}
          />
        </div>

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row">
          <button
            type="button"
            onClick={onCancel}
            className="h-11 flex-1 rounded-xl border px-4 text-sm font-semibold"
            style={{
              backgroundColor: 'var(--rc-surface)',
              borderColor: 'var(--rc-border)',
              color: 'var(--rc-text)',
            }}
          >
            Seguir con mi racha
          </button>
          <button
            type="button"
            onClick={() => onConfirm(note.trim())}
            className="h-11 flex-1 rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-rose-500"
          >
            Guardar y reiniciar
          </button>
        </div>
      </div>
    </div>
  );
}
