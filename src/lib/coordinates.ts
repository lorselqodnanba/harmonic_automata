export type EdgeMode = 'clamp' | 'wrap';

/**
 * Resolves logical coordinates into physical board indices based on the edge mode.
 * In 'clamp' mode, out-of-bounds coordinates return null.
 * In 'wrap' mode, coordinates wrap toroidally via modulo arithmetic.
 */
export function resolveCoordinate(
  r: number,
  c: number,
  rows: number,
  cols: number,
  edgeMode: EdgeMode
): { r: number; c: number } | null {
  if (edgeMode === 'wrap') {
    return {
      r: (r % rows + rows) % rows,
      c: (c % cols + cols) % cols,
    };
  } else {
    // clamp mode
    if (r < 0 || r >= rows || c < 0 || c >= cols) {
      return null;
    }
    return { r, c };
  }
}
