import { useMemo, useState } from 'react';
import { ArrowRight, Calendar, Flame, X } from 'lucide-react';
import { HABIT_PRESETS, WEEKLY_AMOUNT_PRESETS } from '../data/catalog';
import type { HabitPresetKey } from '../types';
import {
  formatCLP,
  formatDateTimeInputValue,
  projectSavings,
} from '../utils/format';
import { HabitIcon } from './HabitIcons';

interface CounterFormProps {
  mode: 'onboarding' | 'create' | 'edit';
  initialName?: string;
  initialPresetKey?: HabitPresetKey;
  initialWeeklyCLP?: number;
  initialStartedAt?: string;
  onSubmit: (data: {
    name: string;
    presetKey: HabitPresetKey;
    weeklySpendCLP: number;
    startedAt: string;
  }) => void;
  onCancel?: () => void;
}

const QUICK_START_OFFSETS = [
  { label: 'Ahora mismo', daysAgo: 0 },
  { label: 'Hace 3 días', daysAgo: 3 },
  { label: 'Hace 1 semana', daysAgo: 7 },
  { label: 'Hace 1 mes', daysAgo: 30 },
];

export function CounterForm({
  mode,
  initialName = 'Sin PedidosYa / Delivery',
  initialPresetKey = 'delivery',
  initialWeeklyCLP = 25000,
  initialStartedAt,
  onSubmit,
  onCancel,
}: CounterFormProps) {
  const [presetKey, setPresetKey] = useState<HabitPresetKey>(initialPresetKey);
  const [name, setName] = useState<string>(initialName);
  const [weeklyInput, setWeeklyInput] = useState<string>(String(initialWeeklyCLP));
  const [startedAtInput, setStartedAtInput] = useState<string>(() => {
    const base = initialStartedAt ? new Date(initialStartedAt) : new Date();
    return formatDateTimeInputValue(Number.isNaN(base.getTime()) ? new Date() : base);
  });
  const [error, setError] = useState<string>('');

  const weeklyNumeric = useMemo(() => {
    const digits = weeklyInput.replace(/[^\d]/g, '');
    return digits ? Number(digits) : 0;
  }, [weeklyInput]);

  const yearlyProjection = projectSavings(weeklyNumeric, 1);
  const monthlyProjection = yearlyProjection / 12;

  const handleSelectPreset = (key: HabitPresetKey) => {
    setError('');
    setPresetKey(key);
    if (key === 'custom') {
      setName('');
      return;
    }
    const preset = HABIT_PRESETS.find((p) => p.key === key);
    if (preset) {
      setName(preset.label);
      setWeeklyInput(String(preset.suggestedWeeklyCLP));
    }
  };

  const handleQuickStart = (daysAgo: number) => {
    const d = new Date();
    if (daysAgo > 0) {
      d.setTime(d.getTime() - daysAgo * 24 * 60 * 60 * 1000);
    }
    setStartedAtInput(formatDateTimeInputValue(d));
  };

  const handleWeeklyChange = (val: string) => {
    const digits = val.replace(/[^\d]/g, '');
    setWeeklyInput(digits);
    if (error) setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Escribe el nombre del hábito que quieres dejar.');
      return;
    }
    if (weeklyNumeric < 500) {
      setError('Ingresa un gasto semanal válido (mínimo $500 CLP).');
      return;
    }
    const parsedDate = new Date(startedAtInput);
    if (Number.isNaN(parsedDate.getTime())) {
      setError('Selecciona una fecha y hora válidas.');
      return;
    }
    const safeDate = parsedDate.getTime() > Date.now() ? new Date() : parsedDate;
    onSubmit({
      name: trimmed,
      presetKey,
      weeklySpendCLP: weeklyNumeric,
      startedAt: safeDate.toISOString(),
    });
  };

  const activePreset = HABIT_PRESETS.find((p) => p.key === presetKey);

  const formBody = (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Step 1: Habit selection */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label
            htmlFor="habit-name"
            className="text-sm font-semibold"
            style={{ color: 'var(--rc-text)' }}
          >
            ¿Qué hábito quieres dejar?
          </label>
          <span className="text-xs" style={{ color: 'var(--rc-text-subtle)' }}>
            Paso 1 de 3
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {HABIT_PRESETS.map((preset) => {
            const active = presetKey === preset.key;
            return (
              <button
                key={preset.key}
                type="button"
                onClick={() => handleSelectPreset(preset.key)}
                className="flex min-h-[44px] items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 sm:text-[13px]"
                style={{
                  backgroundColor: active ? 'var(--rc-accent-soft)' : 'var(--rc-surface-elevated)',
                  borderColor: active ? 'var(--rc-accent)' : 'var(--rc-border)',
                  color: active ? 'var(--rc-accent-text)' : 'var(--rc-text)',
                  outlineColor: 'var(--rc-accent)',
                }}
              >
                <HabitIcon presetKey={preset.key} className="h-4 w-4 shrink-0" />
                <span className="truncate">{preset.shortLabel}</span>
              </button>
            );
          })}
        </div>

        <input
          id="habit-name"
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (error) setError('');
          }}
          placeholder="Ej: Sin bebidas energéticas, Sin videojuegos..."
          maxLength={48}
          className="h-12 w-full rounded-xl border px-4 text-sm font-medium outline-none transition-colors sm:text-base"
          style={{
            backgroundColor: 'var(--rc-surface-elevated)',
            borderColor: 'var(--rc-border)',
            color: 'var(--rc-text)',
          }}
        />
      </div>

      {/* Step 2: Weekly Spend */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="weekly-spend"
            className="text-sm font-semibold"
            style={{ color: 'var(--rc-text)' }}
          >
            ¿Cuánto gastabas a la semana? (CLP)
          </label>
          <span className="text-xs" style={{ color: 'var(--rc-text-subtle)' }}>
            Paso 2 de 3
          </span>
        </div>

        <div className="relative">
          <span
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base font-bold"
            style={{ color: 'var(--rc-text-subtle)' }}
          >
            $
          </span>
          <input
            id="weekly-spend"
            type="text"
            inputMode="numeric"
            value={
              weeklyNumeric > 0
                ? new Intl.NumberFormat('es-CL').format(weeklyNumeric)
                : ''
            }
            onChange={(e) => handleWeeklyChange(e.target.value)}
            placeholder="25.000"
            className="h-12 w-full rounded-xl border pl-9 pr-14 text-lg font-bold tabular-nums outline-none transition-colors"
            style={{
              backgroundColor: 'var(--rc-surface-elevated)',
              borderColor: 'var(--rc-border)',
              color: 'var(--rc-text)',
            }}
          />
          <span
            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold"
            style={{ color: 'var(--rc-text-subtle)' }}
          >
            CLP
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {WEEKLY_AMOUNT_PRESETS.map((amt) => {
            const active = weeklyNumeric === amt;
            return (
              <button
                key={amt}
                type="button"
                onClick={() => handleWeeklyChange(String(amt))}
                className="min-h-[38px] rounded-lg border px-3 text-xs font-semibold tabular-nums transition-colors whitespace-nowrap"
                style={{
                  backgroundColor: active ? 'var(--rc-accent-soft)' : 'var(--rc-surface-elevated)',
                  borderColor: active ? 'var(--rc-accent)' : 'var(--rc-border)',
                  color: active ? 'var(--rc-accent-text)' : 'var(--rc-text-muted)',
                }}
              >
                {formatCLP(amt)}
              </button>
            );
          })}
        </div>

        {activePreset && (
          <p className="text-xs" style={{ color: 'var(--rc-text-subtle)' }}>
            Referencia: {activePreset.hint}
          </p>
        )}
      </div>

      {/* Step 3: Exact Start Date & Time */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="started-at"
            className="text-sm font-semibold"
            style={{ color: 'var(--rc-text)' }}
          >
            ¿Desde cuándo lo dejaste?
          </label>
          <span className="text-xs" style={{ color: 'var(--rc-text-subtle)' }}>
            Paso 3 de 3
          </span>
        </div>

        <div className="relative">
          <Calendar
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2"
            style={{ color: 'var(--rc-text-subtle)' }}
          />
          <input
            id="started-at"
            type="datetime-local"
            value={startedAtInput}
            max={formatDateTimeInputValue(new Date())}
            onChange={(e) => setStartedAtInput(e.target.value)}
            className="h-12 w-full rounded-xl border pl-11 pr-4 text-sm font-medium tabular-nums outline-none transition-colors"
            style={{
              backgroundColor: 'var(--rc-surface-elevated)',
              borderColor: 'var(--rc-border)',
              color: 'var(--rc-text)',
            }}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {QUICK_START_OFFSETS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleQuickStart(item.daysAgo)}
              className="min-h-[36px] rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap hover:opacity-90"
              style={{
                backgroundColor: 'var(--rc-surface-elevated)',
                borderColor: 'var(--rc-border)',
                color: 'var(--rc-text-muted)',
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Live Preview Strip */}
      {weeklyNumeric > 0 && (
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm"
          style={{
            backgroundColor: 'var(--rc-accent-soft)',
            color: 'var(--rc-text)',
          }}
        >
          <div>
            <span className="text-xs" style={{ color: 'var(--rc-text-muted)' }}>
              Ahorro estimado al mes
            </span>
            <p
              className="text-base font-bold tabular-nums"
              style={{ color: 'var(--rc-accent-text)' }}
            >
              {formatCLP(monthlyProjection)}
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs" style={{ color: 'var(--rc-text-muted)' }}>
              En 1 año completo
            </span>
            <p
              className="text-base font-bold tabular-nums"
              style={{ color: 'var(--rc-accent-text)' }}
            >
              {formatCLP(yearlyProjection)} CLP
            </p>
          </div>
        </div>
      )}

      {error && (
        <p className="text-sm font-medium text-rose-500" role="alert">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        {onCancel && mode !== 'onboarding' && (
          <button
            type="button"
            onClick={onCancel}
            className="h-12 rounded-xl border px-5 text-sm font-semibold transition-colors sm:w-auto"
            style={{
              backgroundColor: 'var(--rc-surface-elevated)',
              borderColor: 'var(--rc-border)',
              color: 'var(--rc-text)',
            }}
          >
            Cancelar
          </button>
        )}
        <button
          type="submit"
          className="flex h-13 flex-1 items-center justify-center gap-2 rounded-xl px-6 text-sm font-bold transition-transform active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 sm:text-base"
          style={{
            backgroundColor: 'var(--rc-accent)',
            color: 'var(--rc-accent-fg)',
            outlineColor: 'var(--rc-accent)',
          }}
        >
          <span>
            {mode === 'edit'
              ? 'Guardar cambios'
              : 'Empezar mi Racha y Ver mi Ahorro'}
          </span>
          <ArrowRight className="h-4 w-4 shrink-0" />
        </button>
      </div>
    </form>
  );

  if (mode === 'onboarding') {
    return (
      <section className="mx-auto grid max-w-5xl items-center gap-8 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-5 lg:col-span-5">
          <div
            className="inline-flex items-center gap-2 text-xs font-semibold"
            style={{ color: 'var(--rc-streak-text)' }}
          >
            <Flame className="h-4 w-4" />
            <span>Configuración en 10 segundos</span>
          </div>

          <h1
            className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl"
            style={{ color: 'var(--rc-text)', textWrap: 'balance', lineHeight: 1.08 }}
          >
            Convierte cada día sin un mal hábito en plata real.
          </h1>

          <p className="text-sm leading-relaxed sm:text-base" style={{ color: 'var(--rc-text-muted)' }}>
            Elige lo que quieres dejar y mira subir en vivo cada peso chileno que ya no se te fue. Todo se guarda en tu navegador, gratis y sin registros.
          </p>

          <div
            className="flex items-center gap-6 border-t pt-5 text-xs sm:text-sm"
            style={{ borderColor: 'var(--rc-border)', color: 'var(--rc-text-muted)' }}
          >
            <div>
              <p className="font-bold tabular-nums" style={{ color: 'var(--rc-text)' }}>
                100% Local
              </p>
              <p>Sin cuentas ni correos</p>
            </div>
            <div>
              <p className="font-bold tabular-nums" style={{ color: 'var(--rc-text)' }}>
                Tiempo real
              </p>
              <p>Sube segundo a segundo</p>
            </div>
          </div>
        </div>

        <div className="rc-card rc-hero-glow rounded-3xl p-5 sm:p-8 lg:col-span-7">
          {formBody}
        </div>
      </section>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'edit' ? 'Editar contador' : 'Nuevo contador'}
      onClick={(e) => {
        if (e.target === e.currentTarget && onCancel) onCancel();
      }}
    >
      <div
        className="rc-card max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl p-5 sm:rounded-3xl sm:p-7"
        style={{ backgroundColor: 'var(--rc-bg)' }}
      >
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="text-lg font-bold tracking-tight" style={{ color: 'var(--rc-text)' }}>
            {mode === 'edit' ? 'Editar hábito' : 'Crear nuevo contador'}
          </h2>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              aria-label="Cerrar"
              className="flex h-9 w-9 items-center justify-center rounded-lg border transition-colors"
              style={{
                backgroundColor: 'var(--rc-surface)',
                borderColor: 'var(--rc-border)',
                color: 'var(--rc-text-muted)',
              }}
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        {formBody}
      </div>
    </div>
  );
}
