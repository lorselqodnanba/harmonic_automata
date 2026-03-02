/**
 * Applies a dimensional resize to the board by center-copying overlapping regions.
 * New cells introduced by expanding bounds initialize as false (dead).
 */
export function resizeMatrix(
  oldCells: boolean[][],
  oldRows: number,
  oldCols: number,
  newRows: number,
  newCols: number
): boolean[][] {
  const newCells = Array.from({ length: newRows }, () =>
    Array(newCols).fill(false)
  );

  const rowOffset = Math.floor((newRows - oldRows) / 2);
  const colOffset = Math.floor((newCols - oldCols) / 2);

  for (let r = 0; r < oldRows; r++) {
    for (let c = 0; c < oldCols; c++) {
      if (oldCells[r][c]) {
        const nr = r + rowOffset;
        const nc = c + colOffset;
        if (nr >= 0 && nr < newRows && nc >= 0 && nc < newCols) {
          newCells[nr][nc] = true;
        }
      }
    }
  }

  return newCells;
}
