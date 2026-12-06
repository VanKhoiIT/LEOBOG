import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Usb,
  Play,
  Pause,
  Plus,
  Trash2,
  Copy,
  Download,
  Upload,
  Sparkles,
  Music,
  Mic,
  Volume2,
  Zap,
  Settings2,
  Layers,
  ListOrdered,
  ArrowUp,
  ArrowDown,
  Eye,
} from 'lucide-react';
import { KeyboardView } from './components/KeyboardView';
import {
  ALL_KEY_IDS,
  BORDER_KEY_IDS,
  HEART_KEY_IDS,
  HI75C_LAYOUT,
  domCodeToKeyId,
} from './data/layout';
import { SPECIAL_PALETTES } from './data/palettes';
import { audioService } from './services/audioService';
import { HidDeviceInfo, hidService } from './services/hidService';
import {
  BlinkPattern,
  EffectTab,
  HotEffectId,
  KeyPressEvent,
  MusicEffectId,
  SavedScenario,
  ScriptPlayMode,
  ScriptStep,
} from './types';
import {
  SCENARIO_TEMPLATES,
  computeHotEffectFrame,
  computeMusicEffectFrame,
  computeScriptFrame,
} from './utils/effects';

const QUICK_COLORS = [
  '#ff007f',
  '#ff4d4d',
  '#ff9f1c',
  '#ffe600',
  '#39ff14',
  '#00f0ff',
  '#3b82f6',
  '#a855f7',
  '#ffffff',
];

const INTERACTIVE_EFFECTS: { id: HotEffectId; icon: string; name: string; desc: string }[] = [
  { id: 'inter_ripple', icon: '💧', name: 'Sóng Lan (Tự Reset)', desc: 'Bấm phím lan sóng tròn, bấm tiếp tự reset vị trí mới' },
  { id: 'inter_crosshair', icon: '➕', name: 'Chữ Thập Laser', desc: 'Bắn tia laser ngang & dọc từ phím vừa bấm' },
  { id: 'inter_lightning', icon: '⚡', name: 'Sét Đánh Phím', desc: 'Phóng tia sét ngoằn ngoèo từ phím vừa gõ' },
  { id: 'inter_burst', icon: '✨', name: 'Vệt Sáng Gõ Phím', desc: 'Phím vừa gõ sáng rực rồi tắt dần êm mượt' },
];

const HOT_EFFECTS: { id: HotEffectId; icon: string; name: string; desc: string }[] = [
  { id: 'ecg_heart', icon: '💓', name: 'Nhịp Tim & Sét → Trái Tim', desc: 'Tia sét nhịp tim chạy qua rồi bùng hiện Trái Tim ❤' },
  { id: 'thunderstorm', icon: '🌩️', name: 'Bão Sấm Sét', desc: 'Mây tối kèm tia sét chớp sáng bất ngờ' },
  { id: 'aurora', icon: '🌌', name: 'Cực Quang', desc: 'Dải sáng Bắc Cực uốn lượn mềm mại' },
  { id: 'rainbow', icon: '🌈', name: 'Sóng Cầu Vồng', desc: 'Dải màu chuyển mượt toàn bàn phím' },
  { id: 'cyberpunk', icon: '⚡', name: 'Cyberpunk Neon', desc: 'Tia quét neon phong cách tương lai' },
  { id: 'ripple_center', icon: '🌊', name: 'Sóng Gợn Tâm', desc: 'Vòng sóng lan tỏa đều từ giữa phím' },
  { id: 'starlight', icon: '🌠', name: 'Sao Băng Lấp Lánh', desc: 'Các phím nhấp nháy như bầu trời sao' },
  { id: 'matrix', icon: '🟩', name: 'Mưa Matrix', desc: 'Dòng ánh sáng rơi dọc đầy ma mị' },
  { id: 'fire', icon: '🔥', name: 'Lửa Cháy', desc: 'Ngọn lửa rực cháy từ hàng dưới lên' },
  { id: 'snowfall', icon: '❄️', name: 'Tuyết Rơi', desc: 'Bông tuyết rơi nhẹ nhàng thư giãn' },
  { id: 'radar', icon: '📡', name: 'Quét Radar', desc: 'Tia sáng xoay tròn 360 độ' },
  { id: 'snake', icon: '🐍', name: 'Rắn Neon', desc: 'Dải sáng uốn lượn chạy khắp 81 phím' },
  { id: 'breathing', icon: '💨', name: 'Nhịp Thở', desc: 'Sáng dịu rồi tối dần thư giãn mắt' },
];

const BLINK_PATTERNS: { id: BlinkPattern; name: string }[] = [
  { id: 'pulse', name: 'Nhấp nháy mượt' },
  { id: 'strobe', name: 'Chớp tắt mạnh' },
  { id: 'double', name: 'Nháy đôi (2 nhịp)' },
  { id: 'triple', name: 'Nháy ba (3 nhịp)' },
  { id: 'alternate', name: 'Xen kẽ A / B' },
  { id: 'chase', name: 'Chạy đuổi (Chase)' },
  { id: 'pingpong', name: 'Chạy qua lại' },
  { id: 'fade_in', name: 'Sáng dần lên' },
  { id: 'fade_out', name: 'Tắt dần đi' },
  { id: 'sparkle', name: 'Lấp lánh ngẫu nhiên' },
  { id: 'solid', name: 'Sáng đứng yên' },
];

const MUSIC_EFFECTS: { id: MusicEffectId; icon: string; name: string; desc: string }[] = [
  { id: 'bars', icon: '📊', name: 'Cột Sóng Equalizer', desc: '15 cột tần số nhảy theo nhịp nhạc' },
  { id: 'peak_hold', icon: '🔝', name: 'Đỉnh Sóng Peak Hold', desc: 'Cột sóng kèm điểm đỉnh trắng rơi chậm' },
  { id: 'bass_ripple', icon: '💥', name: 'Bass Sóng Lan Tâm', desc: 'Tiếng bass càng mạnh sóng lan càng rộng' },
  { id: 'mirror', icon: '↔️', name: 'Sóng Đối Xứng Giữa', desc: 'Nhạc bung đều từ giữa ra 2 bên' },
  { id: 'bass_flash', icon: '⚡', name: 'Chớp Nhịp Bass', desc: 'Toàn phím chớp bùng theo từng cú kick' },
  { id: 'audio_matrix', icon: '🌌', name: 'Mưa Âm Thanh', desc: 'Hạt sáng rơi nhanh theo độ lớn bản nhạc' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<EffectTab>('effects');
  const [brightness, setBrightness] = useState(95);
  const [speed, setSpeed] = useState(55);
  const [isPlaying, setIsPlaying] = useState(true);

  // Color system (applies cleanly to Effects & Music & Palette-enabled Script Steps)
  const [colorSource, setColorSource] = useState<'palette' | 'single' | 'custom3'>('palette');
  const [paletteId, setPaletteId] = useState<string>('cyberpunk');
  const [singleColor, setSingleColor] = useState<string>('#ff007f');
  const [custom3, setCustom3] = useState<[string, string, string]>([
    '#ff007f',
    '#7b2cbf',
    '#00f0ff',
  ]);

  const activePaletteColors = useMemo(() => {
    if (colorSource === 'single') return [singleColor];
    if (colorSource === 'custom3') return custom3;
    return SPECIAL_PALETTES.find((p) => p.id === paletteId)?.colors || SPECIAL_PALETTES[0].colors;
  }, [colorSource, paletteId, singleColor, custom3]);

  // WebHID
  const [deviceInfo, setDeviceInfo] = useState<HidDeviceInfo | null>(null);
  const [hidError, setHidError] = useState<string | null>(null);
  const [wiredMode, setWiredMode] = useState<'direct' | 'planar'>('direct');
  const [showHidDiag, setShowHidDiag] = useState(false);

  // Menu 1: Effects (Hot + Interactive)
  const [hotEffectId, setHotEffectId] = useState<HotEffectId>('ecg_heart');
  const lastPressRef = useRef<KeyPressEvent | null>(null);
  const pressHistoryRef = useRef<KeyPressEvent[]>([]);

  // Menu 2: Custom Script Builder
  const [playMode, setPlayMode] = useState<ScriptPlayMode>(SCENARIO_TEMPLATES[0].playMode);
  const [steps, setSteps] = useState<ScriptStep[]>(SCENARIO_TEMPLATES[0].steps);
  const [selectedStepIdx, setSelectedStepIdx] = useState(0);
  const [soloPreview, setSoloPreview] = useState(false);
  const [runningStepIdx, setRunningStepIdx] = useState(0);

  // Menu 3: Music Visualizer
  const [musicEffectId, setMusicEffectId] = useState<MusicEffectId>('peak_hold');
  const [musicActive, setMusicActive] = useState(false);
  const [musicSensitivity, setMusicSensitivity] = useState(65);
  const [musicError, setMusicError] = useState<string | null>(null);

  // Rendered key colors
  const [keyColors, setKeyColors] = useState<Record<string, string>>({});
  const startTimeRef = useRef<number>(performance.now());
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isInteractiveEffect = hotEffectId.startsWith('inter_');
  const currentStep = steps[selectedStepIdx] || steps[0];

  const selectedScriptKeySet = useMemo(() => {
    if (activeTab !== 'script' || !currentStep) return undefined;
    return new Set(currentStep.keys);
  }, [activeTab, currentStep]);

  // Trigger interactive key press (from real keyboard OR mouse click on virtual keyboard)
  const triggerKeyPress = useCallback((keyId: string) => {
    const keyDef = HI75C_LAYOUT.find((k) => k.id === keyId);
    if (!keyDef || keyDef.isKnob) return;
    const nowSec = (performance.now() - startTimeRef.current) / 1000;
    const ev: KeyPressEvent = {
      keyId: keyDef.id,
      x: keyDef.x + keyDef.w / 2,
      y: keyDef.y + 0.5,
      timeSec: nowSec,
    };
    // Reset previous wave immediately for ripple/crosshair/lightning!
    lastPressRef.current = ev;
    pressHistoryRef.current = [
      ...pressHistoryRef.current.filter((p) => nowSec - p.timeSec < 3),
      ev,
    ];
  }, []);

  // Listen to real physical keyboard presses for Interactive Effects
  useEffect(() => {
    if (activeTab !== 'effects' || !isInteractiveEffect) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      const keyId = domCodeToKeyId(e.code);
      if (keyId) triggerKeyPress(keyId);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, isInteractiveEffect, triggerKeyPress]);

  // Main animation & WebHID loop
  useEffect(() => {
    let rafId = 0;

    const tick = (now: number) => {
      const elapsedSec = (now - startTimeRef.current) / 1000;
      let nextColors: Record<string, string> = {};

      if (activeTab === 'effects') {
        nextColors = computeHotEffectFrame(
          hotEffectId,
          isPlaying ? elapsedSec : 0,
          speed,
          activePaletteColors,
          lastPressRef.current,
          pressHistoryRef.current
        );
      } else if (activeTab === 'script') {
        const res = computeScriptFrame(
          steps,
          playMode,
          isPlaying ? elapsedSec : 0,
          activePaletteColors,
          soloPreview ? selectedStepIdx : null
        );
        nextColors = res.colors;
        if (res.activeStepIdx !== runningStepIdx) {
          setRunningStepIdx(res.activeStepIdx);
        }
      } else if (activeTab === 'music') {
        const bands = audioService.getBands();
        nextColors = computeMusicEffectFrame(
          musicEffectId,
          bands,
          elapsedSec,
          activePaletteColors,
          musicSensitivity
        );
      }

      setKeyColors(nextColors);
      if (hidService.isConnected()) {
        hidService.sendLedFrame(nextColors, brightness);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [
    activeTab,
    isPlaying,
    hotEffectId,
    speed,
    activePaletteColors,
    steps,
    playMode,
    soloPreview,
    selectedStepIdx,
    runningStepIdx,
    musicEffectId,
    musicSensitivity,
    brightness,
  ]);

  useEffect(() => {
    if (!deviceInfo) return;
    const id = setInterval(() => {
      const updated = hidService.getDeviceInfo();
      if (updated) setDeviceInfo({ ...updated });
    }, 600);
    return () => clearInterval(id);
  }, [!!deviceInfo]);

  useEffect(() => {
    return () => audioService.stop();
  }, []);

  const handleConnectHid = async (showAll = false) => {
    setHidError(null);
    try {
      const info = await hidService.connect(showAll);
      setDeviceInfo(info);
    } catch (err) {
      setHidError(err instanceof Error ? err.message : 'Không thể kết nối bàn phím.');
    }
  };

  const handleDisconnectHid = async () => {
    await hidService.disconnect();
    setDeviceInfo(null);
  };

  // Click/drag handler on virtual keyboard
  const handleKeyInteract = (keyId: string) => {
    if (activeTab === 'effects' && isInteractiveEffect) {
      triggerKeyPress(keyId);
      return;
    }
    if (activeTab === 'script' && currentStep) {
      updateStep(selectedStepIdx, (s) => {
        const exists = s.keys.includes(keyId);
        return {
          ...s,
          keys: exists ? s.keys.filter((id) => id !== keyId) : [...s.keys, keyId],
        };
      });
    }
  };

  // Script Step CRUD helpers
  const updateStep = (idx: number, updater: (s: ScriptStep) => ScriptStep) => {
    setSteps((prev) => prev.map((s, i) => (i === idx ? updater(s) : s)));
  };

  const handleAddStep = () => {
    const newStep: ScriptStep = {
      id: 'step-' + Date.now(),
      name: `Thao tác ${steps.length + 1}`,
      keys: ['W', 'A', 'S', 'D'],
      pattern: 'pulse',
      durationSec: 2.0,
      speed: 55,
      colorMode: 'single',
      color: QUICK_COLORS[steps.length % QUICK_COLORS.length],
      bgColor: '#000000',
      bgDim: 0,
    };
    setSteps((prev) => [...prev, newStep]);
    setSelectedStepIdx(steps.length);
  };

  const handleDuplicateStep = (idx: number) => {
    const target = steps[idx];
    if (!target) return;
    const copy: ScriptStep = {
      ...target,
      id: 'step-' + Date.now(),
      name: `${target.name} (copy)`,
      keys: [...target.keys],
    };
    const next = [...steps];
    next.splice(idx + 1, 0, copy);
    setSteps(next);
    setSelectedStepIdx(idx + 1);
  };

  const handleDeleteStep = (idx: number) => {
    if (steps.length <= 1) return;
    setSteps((prev) => prev.filter((_, i) => i !== idx));
    setSelectedStepIdx((cur) => Math.max(0, Math.min(cur, steps.length - 2)));
  };

  const handleMoveStep = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= steps.length) return;
    const next = [...steps];
    [next[idx], next[target]] = [next[target], next[idx]];
    setSteps(next);
    setSelectedStepIdx(target);
  };

  const handleExportScenario = () => {
    const data: SavedScenario = {
      name: 'Hi75C-KichBan-LED',
      version: 3,
      playMode,
      steps,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hi75c-kich-ban-led.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportScenario = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as SavedScenario;
        if (parsed.steps?.length) {
          setSteps(parsed.steps);
          setPlayMode(parsed.playMode || 'sequence');
          setSelectedStepIdx(0);
          setActiveTab('script');
        }
      } catch {
        alert('File kịch bản không hợp lệ!');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleStartAudio = async (src: 'mic' | 'system') => {
    setMusicError(null);
    try {
      await audioService.start(src);
      setMusicActive(true);
    } catch (err) {
      setMusicError(err instanceof Error ? err.message : 'Không thể bật âm thanh.');
      setMusicActive(false);
    }
  };

  const handleStopAudio = () => {
    audioService.stop();
    setMusicActive(false);
  };

  return (
    <div className="app-shell">
      {/* Minimal Header */}
      <header className="topbar">
        <div className="brand">
          <div
            className="brand-dot"
            style={{
              background: `linear-gradient(135deg, ${activePaletteColors[0]}, ${
                activePaletteColors[activePaletteColors.length - 1]
              })`,
            }}
          />
          <div>
            <h1>LEOBOG Hi75C Pro</h1>
            <p>LED RGB Studio</p>
          </div>
        </div>

        {/* 3 Clean Primary Menus right in the header! */}
        <nav className="main-nav">
          <button
            className={`nav-pill ${activeTab === 'effects' ? 'nav-pill-active' : ''}`}
            onClick={() => setActiveTab('effects')}
          >
            <Sparkles size={15} /> Hiệu ứng
          </button>
          <button
            className={`nav-pill ${activeTab === 'script' ? 'nav-pill-active' : ''}`}
            onClick={() => setActiveTab('script')}
          >
            <Zap size={15} /> Custom Kịch Bản
          </button>
          <button
            className={`nav-pill ${activeTab === 'music' ? 'nav-pill-active' : ''}`}
            onClick={() => setActiveTab('music')}
          >
            <Music size={15} /> Nháy Theo Nhạc
          </button>
        </nav>

        <div className="topbar-actions">
          {deviceInfo ? (
            <>
              <button className="btn btn-connected" onClick={handleDisconnectHid} title="Bấm để ngắt kết nối">
                <Usb size={15} /> Đã kết nối
              </button>
              <button
                className={`btn btn-icon ${showHidDiag ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setShowHidDiag((v) => !v)}
                title="Cài đặt HID"
              >
                <Settings2 size={15} />
              </button>
            </>
          ) : (
            <button className="btn btn-primary" onClick={() => handleConnectHid(false)}>
              <Usb size={15} /> Kết nối phím
            </button>
          )}
        </div>
      </header>

      {hidError && <div className="banner banner-error">{hidError}</div>}

      {deviceInfo && (showHidDiag || deviceInfo.lastError) && (
        <div className={`banner ${deviceInfo.lastError ? 'banner-error' : 'banner-info'}`}>
          <div className="diag-row">
            <span>
              <strong>{deviceInfo.vendorId}:{deviceInfo.productId}</strong> • {deviceInfo.transport} • Đã gửi <strong>{deviceInfo.framesSent}</strong> frame
              {deviceInfo.lastError && <> — <strong>{deviceInfo.lastError}</strong></>}
            </span>
            {deviceInfo.transport === 'wired-06' && (
              <div className="connect-group">
                <button
                  className={`btn btn-sm ${wiredMode === 'direct' ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => {
                    setWiredMode('direct');
                    hidService.setWiredMode('direct');
                    hidService.enableWiredDirectMode();
                  }}
                >
                  Direct (0x08)
                </button>
                <button
                  className={`btn btn-sm ${wiredMode === 'planar' ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => {
                    setWiredMode('planar');
                    hidService.setWiredMode('planar');
                  }}
                >
                  Planar (0x06)
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Center Keyboard Stage */}
      <div
        className="stage-card"
        style={{
          ['--ambient-a' as string]: activePaletteColors[0],
          ['--ambient-b' as string]:
            activePaletteColors[activePaletteColors.length - 1],
        }}
      >
        <KeyboardView
          keyColors={keyColors}
          brightness={brightness}
          interactive={activeTab === 'script' || (activeTab === 'effects' && isInteractiveEffect)}
          selectedKeys={selectedScriptKeySet}
          onPaintKey={handleKeyInteract}
        />

        {/* Sleek Master Control Bar */}
        <div className="master-bar">
          <button
            className={`btn btn-sm ${isPlaying ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setIsPlaying((p) => !p)}
          >
            {isPlaying ? <Pause size={14} /> : <Play size={14} />}
            {isPlaying ? 'Đang chạy' : 'Tạm dừng'}
          </button>

          <label className="slider-control">
            <span>Độ sáng <strong>{brightness}%</strong></span>
            <input
              type="range"
              min={10}
              max={100}
              value={brightness}
              onChange={(e) => setBrightness(Number(e.target.value))}
            />
          </label>

          {activeTab === 'effects' && (
            <label className="slider-control">
              <span>Tốc độ <strong>{speed}%</strong></span>
              <input
                type="range"
                min={5}
                max={100}
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
              />
            </label>
          )}

          {activeTab === 'music' && (
            <label className="slider-control">
              <span>Độ nhạy nhạc <strong>{musicSensitivity}%</strong></span>
              <input
                type="range"
                min={10}
                max={100}
                value={musicSensitivity}
                onChange={(e) => setMusicSensitivity(Number(e.target.value))}
              />
            </label>
          )}

          {activeTab === 'effects' && isInteractiveEffect && (
            <span className="live-tip">💡 Gõ phím thật hoặc click phím trên hình để thử sóng!</span>
          )}
        </div>
      </div>

      {/* Compact Color Bar (for Effects & Music & Palette-enabled Steps) */}
      <div className="color-bar">
        <div className="color-bar-top">
          <span className="section-label">🎨 Màu sắc hiệu ứng:</span>
          <div className="segmented">
            <button
              className={colorSource === 'palette' ? 'seg-active' : ''}
              onClick={() => setColorSource('palette')}
            >
              Bộ màu đặc biệt
            </button>
            <button
              className={colorSource === 'single' ? 'seg-active' : ''}
              onClick={() => setColorSource('single')}
            >
              1 Màu tự chọn
            </button>
            <button
              className={colorSource === 'custom3' ? 'seg-active' : ''}
              onClick={() => setColorSource('custom3')}
            >
              Tự pha 3 màu
            </button>
          </div>
        </div>

        {colorSource === 'palette' && (
          <div className="palette-strip-row">
            {SPECIAL_PALETTES.map((pal) => (
              <button
                key={pal.id}
                className={`palette-chip ${paletteId === pal.id ? 'palette-chip-active' : ''}`}
                onClick={() => setPaletteId(pal.id)}
              >
                <span
                  className="palette-dot"
                  style={{ background: `linear-gradient(90deg, ${pal.colors.join(', ')})` }}
                />
                {pal.name}
              </button>
            ))}
          </div>
        )}

        {colorSource === 'single' && (
          <div className="color-row">
            <input
              type="color"
              value={singleColor}
              onChange={(e) => setSingleColor(e.target.value)}
            />
            {QUICK_COLORS.map((c) => (
              <button
                key={c}
                className={`swatch ${singleColor === c ? 'swatch-active' : ''}`}
                style={{ background: c }}
                onClick={() => setSingleColor(c)}
              />
            ))}
          </div>
        )}

        {colorSource === 'custom3' && (
          <div className="color-row">
            {custom3.map((c, i) => (
              <label key={i} className="grad-stop">
                <span>Màu {i + 1}</span>
                <input
                  type="color"
                  value={c}
                  onChange={(e) => {
                    const next = [...custom3] as [string, string, string];
                    next[i] = e.target.value;
                    setCustom3(next);
                  }}
                />
              </label>
            ))}
          </div>
        )}
      </div>

      {/* MENU 1: HIỆU ỨNG (TƯƠNG TÁC + HOT) */}
      {activeTab === 'effects' && (
        <section className="panel">
          <div className="group-block">
            <h2 className="group-title">👆 Hiệu ứng Tương Tác Khi Gõ Phím</h2>
            <div className="effects-grid">
              {INTERACTIVE_EFFECTS.map((ef) => (
                <button
                  key={ef.id}
                  className={`effect-card ${hotEffectId === ef.id ? 'effect-card-active' : ''}`}
                  onClick={() => setHotEffectId(ef.id)}
                >
                  <span className="effect-icon">{ef.icon}</span>
                  <div className="effect-meta">
                    <strong>{ef.name}</strong>
                    <span>{ef.desc}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="group-block">
            <h2 className="group-title">🔥 Hiệu ứng Hot Tự Chạy</h2>
            <div className="effects-grid">
              {HOT_EFFECTS.map((ef) => (
                <button
                  key={ef.id}
                  className={`effect-card ${hotEffectId === ef.id ? 'effect-card-active' : ''}`}
                  onClick={() => setHotEffectId(ef.id)}
                >
                  <span className="effect-icon">{ef.icon}</span>
                  <div className="effect-meta">
                    <strong>{ef.name}</strong>
                    <span>{ef.desc}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* MENU 2: CUSTOM KỊCH BẢN (GHÉP NHIỀU BƯỚC NHÁY) */}
      {activeTab === 'script' && currentStep && (
        <section className="panel">
          {/* Top Scenario Toolbar */}
          <div className="script-topbar">
            <div className="connect-group">
              <div className="segmented">
                <button
                  className={playMode === 'sequence' ? 'seg-active' : ''}
                  onClick={() => setPlayMode('sequence')}
                  title="Chạy lần lượt Bước 1 → Bước 2 → Bước 3..."
                >
                  <ListOrdered size={14} /> Chạy nối tiếp từng bước
                </button>
                <button
                  className={playMode === 'layer' ? 'seg-active' : ''}
                  onClick={() => setPlayMode('layer')}
                  title="Chạy tất cả các bước chồng lên nhau cùng lúc"
                >
                  <Layers size={14} /> Chạy chồng lớp cùng lúc
                </button>
              </div>
            </div>

            <div className="connect-group">
              <span className="muted">Mẫu nhanh:</span>
              {SCENARIO_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.name}
                  className="chip"
                  onClick={() => {
                    setPlayMode(tpl.playMode);
                    setSteps(tpl.steps.map((s) => ({ ...s, keys: [...s.keys] })));
                    setSelectedStepIdx(0);
                    setSoloPreview(false);
                  }}
                >
                  {tpl.name}
                </button>
              ))}
              <button className="btn btn-sm btn-ghost" onClick={handleExportScenario}>
                <Download size={14} /> Xuất
              </button>
              <button
                className="btn btn-sm btn-ghost"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={14} /> Nhập
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                style={{ display: 'none' }}
                onChange={handleImportScenario}
              />
            </div>
          </div>

          <div className="script-grid">
            {/* Left: Steps List */}
            <div className="steps-sidebar">
              <div className="steps-header">
                <strong>Danh sách thao tác ({steps.length})</strong>
                <button className="btn btn-sm btn-primary" onClick={handleAddStep}>
                  <Plus size={14} /> Thêm bước
                </button>
              </div>

              <div className="steps-list">
                {steps.map((step, idx) => {
                  const isEditing = idx === selectedStepIdx;
                  const isLive = playMode === 'sequence' && runningStepIdx === idx && !soloPreview;
                  return (
                    <div
                      key={step.id}
                      className={`step-item ${isEditing ? 'step-item-active' : ''}`}
                      onClick={() => setSelectedStepIdx(idx)}
                    >
                      <div className="step-item-main">
                        <span className={`step-dot ${isLive ? 'step-dot-live' : ''}`} />
                        <div className="step-info">
                          <strong>{step.name}</strong>
                          <span>
                            {BLINK_PATTERNS.find((p) => p.id === step.pattern)?.name} •{' '}
                            {step.keys.length} phím
                            {playMode === 'sequence' ? ` • ${step.durationSec}s` : ''}
                          </span>
                        </div>
                      </div>

                      <div className="step-btns" onClick={(e) => e.stopPropagation()}>
                        <button
                          className="mini-btn"
                          onClick={() => handleMoveStep(idx, -1)}
                          disabled={idx === 0}
                          title="Đưa lên"
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          className="mini-btn"
                          onClick={() => handleMoveStep(idx, 1)}
                          disabled={idx === steps.length - 1}
                          title="Đưa xuống"
                        >
                          <ArrowDown size={13} />
                        </button>
                        <button
                          className="mini-btn"
                          onClick={() => handleDuplicateStep(idx)}
                          title="Nhân đôi"
                        >
                          <Copy size={13} />
                        </button>
                        <button
                          className="mini-btn"
                          onClick={() => handleDeleteStep(idx)}
                          disabled={steps.length <= 1}
                          title="Xóa"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: Step Editor */}
            <div className="step-editor">
              <div className="editor-header">
                <input
                  type="text"
                  className="step-name-input"
                  value={currentStep.name}
                  onChange={(e) =>
                    updateStep(selectedStepIdx, (s) => ({ ...s, name: e.target.value }))
                  }
                />
                <button
                  className={`btn btn-sm ${soloPreview ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setSoloPreview((v) => !v)}
                >
                  <Eye size={14} /> {soloPreview ? 'Đang xem riêng bước này' : 'Xem riêng bước này'}
                </button>
              </div>

              {/* 1. Keys Selection */}
              <div className="field">
                <label>
                  1. Chọn phím cho bước này ({currentStep.keys.length} phím — click trực tiếp lên bàn phím ở trên):
                </label>
                <div className="quick-chips">
                  <button
                    className="chip"
                    onClick={() =>
                      updateStep(selectedStepIdx, (s) => ({
                        ...s,
                        keys: ['W', 'A', 'S', 'D', 'UP', 'DOWN', 'LEFT', 'RIGHT'],
                      }))
                    }
                  >
                    🎮 WASD + Mũi tên
                  </button>
                  <button
                    className="chip"
                    onClick={() =>
                      updateStep(selectedStepIdx, (s) => ({ ...s, keys: HEART_KEY_IDS }))
                    }
                  >
                    ❤ Trái Tim
                  </button>
                  <button
                    className="chip"
                    onClick={() =>
                      updateStep(selectedStepIdx, (s) => ({ ...s, keys: BORDER_KEY_IDS }))
                    }
                  >
                    🔲 Viền ngoài
                  </button>
                  <button
                    className="chip"
                    onClick={() =>
                      updateStep(selectedStepIdx, (s) => ({
                        ...s,
                        keys: ['L', 'O', 'V', 'E'],
                      }))
                    }
                  >
                    💖 Chữ LOVE
                  </button>
                  <button
                    className="chip"
                    onClick={() =>
                      updateStep(selectedStepIdx, (s) => ({ ...s, keys: ALL_KEY_IDS }))
                    }
                  >
                    ✨ Tất cả
                  </button>
                  <button
                    className="chip"
                    onClick={() =>
                      updateStep(selectedStepIdx, (s) => ({
                        ...s,
                        keys: ALL_KEY_IDS.filter((id) => !s.keys.includes(id)),
                      }))
                    }
                  >
                    🔄 Đảo ngược
                  </button>
                  <button
                    className="chip"
                    onClick={() => updateStep(selectedStepIdx, (s) => ({ ...s, keys: [] }))}
                  >
                    ✖ Bỏ chọn hết
                  </button>
                </div>
              </div>

              {/* 2. Blink Pattern */}
              <div className="field">
                <label>2. Kiểu hiệu ứng nháy (11 kiểu):</label>
                <div className="pattern-chips">
                  {BLINK_PATTERNS.map((p) => (
                    <button
                      key={p.id}
                      className={`pattern-pill ${
                        currentStep.pattern === p.id ? 'pattern-pill-active' : ''
                      }`}
                      onClick={() =>
                        updateStep(selectedStepIdx, (s) => ({ ...s, pattern: p.id }))
                      }
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Timing & Speed */}
              <div className="sliders-row">
                {playMode === 'sequence' && (
                  <label className="slider-control">
                    <span>Thời lượng: <strong>{currentStep.durationSec.toFixed(1)}s</strong></span>
                    <input
                      type="range"
                      min={0.5}
                      max={8}
                      step={0.1}
                      value={currentStep.durationSec}
                      onChange={(e) =>
                        updateStep(selectedStepIdx, (s) => ({
                          ...s,
                          durationSec: Number(e.target.value),
                        }))
                      }
                    />
                  </label>
                )}

                <label className="slider-control">
                  <span>Tốc độ nháy: <strong>{currentStep.speed}%</strong></span>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={currentStep.speed}
                    onChange={(e) =>
                      updateStep(selectedStepIdx, (s) => ({
                        ...s,
                        speed: Number(e.target.value),
                      }))
                    }
                  />
                </label>
              </div>

              {/* 4. Color */}
              <div className="field">
                <label>3. Màu sắc riêng của bước này:</label>
                <div className="color-row">
                  <div className="segmented">
                    <button
                      className={currentStep.colorMode === 'single' ? 'seg-active' : ''}
                      onClick={() =>
                        updateStep(selectedStepIdx, (s) => ({ ...s, colorMode: 'single' }))
                      }
                    >
                      1 Màu riêng
                    </button>
                    <button
                      className={currentStep.colorMode === 'palette' ? 'seg-active' : ''}
                      onClick={() =>
                        updateStep(selectedStepIdx, (s) => ({ ...s, colorMode: 'palette' }))
                      }
                    >
                      Bộ Màu Đặc Biệt
                    </button>
                  </div>

                  {currentStep.colorMode === 'single' && (
                    <>
                      <input
                        type="color"
                        value={currentStep.color}
                        onChange={(e) =>
                          updateStep(selectedStepIdx, (s) => ({ ...s, color: e.target.value }))
                        }
                      />
                      {QUICK_COLORS.map((c) => (
                        <button
                          key={c}
                          className={`swatch ${currentStep.color === c ? 'swatch-active' : ''}`}
                          style={{ background: c }}
                          onClick={() =>
                            updateStep(selectedStepIdx, (s) => ({ ...s, color: c }))
                          }
                        />
                      ))}
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* MENU 3: NHÁY THEO NHẠC (6 KIỂU) */}
      {activeTab === 'music' && (
        <section className="panel">
          <div className="music-topbar">
            <div className="connect-group">
              {!musicActive ? (
                <>
                  <button
                    className="btn btn-primary"
                    onClick={() => handleStartAudio('system')}
                  >
                    <Volume2 size={15} /> Bắt nhạc từ Tab / Máy tính
                  </button>
                  <button
                    className="btn btn-ghost"
                    onClick={() => handleStartAudio('mic')}
                  >
                    <Mic size={15} /> Bắt nhạc qua Microphone
                  </button>
                </>
              ) : (
                <button className="btn btn-danger" onClick={handleStopAudio}>
                  Dừng bắt nhạc
                </button>
              )}
            </div>
            <span className="muted">
              Chọn tab YouTube/Spotify và tích <strong>"Chia sẻ âm thanh tab"</strong> để đèn nhảy cực mượt!
            </span>
          </div>

          {musicError && <div className="banner banner-error">{musicError}</div>}

          <div className="effects-grid" style={{ marginTop: 14 }}>
            {MUSIC_EFFECTS.map((ef) => (
              <button
                key={ef.id}
                className={`effect-card ${musicEffectId === ef.id ? 'effect-card-active' : ''}`}
                onClick={() => setMusicEffectId(ef.id)}
              >
                <span className="effect-icon">{ef.icon}</span>
                <div className="effect-meta">
                  <strong>{ef.name}</strong>
                  <span>{ef.desc}</span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
