/**
 * Returns an empty board matrix of dimensions rows x cols.
 */
export function createEmptyBoard(rows: number, cols: number): boolean[][] {
  const board = new Array(rows);
  for (let r = 0; r < rows; r++) {
    board[r] = new Array(cols).fill(false);
  }
  return board;
}

/**
 * Resizes the board, attempting to center-copy the previous board's overlapping content
 * into the new bounds to preserve existing drawn lifeforms.
 * Any cells outside the new bounds are clipped. Empty cells are filled as `false`.
 */
export function resizeBoard(
  oldCells: boolean[][],
  newRows: number,
  newCols: number
): boolean[][] {
  const oldRows = oldCells.length;
  const oldCols = oldRows > 0 ? oldCells[0].length : 0;

  if (oldRows === newRows && oldCols === newCols) {
    return oldCells; // No op
  }

  const newCells = createEmptyBoard(newRows, newCols);

  if (oldRows === 0 || oldCols === 0) {
    return newCells;
  }

  // Calculate top-left offsets for center copying
  const rowOffset = Math.floor((newRows - oldRows) / 2);
  const colOffset = Math.floor((newCols - oldCols) / 2);

  for (let r = 0; r < oldRows; r++) {
    const targetR = r + rowOffset;
    if (targetR < 0 || targetR >= newRows) continue;

    for (let c = 0; c < oldCols; c++) {
      const targetC = c + colOffset;
      if (targetC < 0 || targetC >= newCols) continue;

      newCells[targetR][targetC] = oldCells[r][c];
    }
  }

  return newCells;
}

/**
 * Returns a new board randomized with the specified population density.
 * Density should be a float between 0.0 and 1.0.
 */
export function randomizeBoard(
  rows: number,
  cols: number,
  density: number = 0.2
): boolean[][] {
  const board = createEmptyBoard(rows, cols);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      board[r][c] = Math.random() < density;
    }
  }
  return board;
}
