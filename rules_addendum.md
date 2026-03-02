# Harmonic Automata: Rules Addendum

This file tracks incremental spec additions and adjustments requested by the project owner that amend the Master Specification (`rules.md`).

## 1. Randomize Density Control
- The UI **MUST** allow the user to control the approximate percentage of the grid that is filled during a random initialization.
- The control **SHOULD** be a slider allowing a range between 10% and 90% density.
- This density preference **MUST** apply to both the discrete "Randomize" action and the "Random" seed application.

## 2. Oscillator Audio Dampening
- When a lifeform repeats indefinitely statically (e.g., blocks, beehives, loaves, boats, tubs), it **MUST** play notes for exactly five steps, decreasing in volume until it stops producing sound.
- When a lifeform oscillates (e.g., blinkers, toads, beacons, pulsars, pentadecathlons), it **MUST** play notes for $n \times 5$ steps, where $n$ is the number of stages (period) in its cycle, decreasing in volume to zero.
- This prevents aesthetically displeasing infinite repetition of identical audio sequences.

## 3. Playback Modes & Audio Enhancements
- **Playback Modes**: The settings **MUST** offer `full-grid`, `column`, and `row` modes.
  - `full-grid`: Plays the entire grid at once per step. A UI note should warn this works best with smaller grids or sparse lifeforms. BPM controls the speed of these full-grid steps (default 60 BPM).
  - `column`: Sweeps left-to-right (current behavior).
  - `row`: Sweeps top-to-bottom.
- **Audio Dampening Restriction**: The echoing delay and fading silence for repeating lifeforms **MUST ONLY** apply in `full-grid` mode. In `row` or `column` modes, repeating lifeforms do not fade out.
- **Settings Implementation**: BPM, reverb, and other audio settings planned for Phases 4/5 **MUST** be fully implemented and wired to the audio engine.
- **Beat Fillers**: For `row` and `column` modes, empty rows/columns **MUST** trigger a simple hi-hat. Longer stretches of emptiness **MUST** generate a drum fill (hi-hats for now, pending further spec).
- **Crash Fixes**: Resolve `setValueAtTime` non-finite float error in `StrudelController.playNote` caused by invalid pitch parsing or velocity inputs.

## 4. BPM Range & Playhead Visibility
- The **Tempo (BPM)** minimum **MUST** be reduced to **40 BPM** (previously 60) to accommodate the slower, meditative pacing that works well with `full-grid` mode on dense boards.
- In `full-grid` mode, **no column or row playhead highlight MUST appear** on the grid since there is no directional sweep. The highlight is column-sweep-specific and must be hidden unless the active mode is `column` or `row`.