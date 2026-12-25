import { Crown, Flame, Moon, Plus, Sun } from 'lucide-react';
import type { ThemeMode } from '../types';

interface HeaderProps {
  themeMode: ThemeMode;
  isPro: boolean;
  hasCounters: boolean;
  onToggleTheme: () => void;
  onNewCounter: () => void;
  onOpenPro: () => void;
}

export function Header({
  themeMode,
  isPro,
  hasCounters,
  onToggleTheme,
  onNewCounter,
  onOpenPro,
}: HeaderProps) {
  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-md transition-colors"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--rc-bg) 86%, transparent)',
        borderColor: 'var(--rc-border)',
      }}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:gap-6 sm:px-6">
        <div className="flex items-center gap-2 shrink-0 whitespace-nowrap">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-lg"
            style={{
              backgroundColor: 'var(--rc-accent-soft)',
              color: 'var(--rc-accent-text)',
            }}
            aria-hidden="true"
          >
            <Flame className="h-4 w-4" strokeWidth={2.4} />
          </span>
          <span
            className="text-base font-bold tracking-tight sm:text-lg whitespace-nowrap shrink-0"
            style={{ color: 'var(--rc-text)' }}
          >
            RachaCash
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={themeMode === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            title={themeMode === 'dark' ? 'Modo claro' : 'Modo oscuro'}
            className="flex h-10 w-10 items-center justify-center rounded-lg border transition-colors hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 shrink-0"
            style={{
              backgroundColor: 'var(--rc-surface)',
              borderColor: 'var(--rc-border)',
              color: 'var(--rc-text-muted)',
              outlineColor: 'var(--rc-accent)',
            }}
          >
            {themeMode === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          {hasCounters && (
            <button
              type="button"
              onClick={onNewCounter}
              className="flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 whitespace-nowrap shrink-0 sm:px-3.5 sm:text-sm"
              style={{
                backgroundColor: 'var(--rc-surface)',
                borderColor: 'var(--rc-border)',
                color: 'var(--rc-text)',
                outlineColor: 'var(--rc-accent)',
              }}
            >
              <Plus className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Nuevo Contador</span>
              <span className="sm:hidden">Nuevo</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenPro}
            className="flex h-10 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-transform active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 whitespace-nowrap shrink-0 sm:px-4 sm:text-sm"
            style={
              isPro
                ? {
                    backgroundColor: 'var(--rc-streak-soft)',
                    color: 'var(--rc-streak-text)',
                    border: '1px solid var(--rc-border)',
                    outlineColor: 'var(--rc-streak)',
                  }
                : {
                    backgroundColor: 'var(--rc-accent)',
                    color: 'var(--rc-accent-fg)',
                    outlineColor: 'var(--rc-accent)',
                  }
            }
          >
            <Crown className="h-3.5 w-3.5 shrink-0" />
            {isPro ? (
              <span>Plan Pro</span>
            ) : (
              <>
                <span className="hidden md:inline">Pasar a Pro ($3 USD/mes)</span>
                <span className="md:hidden">Pro $3 USD</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
