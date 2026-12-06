export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface KeyDef {
  id: string;
  label: string;
  subLabel?: string;
  row: number;
  x: number;
  y: number;
  w: number;
  ledIndex: number;
  isKnob?: boolean;
}

export type EffectTab = 'effects' | 'script' | 'music';

export type HotEffectId =
  | 'ecg_heart'
  | 'thunderstorm'
  | 'aurora'
  | 'rainbow'
  | 'cyberpunk'
  | 'ripple_center'
  | 'starlight'
  | 'matrix'
  | 'fire'
  | 'snowfall'
  | 'radar'
  | 'snake'
  | 'breathing'
  // Interactive key-press effects
  | 'inter_ripple'
  | 'inter_crosshair'
  | 'inter_burst'
  | 'inter_lightning';

export type BlinkPattern =
  | 'pulse'
  | 'strobe'
  | 'double'
  | 'triple'
  | 'alternate'
  | 'chase'
  | 'pingpong'
  | 'fade_in'
  | 'fade_out'
  | 'sparkle'
  | 'solid';

export interface ScriptStep {
  id: string;
  name: string;
  keys: string[];
  pattern: BlinkPattern;
  durationSec: number; // used in sequence mode
  speed: number; // 10..100
  colorMode: 'single' | 'palette';
  color: string;
  bgColor: string;
  bgDim: number; // 0..40
}

export type ScriptPlayMode = 'sequence' | 'layer';

export type MusicEffectId =
  | 'bars'
  | 'bass_ripple'
  | 'mirror'
  | 'bass_flash'
  | 'peak_hold'
  | 'audio_matrix';

export interface KeyPressEvent {
  keyId: string;
  x: number;
  y: number;
  timeSec: number;
}

export interface SavedScenario {
  name: string;
  version: number;
  playMode: ScriptPlayMode;
  steps: ScriptStep[];
}
