import React, { useState } from 'react';
import { HI75C_LAYOUT, LAYOUT_HEIGHT_U, LAYOUT_WIDTH_U } from '../data/layout';
import { KeyDef } from '../types';

interface KeyboardViewProps {
  keyColors: Record<string, string>;
  brightness: number;
  interactive: boolean;
  selectedKeys?: Set<string>;
  onPaintKey?: (keyId: string) => void;
}

const UNIT_PX = 54;
const GAP_PX = 5;

export const KeyboardView: React.FC<KeyboardViewProps> = ({
  keyColors,
  brightness,
  interactive,
  selectedKeys,
  onPaintKey,
}) => {
  const [isDragging, setIsDragging] = useState(false);

  const widthPx = LAYOUT_WIDTH_U * UNIT_PX;
  const heightPx = LAYOUT_HEIGHT_U * UNIT_PX;

  const handlePointerDown = (key: KeyDef) => {
    if (!interactive || key.isKnob) return;
    setIsDragging(true);
    onPaintKey?.(key.id);
  };

  const handlePointerEnter = (key: KeyDef) => {
    if (!interactive || !isDragging || key.isKnob) return;
    onPaintKey?.(key.id);
  };

  return (
    <div
      className="kb-wrapper"
      onPointerUp={() => setIsDragging(false)}
      onPointerLeave={() => setIsDragging(false)}
    >
      <div className="kb-case">
        <div className="kb-badge">LEOBOG Hi75C PRO • LED STUDIO</div>
        <div
          className="kb-plate"
          style={{ width: `${widthPx}px`, height: `${heightPx}px` }}
        >
          {HI75C_LAYOUT.map((key) => {
            const left = key.x * UNIT_PX;
            const top = key.y * UNIT_PX;
            const w = key.w * UNIT_PX - GAP_PX;
            const h = UNIT_PX - GAP_PX;

            if (key.isKnob) {
              return (
                <div
                  key={key.id}
                  className="kb-knob"
                  style={{ left, top, width: w, height: h }}
                  title="Núm xoay đa chức năng"
                >
                  <div className="kb-knob-inner" />
                </div>
              );
            }

            const hex = keyColors[key.id] || '#12151f';
            const isLit =
              hex !== '#000000' &&
              hex !== '#0c0e16' &&
              hex !== '#12151f' &&
              hex !== '#05080d' &&
              hex !== '#080a12' &&
              hex !== '#090b14';
            const opacity = Math.max(0.18, brightness / 100);
            const isSelected = selectedKeys?.has(key.id);

            return (
              <button
                key={key.id}
                type="button"
                className={`kb-key ${interactive ? 'kb-key-interactive' : ''} ${
                  isSelected ? 'kb-key-selected' : ''
                }`}
                style={{
                  left,
                  top,
                  width: w,
                  height: h,
                  ['--led-color' as string]: hex,
                  ['--led-opacity' as string]: isLit ? opacity : 0.12,
                }}
                onPointerDown={() => handlePointerDown(key)}
                onPointerEnter={() => handlePointerEnter(key)}
              >
                <span className="kb-key-glow" />
                <span className="kb-key-cap">
                  <span
                    className="kb-key-label"
                    style={{ color: isLit ? hex : '#8b95b0' }}
                  >
                    {key.label}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
