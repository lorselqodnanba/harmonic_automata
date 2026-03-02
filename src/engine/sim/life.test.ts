import { describe, it, expect } from 'vitest';
import { advanceGeneration } from './life';

describe('advanceGeneration (Conway Rules)', () => {
  it('correctly processes a stable block (2x2) under clamp', () => {
    const start = [
      [false, false, false, false],
      [false, true,  true,  false],
      [false, true,  true,  false],
      [false, false, false, false],
    ];

    const { nextCells, bornCells, survivingCells, deadCells } = advanceGeneration(start, 'clamp');
    
    expect(nextCells).toEqual(start); // A block does not change
    expect(bornCells.length).toBe(0);
    expect(deadCells.length).toBe(0);
    expect(survivingCells.length).toBe(4);
  });

  it('correctly oscillates a blinker (1x3) under clamp', () => {
    // Horizontal start
    const start = [
      [false, false, false],
      [true,  true,  true ],
      [false, false, false],
    ];

    // Should become vertical
    const expectedStep1 = [
      [false, true, false],
      [false, true, false],
      [false, true, false],
    ];

    const step1 = advanceGeneration(start, 'clamp');
    expect(step1.nextCells).toEqual(expectedStep1);
    expect(step1.bornCells).toEqual([[0,1], [2,1]]);
    expect(step1.deadCells).toEqual([[1,0], [1,2]]);
    expect(step1.survivingCells).toEqual([[1,1]]);

    // Should return to horizontal
    const step2 = advanceGeneration(step1.nextCells, 'clamp');
    expect(step2.nextCells).toEqual(start);
  });

  it('behaves differently at edges between clamp and wrap', () => {
    // A 3x3 board where the top row is full
    const start = [
      [true,  true,  true ],
      [false, false, false],
      [false, false, false],
    ];

    // CLAMP: The top row edge cells only have 1 neighbor. The middle one has 2.
    // Neighbors for [0,1] are [0,0]=T, [0,2]=T. Born cells below it.
    const clampRes = advanceGeneration(start, 'clamp');
    expect(clampRes.nextCells[0][0]).toBe(false); // Dies of underpop
    expect(clampRes.nextCells[0][1]).toBe(true);  // Survives with 2 neighbors
    expect(clampRes.nextCells[1][1]).toBe(true);  // Born with 3 neighbors ([0,0], [0,1], [0,2])

    // WRAP: The top row wraps around to the bottom row. 
    // They are next to each other horizontally via wrap too (e.g. 0,0 is neighbors with 0,2).
    const wrapRes = advanceGeneration(start, 'wrap');
    
    // In wrap, [0,0] has neighbors: [0,1]=T, [0,2]=T (wrap left).
    // Let's actually trace it. For [0,0]:
    // - Left: [0,2]=T
    // - Right: [0,1]=T
    // - Diagonal wrap: none of the others are alive.
    // So [0,0] has 2 neighbors. Survives!
    expect(wrapRes.nextCells[0][0]).toBe(true);
    // [2,1] gets born, because row 2 wraps up to see row 0.
    expect(wrapRes.nextCells[2][1]).toBe(true); 
  });
});
