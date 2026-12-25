import type { User } from 'firebase/auth';
import { Cloud, CloudOff, LogIn, LogOut, RefreshCw } from 'lucide-react';

interface CloudSyncCardProps {
  authReady: boolean;
  user: User | null;
  syncing: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onSyncNow: () => void;
}

export function CloudSyncCard({
  authReady,
  user,
  syncing,
  onSignIn,
  onSignOut,
  onSyncNow,
}: CloudSyncCardProps) {
  return (
    <section className="rc-card rounded-3xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
            style={
              user
                ? {
                    backgroundColor: 'var(--rc-accent-soft)',
                    color: 'var(--rc-accent-text)',
                  }
                : {
                    backgroundColor: 'var(--rc-surface-elevated)',
                    color: 'var(--rc-text-muted)',
                  }
            }
            aria-hidden="true"
          >
            {user ? <Cloud className="h-4.5 w-4.5" /> : <CloudOff className="h-4.5 w-4.5" />}
          </span>

          <div className="min-w-0">
            <h2 className="text-sm font-bold sm:text-base" style={{ color: 'var(--rc-text)' }}>
              {user ? 'Respaldo en la nube activo' : 'Guarda tus rachas en la nube'}
            </h2>
            <p className="mt-0.5 truncate text-xs" style={{ color: 'var(--rc-text-muted)' }}>
              {!authReady
                ? 'Conectando con Firebase...'
                : user
                  ? `${user.displayName || 'Cuenta Google'} · ${user.email || ''}`
                  : 'Inicia sesión con Google para sincronizar tus contadores y Plan Pro entre dispositivos.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {user ? (
            <>
              <button
                type="button"
                onClick={onSyncNow}
                disabled={syncing}
                className="flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors hover:opacity-85 disabled:opacity-60 whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--rc-surface-elevated)',
                  borderColor: 'var(--rc-border)',
                  color: 'var(--rc-text)',
                }}
              >
                <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
                <span>{syncing ? 'Sincronizando...' : 'Sincronizar'}</span>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors hover:text-rose-500 whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--rc-surface-elevated)',
                  borderColor: 'var(--rc-border)',
                  color: 'var(--rc-text-muted)',
                }}
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Salir</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              disabled={!authReady || syncing}
              className="flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-bold transition-transform active:scale-[0.98] disabled:opacity-60 whitespace-nowrap"
              style={{
                backgroundColor: 'var(--rc-accent)',
                color: 'var(--rc-accent-fg)',
              }}
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>{syncing ? 'Abriendo Google...' : 'Entrar con Google'}</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
