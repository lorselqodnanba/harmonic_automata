import { describe, it, expect } from 'vitest';
import { applySeedPattern, SEEDS } from './seeds';
import { createEmptyBoard } from './model';

describe('applySeedPattern', () => {
  it('stamps a seed in the center of the board', () => {
    // We expect the 1x3 blinker on a 5x5 board to appear at rows[2] cols[1..3]
    const board = createEmptyBoard(5, 5);
    const blinker = SEEDS['Blinker'];
    
    const nextBoard = applySeedPattern(board, blinker);
    
    expect(nextBoard[2][0]).toBe(false);
    expect(nextBoard[2][1]).toBe(true);
    expect(nextBoard[2][2]).toBe(true);
    expect(nextBoard[2][3]).toBe(true);
    expect(nextBoard[2][4]).toBe(false);
  });
});
