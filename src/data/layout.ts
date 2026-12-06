import { KeyDef } from '../types';

/**
 * LEOBOG Hi75C Pro — 75% Layout (81 keys + Rotary Knob)
 * Coordinates (x, y) in standard key units (1u). Total width ~ 16u, height ~ 6.25u.
 */
export const HI75C_LAYOUT: KeyDef[] = [
  // Exact ledIndex = KeyLed - 8 from LEOBOG Hi75C Pro hardware map
  // Row 0: Function Row (Esc, F1-F12, Del, Knob)
  { id: 'ESC', label: 'Esc', row: 0, x: 0, y: 0, w: 1, ledIndex: 0 },
  { id: 'F1', label: 'F1', row: 0, x: 1.25, y: 0, w: 1, ledIndex: 12 },
  { id: 'F2', label: 'F2', row: 0, x: 2.25, y: 0, w: 1, ledIndex: 18 },
  { id: 'F3', label: 'F3', row: 0, x: 3.25, y: 0, w: 1, ledIndex: 24 },
  { id: 'F4', label: 'F4', row: 0, x: 4.25, y: 0, w: 1, ledIndex: 30 },
  { id: 'F5', label: 'F5', row: 0, x: 5.5, y: 0, w: 1, ledIndex: 36 },
  { id: 'F6', label: 'F6', row: 0, x: 6.5, y: 0, w: 1, ledIndex: 42 },
  { id: 'F7', label: 'F7', row: 0, x: 7.5, y: 0, w: 1, ledIndex: 48 },
  { id: 'F8', label: 'F8', row: 0, x: 8.5, y: 0, w: 1, ledIndex: 54 },
  { id: 'F9', label: 'F9', row: 0, x: 9.75, y: 0, w: 1, ledIndex: 60 },
  { id: 'F10', label: 'F10', row: 0, x: 10.75, y: 0, w: 1, ledIndex: 66 },
  { id: 'F11', label: 'F11', row: 0, x: 11.75, y: 0, w: 1, ledIndex: 72 },
  { id: 'F12', label: 'F12', row: 0, x: 12.75, y: 0, w: 1, ledIndex: 78 },
  { id: 'DEL', label: 'Del', row: 0, x: 14, y: 0, w: 1, ledIndex: 85 },
  { id: 'KNOB', label: 'KNOB', row: 0, x: 15.25, y: 0, w: 1, ledIndex: -1, isKnob: true },

  // Row 1: Number Row
  { id: 'GRAVE', label: '`', subLabel: '~', row: 1, x: 0, y: 1.25, w: 1, ledIndex: 1 },
  { id: '1', label: '1', row: 1, x: 1, y: 1.25, w: 1, ledIndex: 7 },
  { id: '2', label: '2', row: 1, x: 2, y: 1.25, w: 1, ledIndex: 13 },
  { id: '3', label: '3', row: 1, x: 3, y: 1.25, w: 1, ledIndex: 19 },
  { id: '4', label: '4', row: 1, x: 4, y: 1.25, w: 1, ledIndex: 25 },
  { id: '5', label: '5', row: 1, x: 5, y: 1.25, w: 1, ledIndex: 31 },
  { id: '6', label: '6', row: 1, x: 6, y: 1.25, w: 1, ledIndex: 37 },
  { id: '7', label: '7', row: 1, x: 7, y: 1.25, w: 1, ledIndex: 43 },
  { id: '8', label: '8', row: 1, x: 8, y: 1.25, w: 1, ledIndex: 49 },
  { id: '9', label: '9', row: 1, x: 9, y: 1.25, w: 1, ledIndex: 55 },
  { id: '0', label: '0', row: 1, x: 10, y: 1.25, w: 1, ledIndex: 61 },
  { id: 'MINUS', label: '-', row: 1, x: 11, y: 1.25, w: 1, ledIndex: 67 },
  { id: 'EQUAL', label: '=', row: 1, x: 12, y: 1.25, w: 1, ledIndex: 73 },
  { id: 'BACKSPACE', label: '⌫', row: 1, x: 13, y: 1.25, w: 2, ledIndex: 79 },
  { id: 'HOME', label: 'Home', row: 1, x: 15.25, y: 1.25, w: 1, ledIndex: 86 },

  // Row 2: QWERTY
  { id: 'TAB', label: 'Tab', row: 2, x: 0, y: 2.25, w: 1.5, ledIndex: 2 },
  { id: 'Q', label: 'Q', row: 2, x: 1.5, y: 2.25, w: 1, ledIndex: 8 },
  { id: 'W', label: 'W', row: 2, x: 2.5, y: 2.25, w: 1, ledIndex: 14 },
  { id: 'E', label: 'E', row: 2, x: 3.5, y: 2.25, w: 1, ledIndex: 20 },
  { id: 'R', label: 'R', row: 2, x: 4.5, y: 2.25, w: 1, ledIndex: 26 },
  { id: 'T', label: 'T', row: 2, x: 5.5, y: 2.25, w: 1, ledIndex: 32 },
  { id: 'Y', label: 'Y', row: 2, x: 6.5, y: 2.25, w: 1, ledIndex: 38 },
  { id: 'U', label: 'U', row: 2, x: 7.5, y: 2.25, w: 1, ledIndex: 44 },
  { id: 'I', label: 'I', row: 2, x: 8.5, y: 2.25, w: 1, ledIndex: 50 },
  { id: 'O', label: 'O', row: 2, x: 9.5, y: 2.25, w: 1, ledIndex: 56 },
  { id: 'P', label: 'P', row: 2, x: 10.5, y: 2.25, w: 1, ledIndex: 62 },
  { id: 'LBRACKET', label: '[', row: 2, x: 11.5, y: 2.25, w: 1, ledIndex: 68 },
  { id: 'RBRACKET', label: ']', row: 2, x: 12.5, y: 2.25, w: 1, ledIndex: 74 },
  { id: 'BACKSLASH', label: '\\', row: 2, x: 13.5, y: 2.25, w: 1.5, ledIndex: 80 },
  { id: 'PGUP', label: 'PgUp', row: 2, x: 15.25, y: 2.25, w: 1, ledIndex: 87 },

  // Row 3: ASDF
  { id: 'CAPS', label: 'Caps', row: 3, x: 0, y: 3.25, w: 1.75, ledIndex: 3 },
  { id: 'A', label: 'A', row: 3, x: 1.75, y: 3.25, w: 1, ledIndex: 9 },
  { id: 'S', label: 'S', row: 3, x: 2.75, y: 3.25, w: 1, ledIndex: 15 },
  { id: 'D', label: 'D', row: 3, x: 3.75, y: 3.25, w: 1, ledIndex: 21 },
  { id: 'F', label: 'F', row: 3, x: 4.75, y: 3.25, w: 1, ledIndex: 27 },
  { id: 'G', label: 'G', row: 3, x: 5.75, y: 3.25, w: 1, ledIndex: 33 },
  { id: 'H', label: 'H', row: 3, x: 6.75, y: 3.25, w: 1, ledIndex: 39 },
  { id: 'J', label: 'J', row: 3, x: 7.75, y: 3.25, w: 1, ledIndex: 45 },
  { id: 'K', label: 'K', row: 3, x: 8.75, y: 3.25, w: 1, ledIndex: 51 },
  { id: 'L', label: 'L', row: 3, x: 9.75, y: 3.25, w: 1, ledIndex: 57 },
  { id: 'SEMICOLON', label: ';', row: 3, x: 10.75, y: 3.25, w: 1, ledIndex: 63 },
  { id: 'QUOTE', label: "'", row: 3, x: 11.75, y: 3.25, w: 1, ledIndex: 69 },
  { id: 'ENTER', label: 'Enter', row: 3, x: 12.75, y: 3.25, w: 2.25, ledIndex: 81 },
  { id: 'PGDN', label: 'PgDn', row: 3, x: 15.25, y: 3.25, w: 1, ledIndex: 88 },

  // Row 4: ZXCV + Up Arrow
  { id: 'LSHIFT', label: 'Shift', row: 4, x: 0, y: 4.25, w: 2.25, ledIndex: 4 },
  { id: 'Z', label: 'Z', row: 4, x: 2.25, y: 4.25, w: 1, ledIndex: 10 },
  { id: 'X', label: 'X', row: 4, x: 3.25, y: 4.25, w: 1, ledIndex: 16 },
  { id: 'C', label: 'C', row: 4, x: 4.25, y: 4.25, w: 1, ledIndex: 22 },
  { id: 'V', label: 'V', row: 4, x: 5.25, y: 4.25, w: 1, ledIndex: 28 },
  { id: 'B', label: 'B', row: 4, x: 6.25, y: 4.25, w: 1, ledIndex: 34 },
  { id: 'N', label: 'N', row: 4, x: 7.25, y: 4.25, w: 1, ledIndex: 40 },
  { id: 'M', label: 'M', row: 4, x: 8.25, y: 4.25, w: 1, ledIndex: 46 },
  { id: 'COMMA', label: ',', row: 4, x: 9.25, y: 4.25, w: 1, ledIndex: 52 },
  { id: 'PERIOD', label: '.', row: 4, x: 10.25, y: 4.25, w: 1, ledIndex: 58 },
  { id: 'SLASH', label: '/', row: 4, x: 11.25, y: 4.25, w: 1, ledIndex: 64 },
  { id: 'RSHIFT', label: 'Shift', row: 4, x: 12.25, y: 4.25, w: 1.75, ledIndex: 70 },
  { id: 'UP', label: '↑', row: 4, x: 14.25, y: 4.25, w: 1, ledIndex: 82 },
  { id: 'END', label: 'End', row: 4, x: 15.25, y: 4.25, w: 1, ledIndex: 86 },

  // Row 5: Bottom Row + Arrows
  { id: 'LCTRL', label: 'Ctrl', row: 5, x: 0, y: 5.25, w: 1.25, ledIndex: 5 },
  { id: 'LWIN', label: 'Win', row: 5, x: 1.25, y: 5.25, w: 1.25, ledIndex: 11 },
  { id: 'LALT', label: 'Alt', row: 5, x: 2.5, y: 5.25, w: 1.25, ledIndex: 17 },
  { id: 'SPACE', label: 'Space', row: 5, x: 3.75, y: 5.25, w: 6.25, ledIndex: 35 },
  { id: 'RALT', label: 'Alt', row: 5, x: 10, y: 5.25, w: 1, ledIndex: 53 },
  { id: 'FN', label: 'Fn', row: 5, x: 11, y: 5.25, w: 1, ledIndex: 59 },
  { id: 'RCTRL', label: 'Ctrl', row: 5, x: 12, y: 5.25, w: 1, ledIndex: 65 },
  { id: 'LEFT', label: '←', row: 5, x: 13.25, y: 5.25, w: 1, ledIndex: 77 },
  { id: 'DOWN', label: '↓', row: 5, x: 14.25, y: 5.25, w: 1, ledIndex: 83 },
  { id: 'RIGHT', label: '→', row: 5, x: 15.25, y: 5.25, w: 1, ledIndex: 89 },
];

export const LAYOUT_WIDTH_U = 16.25;
export const LAYOUT_HEIGHT_U = 6.25;

/** Maps a typed character (A-Z, 0-9, space) to its KeyDef id */
export function charToKeyId(ch: string): string | null {
  const upper = ch.toUpperCase();
  if (upper === ' ') return 'SPACE';
  if (/^[A-Z0-9]$/.test(upper)) return upper;
  return null;
}

/** Maps browser KeyboardEvent.code to our HI75C_LAYOUT KeyDef.id */
export function domCodeToKeyId(code: string): string | null {
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (/^F([1-9]|1[0-2])$/.test(code)) return code;
  const map: Record<string, string> = {
    Escape: 'ESC',
    Backquote: 'GRAVE',
    Minus: 'MINUS',
    Equal: 'EQUAL',
    Backspace: 'BACKSPACE',
    Tab: 'TAB',
    BracketLeft: 'LBRACKET',
    BracketRight: 'RBRACKET',
    Backslash: 'BACKSLASH',
    CapsLock: 'CAPS',
    Semicolon: 'SEMICOLON',
    Quote: 'QUOTE',
    Enter: 'ENTER',
    ShiftLeft: 'LSHIFT',
    ShiftRight: 'RSHIFT',
    Comma: 'COMMA',
    Period: 'PERIOD',
    Slash: 'SLASH',
    ControlLeft: 'LCTRL',
    ControlRight: 'RCTRL',
    MetaLeft: 'LWIN',
    AltLeft: 'LALT',
    AltRight: 'RALT',
    Space: 'SPACE',
    Delete: 'DEL',
    Home: 'HOME',
    PageUp: 'PGUP',
    PageDown: 'PGDN',
    End: 'END',
    ArrowUp: 'UP',
    ArrowDown: 'DOWN',
    ArrowLeft: 'LEFT',
    ArrowRight: 'RIGHT',
  };
  return map[code] || null;
}

/** Heart shape key IDs on the 75% LEOBOG Hi75C Pro matrix */
export const HEART_KEY_IDS = [
  '3', '4', '7', '8',
  'W', 'R', 'T', 'Y', 'U', 'I',
  'S', 'D', 'F', 'G', 'H', 'J', 'K',
  'C', 'V', 'B', 'N', 'M',
  'SPACE',
];

export const BORDER_KEY_IDS = HI75C_LAYOUT.filter(
  (k) => !k.isKnob && (k.row === 0 || k.row === 5 || k.x === 0 || k.x >= 14.5)
).map((k) => k.id);

export const ALL_KEY_IDS = HI75C_LAYOUT.filter((k) => !k.isKnob).map((k) => k.id);

