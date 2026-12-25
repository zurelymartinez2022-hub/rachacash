import { useState } from 'react';
import { Check, Copy, Crown, Download, Flame, Lock, X } from 'lucide-react';
import { CHILEAN_GOALS, THEME_STYLE_OPTIONS } from '../data/catalog';
import type { HabitCounter, ThemeStyle } from '../types';
import { formatCLP, pad2, projectSavings, splitDuration } from '../utils/format';
import { generateStoryCardBlob } from '../utils/storyCardCanvas';

interface ShareCardModalProps {
  counter: HabitCounter;
  elapsedMs: number;
  savedCLP: number;
  initialStyle: ThemeStyle;
  isPro: boolean;
  onClose: () => void;
  onOpenPro: () => void;
}

const PREVIEW_PALETTE: Record<
  ThemeStyle,
  { bg: string; card: string; border: string; accent: string; streak: string; text: string; muted: string }
> = {
  standard: {
    bg: 'linear-gradient(180deg, #0b1914 0%, #09090b 100%)',
    card: 'rgba(24, 24, 27, 0.85)',
    border: 'rgba(255, 255, 255, 0.12)',
    accent: '#34d399',
    streak: '#fbbf24',
    text: '#fafafa',
    muted: '#a1a1aa',
  },
  gold: {
    bg: 'linear-gradient(180deg, #21190b 0%, #090806 100%)',
    card: 'rgba(26, 22, 14, 0.88)',
    border: 'rgba(234, 179, 8, 0.30)',
    accent: '#facc15',
    streak: '#f59e0b',
    text: '#fcf8ee',
    muted: '#c2b69c',
  },
  cyber: {
    bg: 'linear-gradient(180deg, #13112d 0%, #07060d 100%)',
    card: 'rgba(18, 16, 31, 0.88)',
    border: 'rgba(34, 211, 238, 0.28)',
    accent: '#67e8f9',
    streak: '#f0abfc',
    text: '#f4f3ff',
    muted: '#a6a0c8',
  },
};

export function ShareCardModal({
  counter,
  elapsedMs,
  savedCLP,
  initialStyle,
  isPro,
  onClose,
  onOpenPro,
}: ShareCardModalProps) {
  const [cardStyle, setCardStyle] = useState<ThemeStyle>(initialStyle);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const duration = splitDuration(elapsedMs);
  const yearlyCLP = projectSavings(counter.weeklySpendCLP, 1);
  const unlockedGoal = [...CHILEAN_GOALS]
    .reverse()
    .find((g) => savedCLP >= g.amountCLP);
  const pal = PREVIEW_PALETTE[cardStyle];

  const shareText = `Llevo ${duration.days} ${
    duration.days === 1 ? 'día' : 'días'
  } en mi reto "${counter.name}" y ya llevo ahorrados ${formatCLP(
    savedCLP
  )} CLP (${formatCLP(yearlyCLP)} CLP proyectados en 1 año). Seguimiento en vivo con RachaCash.`;

  const handleDownload = async () => {
    try {
      setDownloading(true);
      setStatusMsg('');
      const blob = await generateStoryCardBlob({
        habitName: counter.name,
        elapsedMs,
        savedCLP,
        weeklySpendCLP: counter.weeklySpendCLP,
        unlockedGoalTitle: unlockedGoal?.title,
        cardStyle,
        isPro,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const slug = counter.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 24);
      a.href = url;
      a.download = `rachacash-${slug || 'racha'}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setStatusMsg('Imagen PNG lista para subir a tus Stories o TikTok.');
    } catch {
      setStatusMsg('No se pudo generar la imagen. Intenta nuevamente.');
    } finally {
      setDownloading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setStatusMsg('No se pudo copiar automáticamente.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Compartir tarjeta de racha"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="rc-card flex max-h-[94vh] w-full max-w-2xl flex-col overflow-y-auto rounded-t-3xl p-5 sm:rounded-3xl sm:p-6"
        style={{ backgroundColor: 'var(--rc-bg)' }}
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold tracking-tight" style={{ color: 'var(--rc-text)' }}>
              Tarjeta de Racha
            </h2>
            <p className="text-xs" style={{ color: 'var(--rc-text-muted)' }}>
              Formato vertical 9:16 listo para Instagram Stories o TikTok.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="flex h-9 w-9 items-center justify-center rounded-lg border"
            style={{
              backgroundColor: 'var(--rc-surface)',
              borderColor: 'var(--rc-border)',
              color: 'var(--rc-text-muted)',
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 grid items-center gap-6 sm:grid-cols-2">
          {/* 9:16 Aesthetic Story Preview */}
          <div className="mx-auto w-full max-w-[260px]">
            <div
              className="relative flex aspect-[9/16] w-full flex-col justify-between overflow-hidden rounded-[28px] p-5 text-center shadow-2xl"
              style={{
                background: pal.bg,
                border: `1px solid ${pal.border}`,
                color: pal.text,
              }}
            >
              <div className="pt-2">
                <p className="text-[10px] font-semibold tracking-wider uppercase" style={{ color: pal.muted }}>
                  Mi racha actual
                </p>
                <p className="mt-1.5 text-lg font-extrabold leading-tight" style={{ textWrap: 'balance' }}>
                  {counter.name}
                </p>
              </div>

              <div
                className="my-auto rounded-2xl px-3.5 py-5"
                style={{ backgroundColor: pal.card, border: `1px solid ${pal.border}` }}
              >
                <div className="flex items-center justify-center gap-1" style={{ color: pal.streak }}>
                  <Flame className="h-6 w-6" />
                  <span className="text-5xl font-black tabular-nums leading-none">
                    {duration.days}
                  </span>
                </div>
                <p className="mt-1 text-xs font-bold tracking-wide">
                  {duration.days === 1 ? 'DÍA LIMPIO' : 'DÍAS LIMPIOS'}
                </p>
                <p className="mt-1 text-[11px] font-medium tabular-nums" style={{ color: pal.muted }}>
                  {pad2(duration.hours)}h : {pad2(duration.minutes)}m : {pad2(duration.seconds)}s
                </p>

                <div className="my-3.5 h-px w-full" style={{ backgroundColor: pal.border }} />

                <p className="text-[9px] font-semibold tracking-wider uppercase" style={{ color: pal.muted }}>
                  Dinero ahorrado
                </p>
                <p className="mt-1 text-2xl font-black tabular-nums" style={{ color: pal.accent }}>
                  {formatCLP(savedCLP)}
                </p>
                <p className="text-[10px] font-medium" style={{ color: pal.muted }}>
                  Pesos Chilenos (CLP)
                </p>
                <p className="mt-2.5 text-[10px] font-medium tabular-nums">
                  1 año: {formatCLP(yearlyCLP)} CLP
                </p>
              </div>

              <div className="space-y-1 pb-1">
                {unlockedGoal && (
                  <p className="text-[10px]" style={{ color: pal.muted }}>
                    Meta lograda: <strong style={{ color: pal.text }}>{unlockedGoal.title}</strong>
                  </p>
                )}
                <p className="text-xs font-extrabold tracking-tight" style={{ color: pal.accent }}>
                  RachaCash
                </p>
              </div>
            </div>
          </div>

          {/* Style selector & actions */}
          <div className="flex flex-col gap-5">
            <div>
              <p className="text-xs font-semibold" style={{ color: 'var(--rc-text-muted)' }}>
                Estilo visual de la tarjeta
              </p>
              <div className="mt-2.5 grid gap-2">
                {THEME_STYLE_OPTIONS.map((opt) => {
                  const locked = opt.isPro && !isPro;
                  const active = cardStyle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        if (locked) onOpenPro();
                        else setCardStyle(opt.id);
                      }}
                      className="flex min-h-[46px] items-center justify-between gap-3 rounded-xl border px-3.5 py-2 text-left transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--rc-accent-soft)' : 'var(--rc-surface)',
                        borderColor: active ? 'var(--rc-accent)' : 'var(--rc-border)',
                        color: 'var(--rc-text)',
                      }}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-4 w-4 rounded-full border border-white/20 shrink-0"
                          style={{
                            background: `linear-gradient(135deg, ${opt.swatchPrimary}, ${opt.swatchSecondary})`,
                          }}
                        />
                        <div>
                          <p className="text-xs font-semibold">{opt.name}</p>
                          <p className="text-[11px]" style={{ color: 'var(--rc-text-subtle)' }}>
                            {opt.description}
                          </p>
                        </div>
                      </div>
                      {locked && (
                        <span
                          className="inline-flex items-center gap-1 text-[11px] font-semibold"
                          style={{ color: 'var(--rc-streak-text)' }}
                        >
                          <Lock className="h-3 w-3" />
                          Pro
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleDownload}
                disabled={downloading}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold transition-transform active:scale-[0.98] disabled:opacity-60"
                style={{
                  backgroundColor: 'var(--rc-accent)',
                  color: 'var(--rc-accent-fg)',
                }}
              >
                <Download className="h-4 w-4" />
                <span>{downloading ? 'Generando PNG...' : 'Descargar imagen PNG (1080×1920)'}</span>
              </button>

              <button
                type="button"
                onClick={handleCopy}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border px-5 text-sm font-semibold transition-colors"
                style={{
                  backgroundColor: 'var(--rc-surface)',
                  borderColor: 'var(--rc-border)',
                  color: 'var(--rc-text)',
                }}
              >
                {copied ? <Check className="h-4 w-4" style={{ color: 'var(--rc-accent)' }} /> : <Copy className="h-4 w-4" />}
                <span>{copied ? 'Texto copiado' : 'Copiar texto para compartir'}</span>
              </button>
            </div>

            {statusMsg && (
              <p className="text-xs font-medium" style={{ color: 'var(--rc-accent-text)' }}>
                {statusMsg}
              </p>
            )}

            {!isPro && (
              <button
                type="button"
                onClick={onOpenPro}
                className="flex items-center gap-1.5 text-left text-xs font-medium transition-opacity hover:opacity-80"
                style={{ color: 'var(--rc-streak-text)' }}
              >
                <Crown className="h-3.5 w-3.5 shrink-0" />
                <span>Quitar pie promocional y desbloquear estilos con Pro</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
