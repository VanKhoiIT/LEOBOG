import {
  BORDER_KEY_IDS,
  HEART_KEY_IDS,
  HI75C_LAYOUT,
  LAYOUT_HEIGHT_U,
  LAYOUT_WIDTH_U,
} from '../data/layout';
import { samplePalette } from '../data/palettes';
import {
  BlinkPattern,
  HotEffectId,
  KeyPressEvent,
  MusicEffectId,
  RGB,
  ScriptPlayMode,
  ScriptStep,
} from '../types';

export function hexToRgb(hex: string): RGB {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return { r: 0, g: 0, b: 0 };
  return {
    r: parseInt(clean.slice(0, 2), 16) || 0,
    g: parseInt(clean.slice(2, 4), 16) || 0,
    b: parseInt(clean.slice(4, 6), 16) || 0,
  };
}

export function rgbToHex({ r, g, b }: RGB): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

export function scaleRgb(c: RGB, factor: number): RGB {
  const f = Math.max(0, Math.min(1, factor));
  return {
    r: Math.round(c.r * f),
    g: Math.round(c.g * f),
    b: Math.round(c.b * f),
  };
}

export function applyBrightness(color: RGB, brightness: number): RGB {
  return scaleRgb(color, brightness / 100);
}

const HEART_SET = new Set(HEART_KEY_IDS);

const SERPENTINE_KEYS = [...HI75C_LAYOUT]
  .filter((k) => !k.isKnob)
  .sort((a, b) => {
    if (a.row !== b.row) return a.row - b.row;
    return a.row % 2 === 0 ? a.x - b.x : b.x - a.x;
  });

const SERPENTINE_INDEX = new Map<string, number>(
  SERPENTINE_KEYS.map((k, idx) => [k.id, idx])
);

// ECG / Lightning wave Y path across X (0..1)
function ecgCurveY(nx: number): number {
  if (nx > 0.36 && nx < 0.43) return 0.2; // sharp spike up
  if (nx >= 0.43 && nx < 0.48) return 0.85; // deep dip
  if (nx >= 0.48 && nx < 0.56) return 0.12; // high R-peak lightning
  if (nx >= 0.56 && nx < 0.62) return 0.72; // S-dip
  return 0.5; // baseline
}

/**
 * Computes all 13 Hot Effects + 4 Interactive Key-Press Effects
 */
export function computeHotEffectFrame(
  effect: HotEffectId,
  elapsedSec: number,
  speed: number,
  paletteColors: string[],
  lastPress: KeyPressEvent | null,
  pressHistory: KeyPressEvent[]
): Record<string, string> {
  const result: Record<string, string> = {};
  const rate = 0.35 + (speed / 100) * 2.4;
  const t = elapsedSec * rate;

  // --- INTERACTIVE EFFECTS ---
  if (effect === 'inter_ripple') {
    for (const k of HI75C_LAYOUT) {
      if (k.isKnob) continue;
      if (!lastPress) {
        result[k.id] = '#0c0f1a';
        continue;
      }
      const age = elapsedSec - lastPress.timeSec;
      const radius = age * (6 + (speed / 100) * 16); // expands in key units/sec
      const dx = k.x + k.w / 2 - lastPress.x;
      const dy = k.y + 0.5 - lastPress.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const ringWidth = 2.4;
      const diff = Math.abs(dist - radius);
      const fade = Math.max(0, 1 - age / 1.8);

      if (diff < ringWidth && fade > 0.02) {
        const intensity = (1 - diff / ringWidth) * fade;
        const c = samplePalette(paletteColors, dist / 14 + age * 0.4);
        result[k.id] = rgbToHex(scaleRgb(c, intensity));
      } else {
        result[k.id] = '#0a0d16';
      }
    }
    return result;
  }

  if (effect === 'inter_crosshair') {
    for (const k of HI75C_LAYOUT) {
      if (k.isKnob) continue;
      if (!lastPress) {
        result[k.id] = '#0c0f1a';
        continue;
      }
      const age = elapsedSec - lastPress.timeSec;
      const reach = age * (10 + (speed / 100) * 20);
      const fade = Math.max(0, 1 - age / 1.3);
      const dx = Math.abs(k.x + k.w / 2 - lastPress.x);
      const dy = Math.abs(k.y + 0.5 - lastPress.y);

      const onRow = dy < 0.65 && dx <= reach;
      const onCol = dx < 0.75 && dy <= reach;
      if ((onRow || onCol) && fade > 0.02) {
        const dist = Math.max(dx, dy);
        const tail = Math.max(0.15, 1 - (reach - dist) / 8);
        const c = samplePalette(paletteColors, dist / 12 + age * 0.3);
        result[k.id] = rgbToHex(scaleRgb(c, fade * tail));
      } else {
        result[k.id] = '#0a0d16';
      }
    }
    return result;
  }

  if (effect === 'inter_lightning') {
    for (const k of HI75C_LAYOUT) {
      if (k.isKnob) continue;
      if (!lastPress) {
        result[k.id] = '#0c0f1a';
        continue;
      }
      const age = elapsedSec - lastPress.timeSec;
      const fade = Math.max(0, 1 - age / 0.9);
      const reach = age * (16 + (speed / 100) * 24);
      const dx = Math.abs(k.x + k.w / 2 - lastPress.x);
      const zigY =
        lastPress.y + Math.sin(k.x * 2.1 + lastPress.timeSec * 20) * 1.1;
      const dy = Math.abs(k.y + 0.5 - zigY);

      if (dx <= reach && dy < 0.85 && fade > 0.02) {
        const flicker = Math.sin(elapsedSec * 65 + k.x * 3) > -0.3 ? 1 : 0.35;
        const c = samplePalette(paletteColors, dx / 12);
        result[k.id] = rgbToHex(scaleRgb(c, fade * flicker));
      } else {
        result[k.id] = '#080b14';
      }
    }
    return result;
  }

  if (effect === 'inter_burst') {
    const latestByKey = new Map<string, number>();
    for (const p of pressHistory) {
      const prev = latestByKey.get(p.keyId) ?? -1;
      if (p.timeSec > prev) latestByKey.set(p.keyId, p.timeSec);
    }
    const decaySec = 0.5 + ((100 - speed) / 100) * 1.8;
    for (const k of HI75C_LAYOUT) {
      if (k.isKnob) continue;
      const hit = latestByKey.get(k.id);
      if (hit !== undefined) {
        const age = elapsedSec - hit;
        if (age < decaySec) {
          const intensity = 1 - age / decaySec;
          const c = samplePalette(paletteColors, k.x / LAYOUT_WIDTH_U + age * 0.5);
          result[k.id] = rgbToHex(scaleRgb(c, intensity));
          continue;
        }
      }
      result[k.id] = '#0a0d16';
    }
    return result;
  }

  // --- HOT ANIMATED EFFECTS ---
  for (let idx = 0; idx < HI75C_LAYOUT.length; idx++) {
    const k = HI75C_LAYOUT[idx];
    if (k.isKnob) continue;
    const nx = (k.x + k.w / 2) / LAYOUT_WIDTH_U;
    const ny = (k.y + 0.5) / LAYOUT_HEIGHT_U;

    if (effect === 'ecg_heart') {
      // 4.2s cycle: 0..0.44 ECG lightning bolt across -> 0.44..0.92 Heart pops up & double-beats!
      const cycle = (t * 0.28) % 1;
      if (cycle < 0.44) {
        const headX = cycle / 0.44;
        const trail = headX - nx;
        const targetY = ecgCurveY(nx);
        const distY = Math.abs(ny - targetY);
        if (trail >= 0 && trail < 0.24 && distY < 0.19) {
          const intensity = (1 - trail / 0.24) * (1 - distY / 0.19);
          const boltColor =
            trail < 0.05
              ? { r: 255, g: 255, b: 255 }
              : samplePalette(paletteColors, 0.75 - trail);
          result[k.id] = rgbToHex(scaleRgb(boltColor, Math.min(1, intensity * 1.4)));
        } else {
          result[k.id] = '#090712';
        }
      } else if (cycle < 0.94) {
        const hPhase = (cycle - 0.44) / 0.5;
        // Double heartbeat pulse (lub-dub)
        let beat = 0.45;
        if (hPhase < 0.22) beat = 0.45 + 0.55 * Math.sin((hPhase / 0.22) * Math.PI);
        else if (hPhase >= 0.3 && hPhase < 0.55)
          beat = 0.45 + 0.55 * Math.sin(((hPhase - 0.3) / 0.25) * Math.PI);
        else if (hPhase >= 0.75) beat = 0.45 * (1 - (hPhase - 0.75) / 0.25);

        if (HEART_SET.has(k.id)) {
          const c = samplePalette(paletteColors, 0.05 + ny * 0.2);
          result[k.id] = rgbToHex(scaleRgb(c, beat));
        } else {
          // Subtle aura around the heart
          const dx = nx - 0.48;
          const dy = ny - 0.5;
          const d = Math.sqrt(dx * dx + dy * dy);
          const aura = Math.max(0, 0.25 - d * 0.5) * beat;
          const c = samplePalette(paletteColors, 0.15);
          result[k.id] = rgbToHex(scaleRgb(c, aura));
        }
      } else {
        result[k.id] = '#090712';
      }
    } else if (effect === 'thunderstorm') {
      const boltIdx = Math.floor(t * 1.6);
      const boltPhase = (t * 1.6) % 1;
      const seedX = (Math.sin(boltIdx * 127.1) * 43758.5453) % 1;
      const boltCenterX = Math.abs(seedX);
      const zigX = boltCenterX + Math.sin(ny * 14 + boltIdx) * 0.08;
      const isFlash = boltPhase < 0.18 || (boltPhase > 0.22 && boltPhase < 0.32);

      if (isFlash && Math.abs(nx - zigX) < 0.085) {
        result[k.id] = '#ffffff';
      } else if (isFlash && Math.abs(nx - zigX) < 0.24) {
        const c = samplePalette(paletteColors, 0.7);
        result[k.id] = rgbToHex(scaleRgb(c, 0.65));
      } else {
        // Dark storm clouds drifting
        const cloud = 0.08 + 0.08 * Math.sin(nx * 5 + t * 0.7);
        const c = samplePalette(paletteColors, 0.55);
        result[k.id] = rgbToHex(scaleRgb(c, cloud));
      }
    } else if (effect === 'rainbow') {
      result[k.id] = rgbToHex(samplePalette(paletteColors, nx - t * 0.35));
    } else if (effect === 'aurora') {
      const wave =
        Math.sin(nx * 5.2 + t * 1.4) * 0.35 +
        Math.cos(ny * 4.5 - t * 1.1) * 0.35 +
        Math.sin((nx + ny) * 3.8 + t * 0.8) * 0.3;
      const c = samplePalette(paletteColors, nx * 0.6 + wave * 0.4 + t * 0.12);
      const glow = 0.55 + 0.45 * Math.sin(ny * 3.5 + t * 1.6 + nx * 2);
      result[k.id] = rgbToHex(scaleRgb(c, glow));
    } else if (effect === 'cyberpunk') {
      const scan = Math.abs((((nx - t * 0.6) % 1) + 1) % 1 - 0.5) * 2;
      const base = samplePalette(paletteColors, nx < 0.5 ? 0.05 : 0.65);
      const highlight = samplePalette(paletteColors, 0.35 + t * 0.2);
      const mix = scan < 0.25 ? 1 - scan / 0.25 : 0;
      result[k.id] = rgbToHex({
        r: base.r * (0.45 + 0.55 * (1 - mix)) + highlight.r * mix,
        g: base.g * (0.45 + 0.55 * (1 - mix)) + highlight.g * mix,
        b: base.b * (0.45 + 0.55 * (1 - mix)) + highlight.b * mix,
      });
    } else if (effect === 'ripple_center') {
      const dx = (nx - 0.5) * 1.8;
      const dy = ny - 0.5;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const wave = (Math.sin(dist * 10 - t * 4.5) + 1) / 2;
      const c = samplePalette(paletteColors, dist * 0.8 - t * 0.25);
      result[k.id] = rgbToHex(scaleRgb(c, 0.15 + 0.85 * wave));
    } else if (effect === 'starlight') {
      const seed = Math.sin(idx * 78.233 + 13.7) * 43758.5453;
      const phase = seed - Math.floor(seed);
      const twinkle = Math.pow((Math.sin(t * 3.5 + phase * Math.PI * 2) + 1) / 2, 4);
      const c = samplePalette(paletteColors, phase + t * 0.08);
      result[k.id] = rgbToHex(scaleRgb(c, 0.06 + twinkle * 0.94));
    } else if (effect === 'matrix') {
      const colHash = Math.sin(Math.floor(k.x) * 12.9898) * 43758.5453;
      const colOffset = colHash - Math.floor(colHash);
      const dropPos = ((t * 1.15 + colOffset * 3) % 1.45) - 0.2;
      const dist = dropPos - ny;
      if (dist >= 0 && dist < 0.48) {
        const intensity = 1 - dist / 0.48;
        const c = samplePalette(paletteColors, colOffset);
        result[k.id] =
          intensity > 0.85
            ? rgbToHex({
                r: Math.min(255, c.r + 120),
                g: Math.min(255, c.g + 120),
                b: Math.min(255, c.b + 120),
              })
            : rgbToHex(scaleRgb(c, intensity));
      } else {
        result[k.id] = '#05080d';
      }
    } else if (effect === 'fire') {
      const flicker =
        Math.sin(nx * 11 + t * 4.5) * 0.45 +
        Math.cos(ny * 9 - t * 6.5) * 0.35 +
        Math.sin((nx - ny) * 14 + t * 5) * 0.2;
      const heat = Math.max(0, Math.min(1, (1 - ny) * 0.88 + flicker * 0.28));
      result[k.id] = rgbToHex({
        r: Math.min(255, heat * 330),
        g: Math.max(0, (heat - 0.32) * 245),
        b: Math.max(0, (heat - 0.78) * 180),
      });
    } else if (effect === 'snowfall') {
      const colHash = Math.sin(Math.floor(k.x * 2) * 45.164) * 98765.4321;
      const offset = colHash - Math.floor(colHash);
      const fallY = ((t * 0.55 + offset * 4) % 1.35) - 0.15;
      const dist = Math.abs(ny - fallY);
      if (dist < 0.14) {
        const intensity = 1 - dist / 0.14;
        result[k.id] = rgbToHex({
          r: Math.round(210 * intensity),
          g: Math.round(240 * intensity),
          b: Math.round(255 * intensity),
        });
      } else {
        result[k.id] = '#07101f';
      }
    } else if (effect === 'radar') {
      const dx = nx - 0.5;
      const dy = ny - 0.5;
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI + 180;
      const sweep = (t * 170) % 360;
      const diff = (((sweep - angle) % 360) + 360) % 360;
      if (diff < 100) {
        const intensity = 1 - diff / 100;
        const c = samplePalette(paletteColors, sweep / 360);
        result[k.id] = rgbToHex(scaleRgb(c, intensity));
      } else {
        result[k.id] = '#080a12';
      }
    } else if (effect === 'snake') {
      const sIdx = SERPENTINE_INDEX.get(k.id) ?? 0;
      const total = SERPENTINE_KEYS.length;
      const head = Math.floor(t * 18) % total;
      const tailLen = 14;
      const dist = (head - sIdx + total) % total;
      if (dist < tailLen) {
        const intensity = 1 - dist / tailLen;
        const c = samplePalette(paletteColors, sIdx / total + t * 0.15);
        result[k.id] = rgbToHex(scaleRgb(c, intensity));
      } else {
        result[k.id] = '#090b14';
      }
    } else if (effect === 'breathing') {
      const pulse = (Math.sin(t * 2.2) + 1) / 2;
      const c = samplePalette(paletteColors, t * 0.12);
      result[k.id] = rgbToHex(scaleRgb(c, 0.08 + pulse * 0.92));
    }
  }

  return result;
}

/**
 * Evaluates a single ScriptStep's blink intensity (0..1) for a specific key at localTimeSec
 */
function evalBlinkLevel(
  pattern: BlinkPattern,
  localTimeSec: number,
  durationSec: number,
  speed: number,
  orderIdx: number,
  totalKeys: number
): number {
  const freq = 0.5 + (speed / 100) * 5.0;
  const phase = (localTimeSec * freq) % 1;

  switch (pattern) {
    case 'solid':
      return 1;
    case 'pulse':
      return (Math.sin(localTimeSec * freq * Math.PI * 2) + 1) / 2;
    case 'strobe':
      return phase < 0.5 ? 1 : 0;
    case 'double':
      return phase < 0.16 || (phase >= 0.26 && phase < 0.42) ? 1 : 0;
    case 'triple':
      return phase < 0.12 ||
        (phase >= 0.2 && phase < 0.32) ||
        (phase >= 0.4 && phase < 0.52)
        ? 1
        : 0;
    case 'alternate': {
      const isEven = orderIdx % 2 === 0;
      return (phase < 0.5 ? isEven : !isEven) ? 1 : 0.05;
    }
    case 'chase': {
      const activeIdx = Math.floor(localTimeSec * freq * 2.4) % totalKeys;
      const dist = (activeIdx - orderIdx + totalKeys) % totalKeys;
      const trail = Math.max(1, Math.min(4, Math.ceil(totalKeys / 3)));
      return dist < trail ? 1 - dist / trail : 0.04;
    }
    case 'pingpong': {
      if (totalKeys <= 1) return 1;
      const span = (totalKeys - 1) * 2;
      const pos = Math.floor(localTimeSec * freq * 2.4) % span;
      const idx = pos < totalKeys ? pos : span - pos;
      const dist = Math.abs(idx - orderIdx);
      return dist === 0 ? 1 : dist === 1 ? 0.35 : 0.04;
    }
    case 'fade_in': {
      const p = Math.min(1, localTimeSec / Math.max(0.3, durationSec * 0.7));
      return p;
    }
    case 'fade_out': {
      const p = Math.min(1, localTimeSec / Math.max(0.3, durationSec));
      return Math.max(0, 1 - p);
    }
    case 'sparkle': {
      const seed = Math.sin(orderIdx * 91.7 + 7.3) * 10000;
      const offset = seed - Math.floor(seed);
      const lp = (localTimeSec * freq + offset) % 1;
      return lp < 0.45 ? 1 - lp / 0.45 : 0;
    }
  }
}

/**
 * Computes the Custom Scenario (Sequence or Layer Mode) and returns activeStepIndex
 */
export function computeScriptFrame(
  steps: ScriptStep[],
  playMode: ScriptPlayMode,
  elapsedSec: number,
  paletteColors: string[],
  soloStepIdx: number | null
): { colors: Record<string, string>; activeStepIdx: number } {
  const result: Record<string, string> = {};
  for (const k of HI75C_LAYOUT) {
    if (!k.isKnob) result[k.id] = '#090b12';
  }

  if (steps.length === 0) return { colors: result, activeStepIdx: -1 };

  const renderSingleStep = (
    step: ScriptStep,
    localTime: number,
    additive: boolean
  ) => {
    const selectedSet = new Set(step.keys);
    const bgRgb = scaleRgb(hexToRgb(step.bgColor), step.bgDim / 100);
    const total = Math.max(1, step.keys.length);

    for (const k of HI75C_LAYOUT) {
      if (k.isKnob) continue;
      if (!selectedSet.has(k.id)) {
        if (!additive && step.bgDim > 0) {
          result[k.id] = rgbToHex(bgRgb);
        }
        continue;
      }

      const orderIdx = step.keys.indexOf(k.id);
      const level = evalBlinkLevel(
        step.pattern,
        localTime,
        step.durationSec,
        step.speed,
        orderIdx,
        total
      );

      const baseColor =
        step.colorMode === 'palette'
          ? samplePalette(paletteColors, orderIdx / total + localTime * 0.25)
          : hexToRgb(step.color);

      const lit = scaleRgb(baseColor, level);
      if (additive) {
        const cur = hexToRgb(result[k.id] || '#000000');
        result[k.id] = rgbToHex({
          r: Math.min(255, cur.r + lit.r),
          g: Math.min(255, cur.g + lit.g),
          b: Math.min(255, cur.b + lit.b),
        });
      } else {
        result[k.id] = rgbToHex({
          r: Math.round(bgRgb.r + (baseColor.r - bgRgb.r) * level),
          g: Math.round(bgRgb.g + (baseColor.g - bgRgb.g) * level),
          b: Math.round(bgRgb.b + (baseColor.b - bgRgb.b) * level),
        });
      }
    }
  };

  if (soloStepIdx !== null && steps[soloStepIdx]) {
    renderSingleStep(steps[soloStepIdx], elapsedSec, false);
    return { colors: result, activeStepIdx: soloStepIdx };
  }

  if (playMode === 'layer') {
    for (let i = 0; i < steps.length; i++) {
      renderSingleStep(steps[i], elapsedSec, i > 0);
    }
    return { colors: result, activeStepIdx: -1 };
  }

  // Sequence mode: advance step by step according to each step's durationSec
  const totalDuration = steps.reduce((acc, s) => acc + Math.max(0.3, s.durationSec), 0);
  let cursor = elapsedSec % totalDuration;
  for (let i = 0; i < steps.length; i++) {
    const dur = Math.max(0.3, steps[i].durationSec);
    if (cursor < dur) {
      renderSingleStep(steps[i], cursor, false);
      return { colors: result, activeStepIdx: i };
    }
    cursor -= dur;
  }

  renderSingleStep(steps[0], 0, false);
  return { colors: result, activeStepIdx: 0 };
}

// Peak hold state for Music Visualizer
const peakHoldValues = new Float32Array(24);

/**
 * 6 Music Visualizer Effects
 */
export function computeMusicEffectFrame(
  mode: MusicEffectId,
  bands: Uint8Array,
  elapsedSec: number,
  paletteColors: string[],
  sensitivity: number
): Record<string, string> {
  const result: Record<string, string> = {};
  const gain = 0.5 + (sensitivity / 100) * 1.8;

  // Bass average (first 4 frequency bins)
  let bassSum = 0;
  for (let i = 0; i < 4 && i < bands.length; i++) bassSum += bands[i];
  const bass = Math.min(1, ((bassSum / 4) / 255) * gain);

  // Update peak holds
  for (let i = 0; i < 24 && i < bands.length; i++) {
    const val = Math.min(1, (bands[i] / 255) * gain);
    if (val > peakHoldValues[i]) peakHoldValues[i] = val;
    else peakHoldValues[i] = Math.max(0, peakHoldValues[i] - 0.018);
  }

  for (const k of HI75C_LAYOUT) {
    if (k.isKnob) continue;
    const nx = (k.x + k.w / 2) / LAYOUT_WIDTH_U;
    const ny = (k.y + 0.5) / LAYOUT_HEIGHT_U;
    const colIdx = Math.min(23, Math.floor(nx * 20));
    const level = Math.min(1, ((bands[colIdx] || 0) / 255) * gain);
    const rowFromBottom = (5 - k.row) / 5;

    if (mode === 'bars') {
      if (level >= rowFromBottom * 0.92 && level > 0.06) {
        result[k.id] = rgbToHex(samplePalette(paletteColors, nx));
      } else {
        result[k.id] = '#0a0d16';
      }
    } else if (mode === 'peak_hold') {
      const peak = peakHoldValues[colIdx];
      const peakRow = Math.round(peak * 5);
      const thisRow = 5 - k.row;
      if (thisRow === peakRow && peak > 0.08) {
        result[k.id] = '#ffffff';
      } else if (level >= rowFromBottom * 0.92 && level > 0.06) {
        result[k.id] = rgbToHex(samplePalette(paletteColors, nx + 0.1));
      } else {
        result[k.id] = '#0a0d16';
      }
    } else if (mode === 'bass_ripple') {
      const dx = (nx - 0.5) * 1.6;
      const dy = ny - 0.5;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist <= bass * 0.95 && bass > 0.08) {
        const edge = 1 - dist / Math.max(0.1, bass * 0.95);
        const c = samplePalette(paletteColors, dist + elapsedSec * 0.25);
        result[k.id] = rgbToHex(scaleRgb(c, 0.35 + 0.65 * edge));
      } else {
        result[k.id] = '#090b14';
      }
    } else if (mode === 'mirror') {
      const distFromCenter = Math.abs(nx - 0.5) * 2; // 0 at center, 1 at edges
      const bin = Math.min(18, Math.floor(distFromCenter * 14));
      const val = Math.min(1, ((bands[bin] || 0) / 255) * gain);
      if (distFromCenter <= val * 1.05 && val > 0.08) {
        result[k.id] = rgbToHex(samplePalette(paletteColors, distFromCenter));
      } else {
        result[k.id] = '#0a0d16';
      }
    } else if (mode === 'bass_flash') {
      const c = samplePalette(paletteColors, nx * 0.5 + elapsedSec * 0.15);
      result[k.id] = rgbToHex(scaleRgb(c, Math.max(0.06, Math.pow(bass, 1.3))));
    } else if (mode === 'audio_matrix') {
      const drop = (elapsedSec * (0.8 + bass * 2.5) + colIdx * 0.37) % 1;
      const dist = Math.abs(ny - drop);
      if (dist < 0.22 && level > 0.1) {
        const c = samplePalette(paletteColors, nx + elapsedSec * 0.1);
        result[k.id] = rgbToHex(scaleRgb(c, (1 - dist / 0.22) * level));
      } else {
        result[k.id] = '#080b12';
      }
    }
  }

  return result;
}

/** Built-in Scenario Templates for Custom Kịch Bản */
export const SCENARIO_TEMPLATES: {
  name: string;
  playMode: ScriptPlayMode;
  steps: ScriptStep[];
}[] = [
  {
    name: '⚡ Sét chạy → Trái Tim đập',
    playMode: 'sequence',
    steps: [
      {
        id: 't1-1',
        name: 'Bước 1: Tia sét chạy ngang',
        keys: ['CAPS', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'SEMICOLON', 'QUOTE', 'ENTER'],
        pattern: 'chase',
        durationSec: 1.6,
        speed: 80,
        colorMode: 'single',
        color: '#00f0ff',
        bgColor: '#000000',
        bgDim: 0,
      },
      {
        id: 't1-2',
        name: 'Bước 2: Hiện Trái Tim nháy đôi',
        keys: HEART_KEY_IDS,
        pattern: 'double',
        durationSec: 2.5,
        speed: 45,
        colorMode: 'single',
        color: '#ff007f',
        bgColor: '#ff007f',
        bgDim: 6,
      },
    ],
  },
  {
    name: '🎮 Gaming (WASD + Viền chồng lớp)',
    playMode: 'layer',
    steps: [
      {
        id: 't2-1',
        name: 'Lớp 1: WASD nhấp nháy mượt',
        keys: ['W', 'A', 'S', 'D', 'UP', 'DOWN', 'LEFT', 'RIGHT'],
        pattern: 'pulse',
        durationSec: 2.0,
        speed: 55,
        colorMode: 'single',
        color: '#ff007f',
        bgColor: '#000000',
        bgDim: 0,
      },
      {
        id: 't2-2',
        name: 'Lớp 2: Viền ngoài chạy đuổi',
        keys: BORDER_KEY_IDS,
        pattern: 'chase',
        durationSec: 2.0,
        speed: 65,
        colorMode: 'palette',
        color: '#00f0ff',
        bgColor: '#000000',
        bgDim: 0,
      },
    ],
  },
  {
    name: '💖 Chữ L-O-V-E nối tiếp',
    playMode: 'sequence',
    steps: [
      {
        id: 't3-1',
        name: 'Bước 1: Chạy chữ L-O-V-E',
        keys: ['L', 'O', 'V', 'E'],
        pattern: 'chase',
        durationSec: 2.0,
        speed: 50,
        colorMode: 'palette',
        color: '#ff2e88',
        bgColor: '#000000',
        bgDim: 0,
      },
      {
        id: 't3-2',
        name: 'Bước 2: Nháy đôi cả chữ LOVE',
        keys: ['L', 'O', 'V', 'E'],
        pattern: 'double',
        durationSec: 1.8,
        speed: 60,
        colorMode: 'single',
        color: '#ff2e88',
        bgColor: '#000000',
        bgDim: 0,
      },
    ],
  },
];
