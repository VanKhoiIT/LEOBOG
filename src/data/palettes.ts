import { RGB } from '../types';

export interface ColorPalette {
  id: string;
  name: string;
  colors: string[]; // 2..5 hex stops
}

export const SPECIAL_PALETTES: ColorPalette[] = [
  {
    id: 'cyberpunk',
    name: 'Cyberpunk',
    colors: ['#ff007f', '#9d00ff', '#00f0ff'],
  },
  {
    id: 'sakura',
    name: 'Sakura',
    colors: ['#ff4d8d', '#ff9ebb', '#ffe3ec', '#c084fc'],
  },
  {
    id: 'aurora',
    name: 'Cực Quang',
    colors: ['#00ff9d', '#00c3ff', '#7b2cbf', '#ff007f'],
  },
  {
    id: 'sunset',
    name: 'Hoàng Hôn',
    colors: ['#ff2a54', '#ff7b00', '#ffd000', '#8338ec'],
  },
  {
    id: 'ocean',
    name: 'Biển Sâu',
    colors: ['#03045e', '#0077b6', '#00b4d8', '#90e0ef'],
  },
  {
    id: 'lava',
    name: 'Nham Thạch',
    colors: ['#590d22', '#c9184a', '#ff4d00', '#ffbe0b'],
  },
  {
    id: 'toxic',
    name: 'Toxic Neon',
    colors: ['#39ff14', '#00f5d4', '#7209b7'],
  },
  {
    id: 'ice',
    name: 'Băng Giá',
    colors: ['#e0fbfc', '#72efdd', '#48bfe3', '#5390d9'],
  },
  {
    id: 'galaxy',
    name: 'Ngân Hà',
    colors: ['#3a0ca3', '#7209b7', '#f72585', '#4cc9f0'],
  },
  {
    id: 'rainbow',
    name: 'Cầu Vồng',
    colors: ['#ff0040', '#ff9900', '#ffee00', '#00ff66', '#00ccff', '#9900ff'],
  },
];

function parseHex(hex: string): RGB {
  const c = hex.replace('#', '');
  return {
    r: parseInt(c.slice(0, 2), 16) || 0,
    g: parseInt(c.slice(2, 4), 16) || 0,
    b: parseInt(c.slice(4, 6), 16) || 0,
  };
}

/**
 * Smoothly samples a cyclic color from a multi-stop palette for t in [0..∞)
 */
export function samplePalette(colors: string[], t: number): RGB {
  if (!colors || colors.length === 0) return { r: 0, g: 229, b: 255 };
  if (colors.length === 1) return parseHex(colors[0]);

  const wrapped = ((t % 1) + 1) % 1;
  const scaled = wrapped * colors.length;
  const idxA = Math.floor(scaled) % colors.length;
  const idxB = (idxA + 1) % colors.length;
  const frac = scaled - Math.floor(scaled);

  const a = parseHex(colors[idxA]);
  const b = parseHex(colors[idxB]);
  return {
    r: Math.round(a.r + (b.r - a.r) * frac),
    g: Math.round(a.g + (b.g - a.g) * frac),
    b: Math.round(a.b + (b.b - a.b) * frac),
  };
}

