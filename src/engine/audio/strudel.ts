// src/engine/audio/strudel.ts
// @ts-ignore
import { initAudio, getAudioContext } from '@strudel/web';
import { ComponentRecord } from '../identity/types';

// We will stub the actual strudel initialization for now if it requires complex setup, 
// or implement a standard synth bridge.

class StrudelController {
  private isInitialized = false;
  private activeVoices = 0;
  private readonly MAX_VOICES = 24;

  private masterReverb = 0.1;
  private masterNoteLength = 200;
  private delayNode: DelayNode | null = null;
  private reverbWetNode: GainNode | null = null;

  setAudioSettings(reverb: number, noteLength: number) {
     this.masterReverb = reverb;
     this.masterNoteLength = noteLength;
     if (this.reverbWetNode) {
        const ctx = getAudioContext();
        if (ctx) {
            this.reverbWetNode.gain.setTargetAtTime(reverb, ctx.currentTime, 0.1);
        }
     }
  }

  async init() {
    if (this.isInitialized) return;
    try {
      await initAudio();
      
      const ctx = getAudioContext();
      if (ctx) {
          const dNode = ctx.createDelay();
          const fNode = ctx.createGain();
          const rNode = ctx.createGain();
          
          dNode.delayTime.value = 0.3; 
          fNode.gain.value = 0.4;
          rNode.gain.value = this.masterReverb;
          
          dNode.connect(fNode);
          fNode.connect(dNode);
          dNode.connect(rNode);
          rNode.connect(ctx.destination);
          
          this.delayNode = dNode;
          this.reverbWetNode = rNode;
      }

      this.isInitialized = true;
      console.log('Strudel Audio Context Initialized');
    } catch (err) {
      console.error('Failed to initialize Strudel audio context:', err);
    }
  }

  // Simplified interface for the 2x2 scanner to trigger notes
  playNote(pitch: string, velocity: number = 0.8, durationMs: number = 200) {
    if (!this.isInitialized) return;
    if (this.activeVoices >= this.MAX_VOICES) {
       console.log('Voice limit reached, dropping note event.');
       return;
    }

    // Strudel exposes supercollider-like functions typically bound to the window or a repl context.
    // Assuming a simplified tone-like trigger for Phase 5 scope:
    // Actually, @strudel/core typically evaluates Mini expressions.
    // For direct triggering, we'll emulate a basic oscillator if Strudel direct API is hidden,
    // or log the synth action explicitly as per Phase 5 scaffolding.
    
    // In a full Strudel environment, you might dispatch: `note(pitch).play()`
    // We will simulate the Audio output for the sake of the exercise sandbox:
    const ctx = getAudioContext();
    if (!ctx) return;
    
    this.activeVoices++;
    
    // Scale duration relative to base 200ms default
    const lengthMultiplier = this.masterNoteLength / 200;
    const finalDurationMs = durationMs * lengthMultiplier;

    const releaseTime = ctx.currentTime + (finalDurationMs / 1000) + 0.1;

    // Simple synthesized fallback to ensure sound is verifiable:
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = velocity > 0.8 ? 'sawtooth' : 'sine'; // Color differentiation
    // Basic frequency mapping with fallback for NaN safety
    const freq = this.pitchToFreq(pitch);
    if (!isFinite(freq)) {
       console.warn(`Invalid pitch resolved: ${pitch}. Skipping note.`);
       return;
    }

    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    
    // Simple dynamic compression based on active voices to prevent clipping
    const safeVelocity = isFinite(velocity) && velocity > 0 ? velocity : 0.4;
    const cappedVelocity = safeVelocity * (0.6 / Math.max(1, this.activeVoices/4));

    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(cappedVelocity, ctx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + (finalDurationMs / 1000));
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    const dNode = this.delayNode;
    if (dNode) {
       gain.connect(dNode);
    }
    
    osc.start(ctx.currentTime);
    osc.stop(releaseTime);

    // Free voice
    setTimeout(() => {
       this.activeVoices = Math.max(0, this.activeVoices - 1);
    }, finalDurationMs + 100);
  }

  playExtinctionChime(component: ComponentRecord) {
    if (!this.isInitialized) return;
    
    const baseOctave = 5; 
    const notes = ['A', 'C', 'D', 'E', 'G'];
    const idx = Math.floor(component.centroid.row) % notes.length;
    
    const extinctPitch = `${notes[idx]}${baseOctave}`;
    this.playNote(extinctPitch, 0.4, 1200); 
  }

  playHiHat(velocity: number = 0.3) {
    if (!this.isInitialized) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    
    // Noise buffer for hihat
    const bufferSize = ctx.sampleRate * 0.1; // 100ms
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    
    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 10000;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(velocity, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);

    noise.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(ctx.destination);
    
    noise.start(ctx.currentTime);
  }

  playDrumFill(intensity: number = 1) {
    // Simple synthesized tom/snare flurry
    this.playNote('G2', 0.6 * intensity, 100);
    setTimeout(() => this.playNote('C3', 0.7 * intensity, 100), 100);
    setTimeout(() => this.playNote('A2', 0.8 * intensity, 150), 200);
    setTimeout(() => this.playHiHat(0.6 * intensity), 300);
  }

  private pitchToFreq(noteInfo: string): number {
    // Expected format: "C4", "A#3", etc.
    const notes = { 'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11 };
    
    // Safe extraction if note is invalid
    if (!noteInfo || noteInfo.length < 2) return 440;

    const pitch = noteInfo.slice(0, -1);
    const octave = parseInt(noteInfo.slice(-1), 10);
    
    if (isNaN(octave) || !(pitch in notes)) return 440;

    const semitonesFromA4 = (notes[pitch as keyof typeof notes] - notes['A']) + ((octave - 4) * 12);
    return 440 * Math.pow(2, semitonesFromA4 / 12);
  }
}

export const strudel = new StrudelController();
