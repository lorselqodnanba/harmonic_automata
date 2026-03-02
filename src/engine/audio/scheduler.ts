// src/engine/audio/scheduler.ts
export type TickCallback = (currentStep: number) => void;

class TransportScheduler {
  private timerId: number | null = null;
  private isRunning = false;
  private beatDurationMs = 0;
  private currentStep = 0;
  private maxSteps = 32;

  private tickCallback: TickCallback | null = null;

  start(
    bpm: number, 
    maxSteps: number, 
    onTick: TickCallback, 
    stepsPerBeat: number = 4
  ) {
    if (this.isRunning) return;

    this.maxSteps = maxSteps;
    this.tickCallback = onTick;
    this.updateBpm(bpm, stepsPerBeat);
    
    this.isRunning = true;
    this.scheduleNext();
  }

  stop() {
    this.isRunning = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  resetPlayhead() {
    this.currentStep = 0;
    // We don't deliberately fire the callback on manual reset unless desired.
    // The spec typically expects it to start at 0 when you press play.
  }

  updateBpm(bpm: number, stepsPerBeat: number = 4) {
    // 60,000 ms per minute. 
    // Divide by BPM to get ms per beat. 
    // Divide by stepsPerBeat (e.g. 4 for 16th notes) to get ms per step/column.
    this.beatDurationMs = (60000 / bpm) / stepsPerBeat;
  }

  private scheduleNext = () => {
    if (!this.isRunning) return;

    // Fire current tick
    if (this.tickCallback) {
      this.tickCallback(this.currentStep);
    }

    // Advance
    this.currentStep++;
    if (this.currentStep >= this.maxSteps) {
      this.currentStep = 0;
    }

    // Schedule next
    this.timerId = window.setTimeout(this.scheduleNext, this.beatDurationMs);
  };
}

export const scheduler = new TransportScheduler();
