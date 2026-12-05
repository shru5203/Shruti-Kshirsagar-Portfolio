/**
 * Generative ambient night-valley soundscape routed through a low-pass filter
 * (for hover muffling) and master gain (for smooth mute/unmute fades).
 */
export class ValleyAudioStore {
  public isInitialized = false;
  private isMuted = true;

  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private lowpassFilter: BiquadFilterNode | null = null;
  private oscillators: OscillatorNode[] = [];
  private noiseSource: AudioBufferSourceNode | null = null;

  public initAudio(): void {
    if (this.isInitialized || typeof window === "undefined") return;
    this.isInitialized = true;
  }

  private ensureGraph(): void {
    if (this.ctx) return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    this.ctx = ctx;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 11000;
    filter.Q.value = 0.7;
    this.lowpassFilter = filter;

    const master = ctx.createGain();
    master.gain.value = 0;
    this.masterGain = master;

    filter.connect(master);
    master.connect(ctx.destination);

    // Warm regenerative pad chord (D2, A2, E3, F#3, A3)
    const freqs = [73.42, 110.0, 164.81, 185.0, 220.0];
    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = i < 2 ? "sine" : "triangle";
      osc.frequency.value = freq;
      osc.detune.value = (i % 2 === 0 ? 1 : -1) * (3 + i * 1.5);

      const voiceGain = ctx.createGain();
      voiceGain.gain.value = i === 0 ? 0.14 : 0.055;

      // Subtle slow breathing LFO on each voice
      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = 0.06 + i * 0.018;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.02;
      lfo.connect(lfoGain);
      lfoGain.connect(voiceGain.gain);
      lfo.start();

      osc.connect(voiceGain);
      voiceGain.connect(filter);
      osc.start();
      this.oscillators.push(osc, lfo);
    });

    // Soft nocturnal breeze noise bed
    const sampleRate = ctx.sampleRate;
    const buffer = ctx.createBuffer(1, sampleRate * 3, sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      data[i] = lastOut * 1.8;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const breezeFilter = ctx.createBiquadFilter();
    breezeFilter.type = "bandpass";
    breezeFilter.frequency.value = 420;
    breezeFilter.Q.value = 0.9;

    const breezeGain = ctx.createGain();
    breezeGain.gain.value = 0.12;

    noise.connect(breezeFilter);
    breezeFilter.connect(breezeGain);
    breezeGain.connect(filter);
    noise.start();
    this.noiseSource = noise;
  }

  public toggleMute(): boolean {
    this.ensureGraph();
    this.isMuted = !this.isMuted;

    if (this.ctx && this.masterGain) {
      if (this.ctx.state === "suspended") {
        void this.ctx.resume();
      }
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(
        this.isMuted ? 0 : 0.35,
        now + 0.65
      );
    }

    return this.isMuted;
  }

  public setHoverMuffled(muffled: boolean): void {
    if (!this.ctx || !this.lowpassFilter) return;
    const now = this.ctx.currentTime;
    this.lowpassFilter.frequency.cancelScheduledValues(now);
    this.lowpassFilter.frequency.setValueAtTime(
      this.lowpassFilter.frequency.value,
      now
    );
    this.lowpassFilter.frequency.exponentialRampToValueAtTime(
      muffled ? 320 : 11000,
      now + 0.75
    );
  }

  public dispose(): void {
    for (const osc of this.oscillators) {
      try {
        osc.stop();
      } catch {
        // Ignore already stopped oscillators
      }
    }
    this.oscillators = [];

    try {
      this.noiseSource?.stop();
    } catch {
      // Ignore already stopped noise buffer
    }
    this.noiseSource = null;

    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
