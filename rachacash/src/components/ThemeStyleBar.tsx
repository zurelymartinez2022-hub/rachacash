import { Check, Lock, Palette } from 'lucide-react';
import { THEME_STYLE_OPTIONS } from '../data/catalog';
import type { ThemeStyle } from '../types';

interface ThemeStyleBarProps {
  currentStyle: ThemeStyle;
  isPro: boolean;
  onSelectStyle: (style: ThemeStyle) => void;
}

export function ThemeStyleBar({
  currentStyle,
  isPro,
  onSelectStyle,
}: ThemeStyleBarProps) {
  return (
    <section className="rc-card rounded-3xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Palette className="h-4 w-4" style={{ color: 'var(--rc-accent)' }} />
          <h2 className="text-base font-bold tracking-tight" style={{ color: 'var(--rc-text)' }}>
            Apariencia y Temas
          </h2>
        </div>
        <span className="text-xs" style={{ color: 'var(--rc-text-subtle)' }}>
          {isPro ? 'Todos los temas desbloqueados' : 'Elige tu estilo visual'}
        </span>
      </div>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
        {THEME_STYLE_OPTIONS.map((opt) => {
          const active = currentStyle === opt.id;
          const locked = opt.isPro && !isPro;

          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelectStyle(opt.id)}
              className="flex min-h-[54px] items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{
                backgroundColor: active ? 'var(--rc-accent-soft)' : 'var(--rc-surface-elevated)',
                borderColor: active ? 'var(--rc-accent)' : 'var(--rc-border)',
                color: 'var(--rc-text)',
                outlineColor: 'var(--rc-accent)',
              }}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className="h-7 w-7 shrink-0 rounded-full border border-white/15"
                  style={{
                    background: `linear-gradient(135deg, ${opt.swatchPrimary} 0%, ${opt.swatchSecondary} 55%, ${opt.swatchBg} 100%)`,
                  }}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{opt.name}</p>
                  <p className="truncate text-[11px]" style={{ color: 'var(--rc-text-subtle)' }}>
                    {opt.description}
                  </p>
                </div>
              </div>

              {locked ? (
                <span
                  className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold"
                  style={{ color: 'var(--rc-streak-text)' }}
                >
                  <Lock className="h-3.5 w-3.5" />
                  Pro
                </span>
              ) : active ? (
                <Check
                  className="h-4 w-4 shrink-0"
                  style={{ color: 'var(--rc-accent-text)' }}
                />
              ) : null}
            </button>
          );
        })}
      </div>
    </section>
  );
}
