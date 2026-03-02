import { EdgeMode, resolveCoordinate } from '../board/coords';
import { createEmptyBoard } from '../board/model';

export interface GenerationDelta {
  nextCells: boolean[][];
  bornCells: Array<[number, number]>;
  survivingCells: Array<[number, number]>;
  deadCells: Array<[number, number]>;
}

const NEIGHBOR_OFFSETS = [
  [-1, -1], [-1, 0], [-1, 1],
  [ 0, -1],          [ 0, 1],
  [ 1, -1], [ 1, 0], [ 1, 1]
];

/**
 * Computes the next generation of the board according to standard Conway rules (B3/S23).
 * Uses explicit 8-neighbor adjacency and resolves edges via the provided edgeMode.
 */
export function advanceGeneration(
  currentCells: boolean[][],
  edgeMode: EdgeMode
): GenerationDelta {
  const rows = currentCells.length;
  const cols = rows > 0 ? currentCells[0].length : 0;
  
  const nextCells = createEmptyBoard(rows, cols);
  const bornCells: Array<[number, number]> = [];
  const survivingCells: Array<[number, number]> = [];
  const deadCells: Array<[number, number]> = [];

  if (rows === 0 || cols === 0) {
    return { nextCells, bornCells, survivingCells, deadCells };
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let liveNeighbors = 0;
      const isCurrentlyAlive = currentCells[r][c];

      // Count neighbors
      for (const [rOff, cOff] of NEIGHBOR_OFFSETS) {
        const resolved = resolveCoordinate(r + rOff, c + cOff, rows, cols, edgeMode);
        if (resolved !== null) {
          const [nr, nc] = resolved;
          if (currentCells[nr][nc]) {
            liveNeighbors++;
          }
        }
      }

      // Apply B3/S23 Rules
      let willBeAlive = false;
      if (isCurrentlyAlive && (liveNeighbors === 2 || liveNeighbors === 3)) {
        willBeAlive = true;
      } else if (!isCurrentlyAlive && liveNeighbors === 3) {
        willBeAlive = true;
      }

      nextCells[r][c] = willBeAlive;

      // Track deltas
      if (willBeAlive && !isCurrentlyAlive) {
        bornCells.push([r, c]);
      } else if (willBeAlive && isCurrentlyAlive) {
        survivingCells.push([r, c]);
      } else if (!willBeAlive && isCurrentlyAlive) {
        deadCells.push([r, c]);
      }
    }
  }

  return { nextCells, bornCells, survivingCells, deadCells };
}
