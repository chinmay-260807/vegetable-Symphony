
import { InstrumentType } from '../types';

class AudioService {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;

  async init() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.4, this.ctx.currentTime);
    this.masterGain.connect(this.ctx.destination);
    
    // Create a very simple "fake" reverb using an impulse response would be better, 
    // but for now we'll just use a clean signal chain.
  }

  playNote(type: InstrumentType, intensity: number) {
    if (!this.ctx || !this.masterGain) return;
    
    const now = this.ctx.currentTime;
    const g = this.ctx.createGain();
    g.connect(this.masterGain);

    const createOsc = (freq: number, oscType: OscillatorType, detune = 0) => {
      const osc = this.ctx!.createOscillator();
      osc.type = oscType;
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime(detune, now);
      osc.connect(g);
      return osc;
    };

    switch (type) {
      case 'Violin': {
        const baseFreq = 440 + (intensity * 220);
        const osc1 = createOsc(baseFreq, 'sawtooth');
        const osc2 = createOsc(baseFreq, 'sawtooth', 10);
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2000 + intensity * 3000, now);
        
        g.disconnect();
        g.connect(filter);
        filter.connect(this.masterGain);

        g.gain.setValueAtTime(0, now);
        g.gain.linearRampToValueAtTime(0.15 * intensity, now + 0.1);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.8);
        osc2.stop(now + 0.8);
        break;
      }
      case 'Tuba': {
        const baseFreq = 55 + (intensity * 30);
        const osc1 = createOsc(baseFreq, 'square');
        const osc2 = createOsc(baseFreq * 1.01, 'sawtooth');
        g.gain.setValueAtTime(0, now);
        g.gain.linearRampToValueAtTime(0.5 * intensity, now + 0.05);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 1.2);
        osc2.stop(now + 1.2);
        break;
      }
      case 'Flute': {
        const baseFreq = 880 + (intensity * 440);
        const osc = createOsc(baseFreq, 'sine');
        // Add vibrato
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        lfo.frequency.setValueAtTime(5, now);
        lfoGain.gain.setValueAtTime(10, now);
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        lfo.start(now);

        g.gain.setValueAtTime(0, now);
        g.gain.linearRampToValueAtTime(0.2 * intensity, now + 0.2);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
        osc.start(now);
        osc.stop(now + 1.0);
        lfo.stop(now + 1.0);
        break;
      }
      case 'Percussion': {
        const bufferSize = this.ctx.sampleRate * 0.3;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(3000 + intensity * 4000, now);
        noise.connect(filter);
        filter.connect(g);
        g.gain.setValueAtTime(0.6 * intensity, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        noise.start(now);
        noise.stop(now + 0.25);
        break;
      }
      case 'Piano': {
        const baseFreq = 261.63 * Math.pow(1.059, Math.floor(intensity * 12));
        const osc = createOsc(baseFreq, 'triangle');
        g.gain.setValueAtTime(0, now);
        g.gain.linearRampToValueAtTime(0.4 * intensity, now + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
        osc.start(now);
        osc.stop(now + 1.5);
        break;
      }
    }
  }

  playSurprise() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(100, now);
    osc.frequency.exponentialRampToValueAtTime(1200, now + 0.2);
    osc.frequency.exponentialRampToValueAtTime(400, now + 0.5);
    const g = this.ctx.createGain();
    g.connect(this.masterGain);
    osc.connect(g);
    g.gain.setValueAtTime(0.6, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    osc.start();
    osc.stop(now + 0.6);
  }
}

export const audioService = new AudioService();
