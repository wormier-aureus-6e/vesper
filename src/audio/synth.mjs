/**
 * Zero-dependency Web Audio synthesizer for Vesper's plucked light-strings.
 * Produces crystalline glass-harp / chime tones routed through a procedural
 * stereo cathedral reverb and master dynamics compressor.
 */

export class HarmonicSynth {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.compressor = null;
    this.dryGain = null;
    this.wetGain = null;
    this.convolver = null;
    this.muted = false;
    this.activeVoices = 0;
    this.maxVoices = 28;
  }

  /**
   * Lazily initialize or resume the AudioContext on a user gesture.
   * @returns {Promise<boolean>}
   */
  async unlock() {
    if (typeof window === 'undefined') return false;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this._buildGraph();
    }
    if (this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch {
        return false;
      }
    }
    return this.ctx.state === 'running';
  }

  _buildGraph() {
    const ctx = this.ctx;
    this.compressor = ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -16;
    this.compressor.knee.value = 18;
    this.compressor.ratio.value = 4;
    this.compressor.attack.value = 0.005;
    this.compressor.release.value = 0.2;

    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.72;

    this.dryGain = ctx.createGain();
    this.dryGain.gain.value = 0.68;

    this.wetGain = ctx.createGain();
    this.wetGain.gain.value = 0.42;

    this.convolver = ctx.createConvolver();
    this.convolver.buffer = this._createReverbImpulse(2.2, 2.8);

    this.dryGain.connect(this.compressor);
    this.convolver.connect(this.wetGain);
    this.wetGain.connect(this.compressor);
    this.compressor.connect(this.master);
    this.master.connect(ctx.destination);
  }

  /**
   * Generate a smooth exponentially-decaying stereo noise impulse response.
   * @param {number} duration
   * @param {number} decay
   * @returns {AudioBuffer}
   */
  _createReverbImpulse(duration, decay) {
    const ctx = this.ctx;
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * duration);
    const impulse = ctx.createBuffer(2, length, rate);

    for (let ch = 0; ch < 2; ch += 1) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i += 1) {
        const t = i / length;
        const env = Math.pow(1 - t, decay) * Math.min(1, i / (rate * 0.015));
        const white = Math.random() * 2 - 1;
        // Soft one-pole low-pass for warm midnight tail
        lp = lp * 0.72 + white * 0.28;
        data[i] = lp * env;
      }
    }
    return impulse;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.72, this.ctx.currentTime, 0.03);
    }
  }

  isMuted() {
    return this.muted;
  }

  /**
   * Pluck a shimmering glass-chime voice.
   * @param {{ frequency: number, velocity?: number, pan?: number }} params
   */
  pluck({ frequency, velocity = 0.6, pan = 0 }) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    if (this.activeVoices >= this.maxVoices) return;
    if (!Number.isFinite(frequency) || frequency < 40 || frequency > 6000) return;

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const vel = Math.max(0.08, Math.min(1, velocity));
    const amp = 0.16 * vel;
    const duration = 1.65 + vel * 0.65;

    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(0.0001, now);
    voiceGain.gain.linearRampToValueAtTime(amp, now + 0.006);
    voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(11000, frequency * (4.5 + vel * 3)), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(400, frequency * 1.6), now + duration * 0.85);

    const oscFundamental = ctx.createOscillator();
    oscFundamental.type = 'sine';
    oscFundamental.frequency.setValueAtTime(frequency, now);

    const oscOctave = ctx.createOscillator();
    oscOctave.type = 'triangle';
    oscOctave.frequency.setValueAtTime(frequency * 2, now);
    const octaveGain = ctx.createGain();
    octaveGain.gain.setValueAtTime(0.28 * vel, now);
    octaveGain.gain.exponentialRampToValueAtTime(0.001, now + duration * 0.55);

    const oscBell = ctx.createOscillator();
    oscBell.type = 'sine';
    oscBell.frequency.setValueAtTime(frequency * 3.01, now);
    const bellGain = ctx.createGain();
    bellGain.gain.setValueAtTime(0.11 * vel, now);
    bellGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

    oscFundamental.connect(filter);
    oscOctave.connect(octaveGain);
    octaveGain.connect(filter);
    oscBell.connect(bellGain);
    bellGain.connect(filter);

    filter.connect(voiceGain);

    let outNode = voiceGain;
    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-0.9, Math.min(0.9, pan)), now);
      voiceGain.connect(panner);
      outNode = panner;
    }

    outNode.connect(this.dryGain);
    outNode.connect(this.convolver);

    this.activeVoices += 1;
    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      this.activeVoices = Math.max(0, this.activeVoices - 1);
      try {
        voiceGain.disconnect();
        outNode.disconnect();
      } catch {
        // Ignore already-disconnected nodes
      }
    };

    oscFundamental.onended = cleanup;

    oscFundamental.start(now);
    oscOctave.start(now);
    oscBell.start(now);

    const stopTime = now + duration + 0.04;
    oscFundamental.stop(stopTime);
    oscOctave.stop(stopTime);
    oscBell.stop(now + 0.42);
  }
}
