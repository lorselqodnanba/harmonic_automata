import { EdgeMode, resolveCoordinate } from '../board/coords';
import { ComponentRecord } from './types';

const NEIGHBOR_OFFSETS = [
  [-1, -1], [-1, 0], [-1, 1],
  [ 0, -1],          [ 0, 1],
  [ 1, -1], [ 1, 0], [ 1, 1]
];

function coordToKey(r: number, c: number): string {
  return `${r},${c}`;
}

export function detectComponents(
  cells: boolean[][],
  edgeMode: EdgeMode,
  currentGeneration: number
): ComponentRecord[] {
  const rows = cells.length;
  const cols = rows > 0 ? cells[0].length : 0;
  
  if (rows === 0 || cols === 0) return [];

  const visited = new Set<string>();
  const components: ComponentRecord[] = [];
  
  // We use a deterministic index to help sorting tie-breakers
  let tempIndex = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!cells[r][c]) continue; // Dead
      
      const key = coordToKey(r, c);
      if (visited.has(key)) continue; // Already grouped

      // Start a new BFS flood-fill for a component
      const componentCells = new Set<string>();
      const queue: Array<[number, number]> = [[r, c]];
      
      visited.add(key);
      componentCells.add(key);
      
      let sumR = 0;
      let sumC = 0;
      let minRow = r;
      let maxRow = r;
      let minCol = c;
      let maxCol = c;
      let size = 0;

      while(queue.length > 0) {
        const [currR, currC] = queue.shift()!;
        
        sumR += currR;
        sumC += currC;
        minRow = Math.min(minRow, currR);
        maxRow = Math.max(maxRow, currR);
        minCol = Math.min(minCol, currC);
        maxCol = Math.max(maxCol, currC);
        size++;

        // Check 8-neighbors
        for (const [rOff, cOff] of NEIGHBOR_OFFSETS) {
          const resolved = resolveCoordinate(currR + rOff, currC + cOff, rows, cols, edgeMode);
          if (resolved !== null) {
            const [nr, nc] = resolved;
            if (cells[nr][nc]) {
              const nKey = coordToKey(nr, nc);
              if (!visited.has(nKey)) {
                visited.add(nKey);
                componentCells.add(nKey);
                queue.push([nr, nc]);
              }
            }
          }
        }
      }

      const centroid = {
        row: sumR / size,
        col: sumC / size
      };
      
      const boundingBox = { minRow, maxRow, minCol, maxCol };
      
      // Compute absolute shape hash for period tracking
      const shapeHash = Array.from(componentCells).sort().join('|');
      
      const record: ComponentRecord = {
        id: `temp-${currentGeneration}-${tempIndex++}`,
        generationBorn: currentGeneration,
        ageInGenerations: 0,
        cells: componentCells,
        boundingBox,
        centroid,
        size,
        shapeHash,
        history: [],
        period: 0,
        stableGenerations: 0
      };
      
      components.push(record);
    }
  }

  // Deterministic sorting per spec: topmost row -> leftmost column -> larger size
  components.sort((a, b) => {
    if (a.boundingBox.minRow !== b.boundingBox.minRow) {
      return a.boundingBox.minRow - b.boundingBox.minRow;
    }
    if (a.boundingBox.minCol !== b.boundingBox.minCol) {
      return a.boundingBox.minCol - b.boundingBox.minCol;
    }
    return b.size - a.size;
  });

  // Re-id based on the deterministic sort so that index mapping is stable
  components.forEach((c, idx) => {
    c.id = `comp-${currentGeneration}-${idx}`;
  });

  return components;
}
