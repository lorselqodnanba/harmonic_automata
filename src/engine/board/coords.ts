export type EdgeMode = 'clamp' | 'wrap';

/**
 * Normalizes an out-of-bounds coordinate against the current board size
 * based on the selected edge handling mode.
 */
export function resolveCoordinate(
  r: number,
  c: number,
  rows: number,
  cols: number,
  edgeMode: EdgeMode
): [number, number] | null {
  if (edgeMode === 'clamp') {
    if (r < 0 || r >= rows || c < 0 || c >= cols) {
      return null;
    }
    return [r, c];
  }

  // Wrap Mode
  // JavaScript modulo on negative numbers returns negative (-1 % 5 = -1).
  // Need to normalize to generic proper modulo.
  const wr = ((r % rows) + rows) % rows;
  const wc = ((c % cols) + cols) % cols;

  return [wr, wc];
}
