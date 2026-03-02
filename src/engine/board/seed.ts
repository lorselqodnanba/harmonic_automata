export type SeedType = 'random' | 'glider' | 'blinker' | 'toad' | 'beacon' | 'pulsar';

export interface SeedPattern {
  name: string;
  apply: (rows: number, cols: number) => boolean[][];
}

const createEmpty = (rows: number, cols: number): boolean[][] => 
  Array.from({ length: rows }, () => Array(cols).fill(false));

const placePattern = (
  base: boolean[][], 
  pattern: number[][], // array of [r, c] relative to center
  centerR: number, 
  centerC: number,
  rows: number,
  cols: number
) => {
  for (const [rOff, cOff] of pattern) {
    const r = centerR + rOff;
    const c = centerC + cOff;
    if (r >= 0 && r < rows && c >= 0 && c < cols) {
      base[r][c] = true;
    }
  }
};

export const Seeds: Record<string, SeedPattern> = {
  random: {
    name: 'Random',
    apply: (rows, cols) => {
      const cells = createEmpty(rows, cols);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          cells[r][c] = Math.random() > 0.7; // ~30% density
        }
      }
      return cells;
    },
  },
  glider: {
    name: 'Glider',
    apply: (rows, cols) => {
      const cells = createEmpty(rows, cols);
      // Place glider slightly top-left of center
      const cr = Math.floor(rows / 2) - 2;
      const cc = Math.floor(cols / 2) - 2;
      placePattern(cells, [[-1, 0], [0, 1], [1, -1], [1, 0], [1, 1]], cr, cc, rows, cols);
      return cells;
    },
  },
  blinker: {
    name: 'Blinker',
    apply: (rows, cols) => {
      const cells = createEmpty(rows, cols);
      const cr = Math.floor(rows / 2);
      const cc = Math.floor(cols / 2);
      placePattern(cells, [[0, -1], [0, 0], [0, 1]], cr, cc, rows, cols);
      return cells;
    },
  },
  toad: {
    name: 'Toad',
    apply: (rows, cols) => {
      const cells = createEmpty(rows, cols);
      const cr = Math.floor(rows / 2);
      const cc = Math.floor(cols / 2);
      placePattern(cells, [[0, 0], [0, 1], [0, 2], [1, -1], [1, 0], [1, 1]], cr, cc, rows, cols);
      return cells;
    },
  },
  beacon: {
    name: 'Beacon',
    apply: (rows, cols) => {
      const cells = createEmpty(rows, cols);
      const cr = Math.floor(rows / 2);
      const cc = Math.floor(cols / 2);
      placePattern(cells, [[-1, -1], [-1, 0], [0, -1], [0, 0], [1, 1], [1, 2], [2, 1], [2, 2]], cr, cc, rows, cols);
      return cells;
    },
  },
  pulsar: {
    name: 'Pulsar',
    apply: (rows, cols) => {
      const cells = createEmpty(rows, cols);
      const cr = Math.floor(rows / 2);
      const cc = Math.floor(cols / 2);
      
      const quadrant = [
        [2, 1], [3, 1], [4, 1], [1, 2], [1, 3], [1, 4],
        [2, 6], [3, 6], [4, 6], [6, 2], [6, 3], [6, 4]
      ];
      
      const full = [
        ...quadrant.map(([r, c]) => [r, c]),
        ...quadrant.map(([r, c]) => [-r, c]),
        ...quadrant.map(([r, c]) => [r, -c]),
        ...quadrant.map(([r, c]) => [-r, -c])
      ];
      
      placePattern(cells, full, cr, cc, rows, cols);
      return cells;
    }
  }
};
