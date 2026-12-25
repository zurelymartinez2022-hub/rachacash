import type { ThemeStyle } from '../types';
import { formatCLP, pad2, projectSavings, splitDuration } from './format';

interface StoryCardPayload {
  habitName: string;
  elapsedMs: number;
  savedCLP: number;
  weeklySpendCLP: number;
  unlockedGoalTitle?: string;
  cardStyle: ThemeStyle;
  isPro: boolean;
}

interface Palette {
  bgTop: string;
  bgBottom: string;
  glow1: string;
  glow2: string;
  card: string;
  border: string;
  text: string;
  muted: string;
  accent: string;
  streak: string;
}

const PALETTES: Record<ThemeStyle, Palette> = {
  standard: {
    bgTop: '#0b1411',
    bgBottom: '#09090b',
    glow1: 'rgba(16, 185, 129, 0.28)',
    glow2: 'rgba(245, 158, 11, 0.16)',
    card: 'rgba(24, 24, 27, 0.85)',
    border: 'rgba(255, 255, 255, 0.10)',
    text: '#fafafa',
    muted: '#a1a1aa',
    accent: '#34d399',
    streak: '#fbbf24',
  },
  gold: {
    bgTop: '#19140a',
    bgBottom: '#090806',
    glow1: 'rgba(234, 179, 8, 0.28)',
    glow2: 'rgba(217, 119, 6, 0.16)',
    card: 'rgba(26, 22, 14, 0.88)',
    border: 'rgba(234, 179, 8, 0.24)',
    text: '#fcf8ee',
    muted: '#b6aa92',
    accent: '#facc15',
    streak: '#f59e0b',
  },
  cyber: {
    bgTop: '#0f1024',
    bgBottom: '#07060d',
    glow1: 'rgba(34, 211, 238, 0.26)',
    glow2: 'rgba(232, 121, 249, 0.22)',
    card: 'rgba(18, 16, 31, 0.88)',
    border: 'rgba(34, 211, 238, 0.24)',
    text: '#f4f3ff',
    muted: '#a6a0c8',
    accent: '#67e8f9',
    streak: '#f0abfc',
  },
};

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 2);
}

export async function generateStoryCardBlob(payload: StoryCardPayload): Promise<Blob> {
  const width = 1080;
  const height = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas no disponible');

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const p = PALETTES[payload.cardStyle];
  const duration = splitDuration(payload.elapsedMs);
  const yearlyCLP = projectSavings(payload.weeklySpendCLP, 1);

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, p.bgTop);
  bg.addColorStop(1, p.bgBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Ambient glows
  const g1 = ctx.createRadialGradient(220, 340, 40, 220, 340, 680);
  g1.addColorStop(0, p.glow1);
  g1.addColorStop(1, 'transparent');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, width, height);

  const g2 = ctx.createRadialGradient(860, 1480, 40, 860, 1480, 660);
  g2.addColorStop(0, p.glow2);
  g2.addColorStop(1, 'transparent');
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, width, height);

  // Subtle top brand wordmark
  ctx.fillStyle = p.muted;
  ctx.font = '600 34px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MI RACHA ACTUAL', width / 2, 230);

  // Habit Name (wrapped cleanly)
  ctx.fillStyle = p.text;
  ctx.font = '800 72px Inter, sans-serif';
  const nameLines = wrapText(ctx, payload.habitName, 880);
  let y = 335;
  for (const line of nameLines) {
    ctx.fillText(line, width / 2, y);
    y += 88;
  }

  // Main streak card
  const cardX = 88;
  const cardY = 540;
  const cardW = width - cardX * 2;
  const cardH = 880;
  roundRect(ctx, cardX, cardY, cardW, cardH, 56);
  ctx.fillStyle = p.card;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = p.border;
  ctx.stroke();

  // Giant streak days
  ctx.fillStyle = p.streak;
  ctx.font = '900 184px Inter, sans-serif';
  ctx.fillText(String(duration.days), width / 2, 770);

  ctx.fillStyle = p.text;
  ctx.font = '700 44px Inter, sans-serif';
  ctx.fillText(duration.days === 1 ? 'DÍA LIMPIO' : 'DÍAS LIMPIOS', width / 2, 838);

  // Live HMS clock
  ctx.fillStyle = p.muted;
  ctx.font = '600 40px Inter, sans-serif';
  ctx.fillText(
    `${pad2(duration.hours)}h : ${pad2(duration.minutes)}m : ${pad2(duration.seconds)}s`,
    width / 2,
    912
  );

  // Hairline divider
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cardX + 90, 990);
  ctx.lineTo(cardX + cardW - 90, 990);
  ctx.stroke();

  // Money saved block
  ctx.fillStyle = p.muted;
  ctx.font = '600 32px Inter, sans-serif';
  ctx.fillText('DINERO AHORRADO', width / 2, 1085);

  ctx.fillStyle = p.accent;
  ctx.font = '900 108px Inter, sans-serif';
  ctx.fillText(formatCLP(payload.savedCLP), width / 2, 1210);

  ctx.fillStyle = p.muted;
  ctx.font = '600 34px Inter, sans-serif';
  ctx.fillText('Pesos Chilenos (CLP)', width / 2, 1272);

  // Yearly projection inside card bottom
  ctx.fillStyle = p.text;
  ctx.font = '600 30px Inter, sans-serif';
  ctx.fillText(
    `Proyección en 1 año: ${formatCLP(yearlyCLP)} CLP`,
    width / 2,
    1356
  );

  // Unlocked goal highlight
  if (payload.unlockedGoalTitle) {
    ctx.fillStyle = p.muted;
    ctx.font = '500 30px Inter, sans-serif';
    ctx.fillText('Con esto ya me alcanza para:', width / 2, 1540);
    ctx.fillStyle = p.text;
    ctx.font = '700 42px Inter, sans-serif';
    ctx.fillText(payload.unlockedGoalTitle, width / 2, 1600);
  }

  // Footer logo
  ctx.fillStyle = p.accent;
  ctx.font = '800 42px Inter, sans-serif';
  ctx.fillText('RachaCash', width / 2, 1785);
  if (!payload.isPro) {
    ctx.fillStyle = p.muted;
    ctx.font = '500 26px Inter, sans-serif';
    ctx.fillText('Convierte tu disciplina en ahorro real', width / 2, 1832);
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('No se pudo generar la imagen'));
    }, 'image/png');
  });
}
