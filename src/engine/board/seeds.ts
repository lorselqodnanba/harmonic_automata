import { createEmptyBoard } from './model';

export type SeedName =
  | 'Clear'
  | 'Random'
  | 'Glider'
  | 'Blinker'
  | 'Toad'
  | 'Beacon'
  | 'Pulsar';

export interface SeedPattern {
  name: SeedName;
  pattern: boolean[][]; // Row-major matrix of the seed
}

/**
 * Pre-defined seeds.
 */
export const SEEDS: Record<string, SeedPattern> = {
  Glider: {
    name: 'Glider',
    pattern: [
      [false, true, false],
      [false, false, true],
      [true, true, true],
    ],
  },
  Blinker: {
    name: 'Blinker',
    pattern: [
      [true, true, true]
    ]
  },
  Toad: {
    name: 'Toad',
    pattern: [
      [false, true, true, true],
      [true, true, true, false]
    ]
  },
  Beacon: {
    name: 'Beacon',
    pattern: [
      [true, true, false, false],
      [true, true, false, false],
      [false, false, true, true],
      [false, false, true, true]
    ]
  },
  Pulsar: {
    name: 'Pulsar',
    pattern: [
      [false, false, true, true, true, false, false, false, true, true, true, false, false],
      [false, false, false, false, false, false, false, false, false, false, false, false, false],
      [true, false, false, false, false, true, false, true, false, false, false, false, true],
      [true, false, false, false, false, true, false, true, false, false, false, false, true],
      [true, false, false, false, false, true, false, true, false, false, false, false, true],
      [false, false, true, true, true, false, false, false, true, true, true, false, false],
      [false, false, false, false, false, false, false, false, false, false, false, false, false],
      [false, false, true, true, true, false, false, false, true, true, true, false, false],
      [true, false, false, false, false, true, false, true, false, false, false, false, true],
      [true, false, false, false, false, true, false, true, false, false, false, false, true],
      [true, false, false, false, false, true, false, true, false, false, false, false, true],
      [false, false, false, false, false, false, false, false, false, false, false, false, false],
      [false, false, true, true, true, false, false, false, true, true, true, false, false],
    ]
  }
};

/**
 * Applies a SeedPattern to a target board by center-stamping it.
 * Modifies and returns the board.
 */
export function applySeedPattern(
  board: boolean[][],
  seed: SeedPattern
): boolean[][] {
  const rows = board.length;
  const cols = rows > 0 ? board[0].length : 0;
  
  if (rows === 0 || cols === 0) return board;

  // Clear board first as per rules (Seed replacement is the default behavior)
  const newBoard = createEmptyBoard(rows, cols);

  const pattern = seed.pattern;
  const pRows = pattern.length;
  const pCols = pRows > 0 ? pattern[0].length : 0;

  const rOffset = Math.floor((rows - pRows) / 2);
  const cOffset = Math.floor((cols - pCols) / 2);

  for (let r = 0; r < pRows; r++) {
    const targetR = r + rOffset;
    if (targetR < 0 || targetR >= rows) continue;
    for (let c = 0; c < pCols; c++) {
      const targetC = c + cOffset;
      if (targetC < 0 || targetC >= cols) continue;
      
      newBoard[targetR][targetC] = pattern[r][c];
    }
  }

  return newBoard;
}
