export type AudioSourceType = 'mic' | 'system';

class AudioVisualizerService {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private stream: MediaStream | null = null;
  private dataArray: Uint8Array<ArrayBuffer> = new Uint8Array(32);
  private active = false;

  isActive(): boolean {
    return this.active;
  }

  async start(source: AudioSourceType): Promise<void> {
    this.stop();

    if (source === 'mic') {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } else {
      // Capture Tab / System audio via browser share dialog
      this.stream = await navigator.mediaDevices.getDisplayMedia({
        video: true, // required by Chrome to show audio share option
        audio: true,
      });
      // Stop video track immediately, we only need audio
      this.stream.getVideoTracks().forEach((t) => t.stop());
      if (this.stream.getAudioTracks().length === 0) {
        this.stop();
        throw new Error('Bạn chưa tích chọn "Share audio / Chia sẻ âm thanh"!');
      }
    }

    this.ctx = new AudioContext();
    const src = this.ctx.createMediaStreamSource(this.stream);
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 64;
    this.analyser.smoothingTimeConstant = 0.72;
    src.connect(this.analyser);

    this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    this.active = true;
  }

  getBands(): Uint8Array {
    if (!this.active || !this.analyser) {
      return this.dataArray;
    }
    this.analyser.getByteFrequencyData(this.dataArray);
    return this.dataArray;
  }

  stop(): void {
    this.active = false;
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.analyser = null;
    this.dataArray.fill(0);
  }
}

export const audioService = new AudioVisualizerService();

