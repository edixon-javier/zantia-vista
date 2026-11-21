/**
 * ZANTIA AMBIENT SOUND SYNTHESIZER
 * Zero-asset procedural Web Audio synthesizer supporting 4 circadian signatures:
 * - 'night' (Dormitas): Lush nighttime cricket chirps and soft ambient rain/breeze
 * - 'morning' (Armonitas / Turbomitas): Soft morning air + gentle harmonic crystal chime
 * - 'fizzy' (Spirubitas): Effervescent bubbling stream + light botanical hiss
 * - Tactile UI clicks
 */

export class AmbientSoundSynthesizer {
  /**
   * @param {{ mode?: 'night' | 'morning' | 'fizzy' }} [options]
   */
  constructor(options = {}) {
    this.ctx = null;
    this.isPlaying = false;
    this.masterGain = null;
    this.periodicTimer = null;
    this.noiseNode = null;
    this.mode = options.mode || 'night';
  }

  _initContext() {
    if (this.ctx) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    this.ctx = new AudioContext();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
    this.masterGain.connect(this.ctx.destination);
  }

  _createNoise() {
    if (!this.ctx) return null;
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.035;
      b6 = white * 0.115926;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    if (this.mode === 'morning') {
      // Brisa matutina suave y aire fresco
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(650, this.ctx.currentTime);
      filter.Q.setValueAtTime(0.7, this.ctx.currentTime);
      gain.gain.setValueAtTime(0.22, this.ctx.currentTime);
    } else if (this.mode === 'fizzy') {
      // Efervescencia suave post-almuerzo
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(1400, this.ctx.currentTime);
      gain.gain.setValueAtTime(0.18, this.ctx.currentTime);
    } else {
      // Lluvia nocturna y brisa
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, this.ctx.currentTime);
      gain.gain.setValueAtTime(0.35, this.ctx.currentTime);
    }

    whiteNoise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    whiteNoise.start(0);
    return whiteNoise;
  }

  _schedulePeriodicEvent() {
    if (!this.isPlaying || !this.ctx) return;
    const t = this.ctx.currentTime;

    if (this.mode === 'morning') {
      // Campana de cristal armónica (frecuencia 528 Hz de regeneración y 432 Hz)
      const freqs = [432, 528, 648, 864];
      const baseFreq = freqs[Math.floor(Math.random() * freqs.length)];
      const osc = this.ctx.createOscillator();
      const chimeGain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, t);

      chimeGain.gain.setValueAtTime(0.0001, t);
      chimeGain.gain.exponentialRampToValueAtTime(0.04, t + 0.03);
      chimeGain.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);

      osc.connect(chimeGain);
      chimeGain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 1.85);

      const nextDelay = 3200 + Math.random() * 3500;
      this.periodicTimer = setTimeout(() => this._schedulePeriodicEvent(), nextDelay);
    } else if (this.mode === 'fizzy') {
      // Micro-burbuja efervescente pop
      const osc = this.ctx.createOscillator();
      const popGain = this.ctx.createGain();
      const f = 1100 + Math.random() * 900;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 1.6, t + 0.06);

      popGain.gain.setValueAtTime(0.0001, t);
      popGain.gain.linearRampToValueAtTime(0.025, t + 0.015);
      popGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);

      osc.connect(popGain);
      popGain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.08);

      const nextDelay = 350 + Math.random() * 700;
      this.periodicTimer = setTimeout(() => this._schedulePeriodicEvent(), nextDelay);
    } else {
      // Grillo nocturno
      const osc = this.ctx.createOscillator();
      const chirpGain = this.ctx.createGain();
      const freq = 4600 + (Math.random() * 400);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      chirpGain.gain.setValueAtTime(0.0001, t);
      chirpGain.gain.exponentialRampToValueAtTime(0.045, t + 0.015);
      chirpGain.gain.exponentialRampToValueAtTime(0.002, t + 0.045);
      chirpGain.gain.exponentialRampToValueAtTime(0.05, t + 0.065);
      chirpGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);

      osc.connect(chirpGain);
      chirpGain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.12);

      const nextDelay = 1200 + Math.random() * 2400;
      this.periodicTimer = setTimeout(() => this._schedulePeriodicEvent(), nextDelay);
    }
  }

  toggle() {
    this._initContext();
    if (!this.ctx) return false;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    if (!this.isPlaying) {
      this.isPlaying = true;
      this.noiseNode = this._createNoise();
      this._schedulePeriodicEvent();

      const t = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(t);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, t);
      this.masterGain.gain.linearRampToValueAtTime(0.85, t + 1.2);
    } else {
      this.isPlaying = false;
      if (this.periodicTimer) clearTimeout(this.periodicTimer);

      const t = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(t);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, t);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, t + 0.8);

      setTimeout(() => {
        if (!this.isPlaying && this.noiseNode) {
          try { this.noiseNode.stop(); } catch (_) {}
          this.noiseNode = null;
        }
      }, 900);
    }

    return this.isPlaying;
  }

  playSoftClick() {
    try {
      this._initContext();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') this.ctx.resume();

      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420, t);
      osc.frequency.exponentialRampToValueAtTime(90, t + 0.04);

      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + 0.06);
    } catch (_) {}
  }
}
