// src/engine/audio/scanner.ts
import { EdgeMode, resolveCoordinate } from '../board/coords';
import { strudel } from './strudel';
import { ComponentRecord } from '../identity/types';

// A minor pentatonic: A, C, D, E, G
// We'll map rows (Y-axis) to pitches. Top row (r=0) is the highest pitch.
const MINOR_PENTATONIC = ['A', 'C', 'D', 'E', 'G'];

/**
 * Calculates a pitch based on the row index.
 * The spec states Y-axis inverse (top is higher pitch).
 */
function getBasePitch(row: number, maxRows: number): string {
  // Invert the row so 0 is highest
  const inverted = (maxRows - 1) - row;
  
  // Map inverted row to the pentatonic scale spanning a few octaves
  // Let's say base octave is 2, covering up to octave 6
  const scaleLen = MINOR_PENTATONIC.length;
  const noteIndex = inverted % scaleLen;
  const octaveOffset = Math.floor(inverted / scaleLen);
  
  const octave = 2 + octaveOffset;
  const noteName = MINOR_PENTATONIC[noteIndex];
  
  return `${noteName}${octave}`;
}

/**
 * Scans a 2x2 window anchored at (r, c) (where r,c is top-left of the window)
 * and fires notes based on the shape of live cells within it.
 */
export function scanWindow(
  cells: boolean[][],
  r: number,
  c: number,
  edgeMode: EdgeMode,
  playbackMode: 'full-grid' | 'column' | 'row',
  cellToComponentMap?: Map<string, ComponentRecord>
): number {
  const rows = cells.length;
  const cols = rows > 0 ? cells[0].length : 0;
  
  if (rows === 0 || cols === 0) return 0;

  // Gather the 4 cells of the 2x2 window
  const windowCoords = [
    [r, c], [r, c + 1],
    [r + 1, c], [r + 1, c + 1]
  ];

  let aliveCount = 0;
  const aliveConfig = [false, false, false, false];

  for (let i = 0; i < 4; i++) {
    const [wr, wc] = windowCoords[i];
    const resolved = resolveCoordinate(wr, wc, rows, cols, edgeMode);
    if (resolved) {
      const [rr, rc] = resolved;
      if (cells[rr][rc]) {
        aliveCount++;
        aliveConfig[i] = true;
      }
    }
  }

  // Phase 5 Shape Classification Rules:
  if (aliveCount === 0) return 0;

  let dampenFactor = 1;
  if (playbackMode === 'full-grid' && cellToComponentMap) {
    for (let i = 0; i < 4; i++) {
      if (aliveConfig[i]) {
        const [wr, wc] = windowCoords[i];
        const resolved = resolveCoordinate(wr, wc, rows, cols, edgeMode);
        if (resolved) {
          const key = `${resolved[0]},${resolved[1]}`;
          const comp = cellToComponentMap.get(key);
          if (comp && comp.period > 0) {
            dampenFactor = Math.max(0, 1 - (comp.stableGenerations / (comp.period * 5)));
          }
        }
        break;
      }
    }
  }

  if (dampenFactor === 0) return 0;

  const basePitch = getBasePitch(r, rows);
  
  if (aliveCount === 1) {
    // Single cell -> Base pentatonic note, short duration, soft.
    strudel.playNote(basePitch, 0.4 * dampenFactor, 150);
  } else if (aliveCount === 2) {
    // 2 cells. Are they diagonal or adjacent?
    const isDiagonal = (aliveConfig[0] && aliveConfig[3]) || (aliveConfig[1] && aliveConfig[2]);
    if (isDiagonal) {
      // Color tone modifier! (velocity punch or waveform change)
      strudel.playNote(basePitch, 0.9 * dampenFactor, 200);
      strudel.playNote(getBasePitch(r + 2, rows), 0.6 * dampenFactor, 200); // Add a harmony
    } else {
      // Horizontal or vertical adjacent
      strudel.playNote(basePitch, 0.6 * dampenFactor, 300);
    }
  } else if (aliveCount === 3) {
    // 3 cells (L-shape). 
    strudel.playNote(basePitch, 0.7 * dampenFactor, 400);
    strudel.playNote(getBasePitch((r + 4) % rows, rows), 0.5 * dampenFactor, 400); // Interval
  } else if (aliveCount === 4) {
    // 2x2 Block. Dense, sustained chord.
    strudel.playNote(basePitch, 0.8 * dampenFactor, 600);
    strudel.playNote(getBasePitch((r + 2) % rows, rows), 0.6 * dampenFactor, 600);
    strudel.playNote(getBasePitch((r + 4) % rows, rows), 0.4 * dampenFactor, 600);
  }
  
  return 1;
}

/**
 * Sweeps down a specific column, checking all 2x2 windows that include this column.
 */
export function scanColumnForEvents(
  cells: boolean[][],
  col: number,
  edgeMode: EdgeMode,
  playing: boolean,
  playbackMode: 'full-grid' | 'column' | 'row',
  cellToComponentMap?: Map<string, ComponentRecord>
): number {
  if (!playing) return 0;
  const rows = cells.length;
  let events = 0;
  // Look at 2x2 windows where the top-left cell is at (r, col)
  for (let r = 0; r < rows; r++) {
    events += scanWindow(cells, r, col, edgeMode, playbackMode, cellToComponentMap);
  }
  return events;
}

export function scanRowForEvents(
  cells: boolean[][],
  row: number,
  edgeMode: EdgeMode,
  playing: boolean,
  playbackMode: 'full-grid' | 'column' | 'row',
  cellToComponentMap?: Map<string, ComponentRecord>
): number {
  if (!playing) return 0;
  const cols = cells.length > 0 ? cells[0].length : 0;
  let events = 0;
  for (let c = 0; c < cols; c++) {
    events += scanWindow(cells, row, c, edgeMode, playbackMode, cellToComponentMap);
  }
  return events;
}

export function scanFullGridForEvents(
  cells: boolean[][],
  edgeMode: EdgeMode,
  playing: boolean,
  playbackMode: 'full-grid' | 'column' | 'row',
  cellToComponentMap?: Map<string, ComponentRecord>
): number {
  if (!playing) return 0;
  const rows = cells.length;
  const cols = rows > 0 ? cells[0].length : 0;
  let events = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      events += scanWindow(cells, r, c, edgeMode, playbackMode, cellToComponentMap);
    }
  }
  return events;
}
