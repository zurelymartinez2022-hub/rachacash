import { useState } from 'react';
import { Check, Crown, ExternalLink, KeyRound, X } from 'lucide-react';

const CREEM_CHECKOUT_URL = 'https://www.creem.io/payment/prod_6gh4IzoNdXFoDKIFrVbFrp';
const UNLOCK_CODE = 'PRO2026';

interface ProModalProps {
  isPro: boolean;
  reason?: string;
  onUnlockPro: (source: 'code' | 'test') => void;
  onDeactivateTestPro: () => void;
  onClose: () => void;
}

const BENEFITS = [
  'Contadores ilimitados (deja delivery, cigarros, café y más a la vez)',
  'Temas Premium: Modo Lujo Dorado y Modo Cyberpunk',
  'Proyección financiera a 5 años con comparativa de inversión (6% anual)',
  'Tarjetas de Racha PNG exclusivas y sin pie promocional',
];

export function ProModal({
  isPro,
  reason,
  onUnlockPro,
  onDeactivateTestPro,
  onClose,
}: ProModalProps) {
  const [showCodeForm, setShowCodeForm] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [codeError, setCodeError] = useState('');

  const handleCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (codeInput.trim().toUpperCase() === UNLOCK_CODE) {
      setCodeError('');
      onUnlockPro('code');
      return;
    }
    setCodeError('Código inválido. Revisa que esté bien escrito.');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Plan Pro RachaCash"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="rc-card rc-hero-glow relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl p-6 sm:rounded-3xl sm:p-7"
        style={{ backgroundColor: 'var(--rc-bg)' }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
              style={{
                backgroundColor: 'var(--rc-streak-soft)',
                color: 'var(--rc-streak-text)',
              }}
            >
              <Crown className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-xl font-extrabold tracking-tight" style={{ color: 'var(--rc-text)' }}>
                {isPro ? 'Tu Plan Pro está activo' : 'RachaCash Pro'}
              </h2>
              <p className="text-xs font-medium" style={{ color: 'var(--rc-text-muted)' }}>
                {isPro
                  ? 'Tienes todas las funciones y temas desbloqueados.'
                  : 'Se paga solo en menos de 1 día sin malos hábitos.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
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

        {reason && !isPro && (
          <div
            className="mt-4 rounded-xl px-4 py-2.5 text-xs font-medium"
            style={{
              backgroundColor: 'var(--rc-streak-soft)',
              color: 'var(--rc-streak-text)',
            }}
          >
            {reason}
          </div>
        )}

        {/* Pricing box */}
        <div
          className="mt-5 flex flex-wrap items-baseline justify-between gap-2 rounded-2xl px-5 py-4"
          style={{
            backgroundColor: 'var(--rc-surface)',
            border: '1px solid var(--rc-border)',
          }}
        >
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-black tabular-nums" style={{ color: 'var(--rc-text)' }}>
              $3
            </span>
            <span className="text-sm font-semibold" style={{ color: 'var(--rc-text-muted)' }}>
              USD / mes
            </span>
          </div>
          <span className="text-xs font-medium" style={{ color: 'var(--rc-text-subtle)' }}>
            Pago seguro vía Creem.io · Cancela cuando quieras
          </span>
        </div>

        {/* Comparison list */}
        <ul className="mt-5 space-y-3">
          {BENEFITS.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-sm" style={{ color: 'var(--rc-text)' }}>
              <span
                className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                style={{
                  backgroundColor: 'var(--rc-accent-soft)',
                  color: 'var(--rc-accent-text)',
                }}
              >
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>

        {!isPro ? (
          <div className="mt-6 space-y-3">
            <a
              href={CREEM_CHECKOUT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold transition-transform active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--rc-accent)',
                color: 'var(--rc-accent-fg)',
              }}
            >
              <span>Suscribirme ahora</span>
              <ExternalLink className="h-4 w-4" />
            </a>

            {/* Discrete access code section */}
            <div className="pt-1">
              {!showCodeForm ? (
                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCodeForm(true);
                      setCodeError('');
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-medium underline underline-offset-4 opacity-75 transition-opacity hover:opacity-100"
                    style={{ color: 'var(--rc-text-muted)' }}
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    <span>¿Ya pagaste? Ingresa tu código</span>
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleCodeSubmit}
                  className="space-y-2 rounded-2xl border p-3.5"
                  style={{
                    backgroundColor: 'var(--rc-surface)',
                    borderColor: 'var(--rc-border)',
                  }}
                >
                  <label
                    htmlFor="pro-unlock-code"
                    className="block text-xs font-semibold"
                    style={{ color: 'var(--rc-text)' }}
                  >
                    Ingresa tu código de activación
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="pro-unlock-code"
                      type="text"
                      value={codeInput}
                      onChange={(e) => {
                        setCodeInput(e.target.value);
                        if (codeError) setCodeError('');
                      }}
                      placeholder="Ej: PRO2026"
                      autoFocus
                      className="h-10 flex-1 rounded-xl border px-3 text-sm font-semibold uppercase tracking-wide outline-none"
                      style={{
                        backgroundColor: 'var(--rc-bg)',
                        borderColor: 'var(--rc-border)',
                        color: 'var(--rc-text)',
                      }}
                    />
                    <button
                      type="submit"
                      className="h-10 shrink-0 rounded-xl px-4 text-xs font-bold transition-transform active:scale-[0.98]"
                      style={{
                        backgroundColor: 'var(--rc-accent)',
                        color: 'var(--rc-accent-fg)',
                      }}
                    >
                      Activar
                    </button>
                  </div>
                  {codeError && (
                    <p className="text-xs font-medium text-rose-500" role="alert">
                      {codeError}
                    </p>
                  )}
                </form>
              )}
            </div>

            <div className="text-center">
              <button
                type="button"
                onClick={() => onUnlockPro('test')}
                className="text-xs underline underline-offset-4 opacity-50 transition-opacity hover:opacity-100"
                style={{ color: 'var(--rc-text-subtle)' }}
              >
                Simular pago aprobado (Modo Prueba)
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            <button
              type="button"
              onClick={onClose}
              className="flex h-12 w-full items-center justify-center rounded-xl px-5 text-sm font-bold"
              style={{
                backgroundColor: 'var(--rc-accent)',
                color: 'var(--rc-accent-fg)',
              }}
            >
              Volver a mi panel Pro
            </button>
            <div className="text-center">
              <button
                type="button"
                onClick={onDeactivateTestPro}
                className="text-xs underline underline-offset-4 opacity-60 transition-opacity hover:opacity-100"
                style={{ color: 'var(--rc-text-subtle)' }}
              >
                Volver al Plan Gratis (Modo Prueba)
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
