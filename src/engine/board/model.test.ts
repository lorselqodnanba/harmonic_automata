import { describe, it, expect } from 'vitest';
import { createEmptyBoard, resizeBoard, randomizeBoard } from './model';

describe('createEmptyBoard', () => {
  it('creates a board of the requested dimensions full of false', () => {
    const b = createEmptyBoard(2, 3);
    expect(b.length).toBe(2);
    expect(b[0].length).toBe(3);
    expect(b[1].length).toBe(3);
    expect(b[0][0]).toBe(false);
    expect(b[1][2]).toBe(false);
  });
});

describe('resizeBoard', () => {
  it('center-copies when shrinking', () => {
    const old = [
      [false, true, false],
      [true, true, true],
      [false, false, false],
    ];
    // Shrink from 3x3 to 1x1. Expected center is (1,1) which is `true`.
    const resized = resizeBoard(old, 1, 1);
    expect(resized.length).toBe(1);
    expect(resized[0].length).toBe(1);
    expect(resized[0][0]).toBe(true);
  });

  it('center-copies when growing', () => {
     const old = [
      [true]
    ];
    // Grow from 1x1 to 3x3. Center should be placed at (1,1).
    const resized = resizeBoard(old, 3, 3);
    expect(resized.length).toBe(3);
    expect(resized[0].length).toBe(3);

    expect(resized[1][1]).toBe(true);
    expect(resized[0][0]).toBe(false);
    expect(resized[2][2]).toBe(false);
  });

  it('handles asymmetric resizes gracefully', () => {
    const old = [
      [true, false],
      [false, true],
    ]; // 2x2
    const resized = resizeBoard(old, 4, 3);
    expect(resized.length).toBe(4);
    expect(resized[0].length).toBe(3);
    // newRows: 4, oldRows: 2 => rowOffset = Math.floor(2/2) = 1
    // newCols: 3, oldCols: 2 => colOffset = Math.floor(1/2) = 0
    // old[0][0] -> resized[1][0]
    // old[1][1] -> resized[2][1]
    expect(resized[1][0]).toBe(true);
    expect(resized[2][1]).toBe(true);
  });
});

describe('randomizeBoard', () => {
  it('returns a board of correct size', () => {
    const b = randomizeBoard(10, 10, 0.5);
    expect(b.length).toBe(10);
    expect(b[0].length).toBe(10);
  });
  // Testing true randomness is flaky, standard dimensions check is sufficient for sanity
});
