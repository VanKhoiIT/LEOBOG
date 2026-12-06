import { HI75C_LAYOUT } from '../data/layout';
import { applyBrightness, hexToRgb } from '../utils/effects';

export type TransportMode = 'wired-06' | 'dongle-13' | 'unknown';

export interface HidDeviceInfo {
  productName: string;
  vendorId: string;
  productId: string;
  transport: TransportMode;
  usagePages: string[];
  featureReportIds: string[];
  outputReportIds: string[];
  framesSent: number;
  lastError: string | null;
}

const KNOWN_FILTERS: HIDDeviceFilter[] = [
  { vendorId: 0x258a, productId: 0x010c, usagePage: 0xff00 },
  { vendorId: 0x258a, productId: 0x010c },
  { vendorId: 0x3554, productId: 0xfa09, usagePage: 0xff00 },
  { vendorId: 0x3554, productId: 0xfa09 },
];

// Wired 0x258A:0x010C (SinoWealth / LEOBOG / AULA)
const WIRED_REPORT_ID = 0x06;
const WIRED_PAYLOAD_SIZE = 519; // 520 total including reportId 0x06
const WIRED_CMD_DIRECT = 0x08;
const WIRED_CMD_PLANAR = 0x06;
const WIRED_LED_BUFFER_KEYS = 0x7a; // 122

// 2.4GHz Dongle 0x3554:0xFA09
const DONGLE_REPORT_ID = 0x13;
const DONGLE_CMD_LIVE_RGB = 0x88;
const DONGLE_DATA_SIZE = 14;

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

class LeobogHidService {
  private device: HIDDevice | null = null;
  private transport: TransportMode = 'unknown';
  private isSending = false;
  private lastSentAt = 0;
  private framesSent = 0;
  private lastError: string | null = null;
  private wiredMode: 'direct' | 'planar' = 'direct';

  isSupported(): boolean {
    return typeof navigator !== 'undefined' && 'hid' in navigator;
  }

  setWiredMode(mode: 'direct' | 'planar') {
    this.wiredMode = mode;
  }

  getWiredMode(): 'direct' | 'planar' {
    return this.wiredMode;
  }

  getDeviceInfo(): HidDeviceInfo | null {
    if (!this.device) return null;
    const usagePages = new Set<string>();
    const featureIds = new Set<string>();
    const outputIds = new Set<string>();

    for (const col of this.device.collections) {
      if (col.usagePage !== undefined) {
        usagePages.add('0x' + col.usagePage.toString(16).toUpperCase());
      }
      for (const r of col.featureReports || []) {
        if (r.reportId !== undefined) {
          featureIds.add('0x' + r.reportId.toString(16).padStart(2, '0').toUpperCase());
        }
      }
      for (const r of col.outputReports || []) {
        if (r.reportId !== undefined) {
          outputIds.add('0x' + r.reportId.toString(16).padStart(2, '0').toUpperCase());
        }
      }
    }

    return {
      productName: this.device.productName || 'LEOBOG Hi75C Pro',
      vendorId: '0x' + this.device.vendorId.toString(16).padStart(4, '0').toUpperCase(),
      productId: '0x' + this.device.productId.toString(16).padStart(4, '0').toUpperCase(),
      transport: this.transport,
      usagePages: Array.from(usagePages),
      featureReportIds: Array.from(featureIds),
      outputReportIds: Array.from(outputIds),
      framesSent: this.framesSent,
      lastError: this.lastError,
    };
  }

  isConnected(): boolean {
    return !!this.device && this.device.opened;
  }

  private hasFeatureReport(dev: HIDDevice, reportId: number): boolean {
    return dev.collections.some((c) =>
      (c.featureReports || []).some((r) => r.reportId === reportId)
    );
  }

  private hasOutputReport(dev: HIDDevice, reportId: number): boolean {
    return dev.collections.some((c) =>
      (c.outputReports || []).some((r) => r.reportId === reportId)
    );
  }

  async connect(showAllDevices = false): Promise<HidDeviceInfo> {
    if (!this.isSupported()) {
      throw new Error('Trình duyệt không hỗ trợ WebHID. Vui lòng dùng Chrome, Edge hoặc Brave.');
    }

    const devices = await navigator.hid.requestDevice({
      filters: showAllDevices ? [] : KNOWN_FILTERS,
    });

    if (!devices || devices.length === 0) {
      throw new Error('Chưa chọn thiết bị nào.');
    }

    // Prefer device exposing Feature Report 0x06 (Wired) or Output Report 0x13 (2.4GHz Dongle)
    const target =
      devices.find((d) => this.hasFeatureReport(d, WIRED_REPORT_ID)) ||
      devices.find((d) => this.hasOutputReport(d, DONGLE_REPORT_ID)) ||
      devices.find((d) => d.collections.some((c) => (c.usagePage ?? 0) >= 0xff00)) ||
      devices[0];

    if (!target.opened) {
      await target.open();
    }

    this.device = target;
    this.framesSent = 0;
    this.lastError = null;

    if (this.hasFeatureReport(target, WIRED_REPORT_ID)) {
      this.transport = 'wired-06';
      await this.enableWiredDirectMode();
    } else if (this.hasOutputReport(target, DONGLE_REPORT_ID)) {
      this.transport = 'dongle-13';
    } else if (target.vendorId === 0x258a) {
      this.transport = 'wired-06';
      this.lastError =
        'Cổng HID bạn vừa chọn không có Report 0x06. Hãy ngắt kết nối và chọn dòng thiết bị LEOBOG khác trong danh sách Chrome!';
    } else {
      this.transport = 'unknown';
      this.lastError = 'Không tìm thấy Report 0x06 (Wired) hoặc 0x13 (2.4G) trên cổng HID này.';
    }

    return this.getDeviceInfo()!;
  }

  /**
   * Sends the SinoWealth / AULA / LEOBOG wired Direct Mode activation sequence:
   *   1. Report 0x39: [20 06 00 01 00] (param reset)
   *   2. Report 0x3C: [20 01 00]       (enable direct mode)
   *   3. Report 0x39: [20 06 01 01 00] (param confirm)
   */
  async enableWiredDirectMode(): Promise<void> {
    if (!this.device || !this.device.opened) return;
    try {
      if (this.hasFeatureReport(this.device, 0x39)) {
        await this.device.sendFeatureReport(0x39, new Uint8Array([0x20, 0x06, 0x00, 0x01, 0x00]));
        await sleep(10);
      }
      if (this.hasFeatureReport(this.device, 0x3c)) {
        await this.device.sendFeatureReport(0x3c, new Uint8Array([0x20, 0x01, 0x00]));
        await sleep(10);
      }
      if (this.hasFeatureReport(this.device, 0x39)) {
        await this.device.sendFeatureReport(0x39, new Uint8Array([0x20, 0x06, 0x01, 0x01, 0x00]));
        await sleep(10);
      }
    } catch {
      // Non-fatal on firmwares that don't require 0x39/0x3C
    }
  }

  async disconnect(): Promise<void> {
    if (this.device && this.device.opened) {
      await this.device.close();
    }
    this.device = null;
    this.transport = 'unknown';
    this.framesSent = 0;
    this.lastError = null;
  }

  async sendLedFrame(
    keyColors: Record<string, string>,
    brightness: number
  ): Promise<void> {
    if (!this.device || !this.device.opened || this.isSending) return;
    if (this.transport === 'unknown') return;

    const now = performance.now();
    const minInterval = this.transport === 'wired-06' && this.wiredMode === 'planar' ? 250 : 45;
    if (now - this.lastSentAt < minInterval) return;

    this.isSending = true;
    this.lastSentAt = now;

    try {
      if (this.transport === 'wired-06') {
        await this.sendWiredFrame(keyColors, brightness);
      } else if (this.transport === 'dongle-13') {
        await this.sendDongleFrame(keyColors, brightness);
      }
      this.framesSent++;
      this.lastError = null;
    } catch (err) {
      this.lastError = err instanceof Error ? err.message : String(err);
    } finally {
      this.isSending = false;
    }
  }

  /**
   * Wired 0x258A:0x010C — Feature Report 0x06 (519 bytes payload, 520 bytes total)
   */
  private async sendWiredFrame(
    keyColors: Record<string, string>,
    brightness: number
  ): Promise<void> {
    if (!this.device) return;
    const data = new Uint8Array(WIRED_PAYLOAD_SIZE);

    if (this.wiredMode === 'direct') {
      // CMD 0x08: interleaved RGB starting at byte 7 (packet byte 8)
      data[0] = WIRED_CMD_DIRECT; // 0x08
      data[3] = 0x01;
      data[5] = WIRED_LED_BUFFER_KEYS; // 0x7A (122)
      data[6] = 0x01;

      for (const k of HI75C_LAYOUT) {
        if (k.isKnob || k.ledIndex < 0) continue;
        const offset = 7 + k.ledIndex * 3;
        if (offset + 2 >= WIRED_PAYLOAD_SIZE) continue;
        const c = applyBrightness(hexToRgb(keyColors[k.id] || '#000000'), brightness);
        data[offset] = c.r;
        data[offset + 1] = c.g;
        data[offset + 2] = c.b;
      }
    } else {
      // CMD 0x06: planar RGB (R at 7, G at 133, B at 259)
      data[0] = WIRED_CMD_PLANAR; // 0x06
      data[3] = 0x01;
      data[5] = WIRED_LED_BUFFER_KEYS;
      data[6] = 0x01;

      for (const k of HI75C_LAYOUT) {
        if (k.isKnob || k.ledIndex < 0 || k.ledIndex >= WIRED_LED_BUFFER_KEYS) continue;
        const c = applyBrightness(hexToRgb(keyColors[k.id] || '#000000'), brightness);
        data[7 + k.ledIndex] = c.r;
        data[133 + k.ledIndex] = c.g;
        data[259 + k.ledIndex] = c.b;
      }
    }

    await this.device.sendFeatureReport(WIRED_REPORT_ID, data);
  }

  /**
   * 2.4GHz Dongle 0x3554:0xFA09 — Output Report 0x13 (19 bytes payload, 20 bytes total)
   */
  private async sendDongleFrame(
    keyColors: Record<string, string>,
    brightness: number
  ): Promise<void> {
    if (!this.device) return;

    const groups = new Map<string, { r: number; g: number; b: number; keys: number[] }>();
    for (const k of HI75C_LAYOUT) {
      if (k.isKnob || k.ledIndex < 0) continue;
      const c = applyBrightness(hexToRgb(keyColors[k.id] || '#000000'), brightness);
      const key = `${c.r},${c.g},${c.b}`;
      let g = groups.get(key);
      if (!g) {
        g = { r: c.r, g: c.g, b: c.b, keys: [] };
        groups.set(key, g);
      }
      g.keys.push(k.ledIndex);
    }

    const stream: number[] = [];
    for (const g of groups.values()) {
      stream.push(g.r, g.g, g.b, g.keys.length, ...g.keys);
    }

    const packetCount = Math.ceil(stream.length / DONGLE_DATA_SIZE);
    for (let seq = 0; seq < packetCount; seq++) {
      const offset = seq * DONGLE_DATA_SIZE;
      const validBytes = Math.min(DONGLE_DATA_SIZE, stream.length - offset);

      const data = new Uint8Array(19);
      data[0] = DONGLE_CMD_LIVE_RGB;
      data[1] = packetCount;
      data[2] = seq;
      data[3] = 0x10 | validBytes;

      for (let i = 0; i < validBytes; i++) {
        data[4 + i] = stream[offset + i];
      }

      let sum = DONGLE_REPORT_ID;
      for (let i = 0; i < 18; i++) sum += data[i];
      data[18] = sum & 0xff;

      await this.device.sendReport(DONGLE_REPORT_ID, data);
    }
  }
}

export const hidService = new LeobogHidService();
