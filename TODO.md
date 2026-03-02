# Harmonic Automata Kanban Board

## Phase 1 (Current)
- [x] `ui_engineer`: Implement core board model state container.
- [x] `ui_engineer`: Implement grid rendering component in React.
- [x] `ui_engineer`: Implement click and drag cell editing logic.
- [x] `ui_engineer`: Implement board resize logic (with center-copy preservation).
- [x] `ui_engineer`: Implement seed application (Random, Glider, Blinker, Toad, Beacon, Pulsar).
- [ ] `ui_engineer`: Add density slider (10% - 90%) for Randomize action.

## Phase 2
- [x] `life_engineer`: Implement Game of Life engine rules (8-neighbor, B3/S23).
- [x] `life_engineer`: Implement generation tick logic computing `nextCells`, `bornCells`, `survivingCells`, `deadCells`.
- [x] `ui_engineer`: Implement manual "Step" transport logic to trigger a generation advance.

## Phase 3
- [x] `life_engineer`: Implement connected-component detection (BFS/flood fill).
- [x] `life_engineer`: Build component records (centroids, bounding boxes, size, etc.).
- [x] `life_engineer`: Define deterministic tie-breaker sorting for components.

## Phase 4
- [x] `audio_engineer` or `ui_engineer`: Implement transport scheduler and tick loop.
- [x] `ui_engineer`: Implement playhead sweeping logic based on BPM.
- [x] `audio_engineer` / `life_engineer`: Trigger generation advance when playhead wraps back to 0.

## Phase 5
- [x] `audio_engineer`: Implement 2x2 window scanner based on playhead position.
- [x] `audio_engineer`: Implement shape classifier for 2x2 windows.
- [x] `audio_engineer`: Map classifying shapes to base Minor Pentatonic tonal degrees.
- [x] `audio_engineer`: Build lightweight Strudel adapter for safe audio execution.
- [x] `audio_engineer`: Dispatch safe primary note events to Strudel.

## Phase 6
- [x] `life_engineer`: Implement predecessor scoring matrix (overlap + halo).
- [x] `life_engineer`: Implement identity reconciliation logic (split, merge, survival).
- [x] `life_engineer` / `audio_engineer`: Assign persistent instruments and calculate tonal-center inheritance on splits/merges.

## Phase 7
- [x] `audio_engineer`: Implement extinction chime pipeline for component death events.
- [x] `audio_engineer`: Add voice limiting and gain normalization.
- [x] `skeptic` / `ui_engineer`: Polish UI, error handling, and visual indicators.
- [x] `skeptic`: Perform rigorous invariant checks and diagnostics validation.

## Backlog / Review Needed
- [ ] `skeptic`: Review QA compliance for Phase 1 when complete.

## Second Draft
- [x] `life_engineer`: Implement component shape-hashing to detect period $n$ of static and oscillating lifeforms.
- [x] `audio_engineer`: Implement audio dampening formula decreasing volume to 0 over $n \times 5$ steps for stable oscillators.

## Third Draft
- [ ] `ui_engineer`: Add 'Playback Mode' selector (full-grid, column, row) to Settings with a warning note for full-grid.
- [ ] `ui_engineer`: Wire up BPM, Reverb, Note Length, and Palette audio settings to the store.
- [ ] `audio_engineer`: Implement `StrudelController` support for master reverb and note length.
- [ ] `audio_engineer`: Fix `setValueAtTime` non-finite float crash in `StrudelController.playNote`.
- [ ] `audio_engineer`: Update Transport Scheduler to support `row` sweeping and `full-grid` tick execution dependent on mode.
- [ ] `audio_engineer`: Ensure Oscillator Audio Dampening only applies when `playbackMode === 'full-grid'`.
- [ ] `audio_engineer`: For `row`/`column` mode, play a hi-hat generator on empty sweeps, and a drum fill variant for consecutive empty stretches.
