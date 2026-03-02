import { describe, it, expect } from 'vitest';
import { resolveCoordinate } from './coords';

describe('resolveCoordinate (clamp)', () => {
  it('returns valid coordinates', () => {
    expect(resolveCoordinate(1, 1, 3, 3, 'clamp')).toEqual([1, 1]);
    expect(resolveCoordinate(0, 0, 3, 3, 'clamp')).toEqual([0, 0]);
    expect(resolveCoordinate(2, 2, 3, 3, 'clamp')).toEqual([2, 2]);
  });

  it('returns null for out of bounds coordinates', () => {
    expect(resolveCoordinate(-1, 0, 3, 3, 'clamp')).toBeNull();
    expect(resolveCoordinate(0, -1, 3, 3, 'clamp')).toBeNull();
    expect(resolveCoordinate(3, 0, 3, 3, 'clamp')).toBeNull();
    expect(resolveCoordinate(0, 3, 3, 3, 'clamp')).toBeNull();
  });
});

describe('resolveCoordinate (wrap)', () => {
  it('wraps positive overshoot correctly', () => {
    expect(resolveCoordinate(3, 3, 3, 3, 'wrap')).toEqual([0, 0]);
    expect(resolveCoordinate(4, 5, 3, 3, 'wrap')).toEqual([1, 2]);
  });

  it('wraps negative overshoot correctly', () => {
    expect(resolveCoordinate(-1, -1, 3, 3, 'wrap')).toEqual([2, 2]);
    expect(resolveCoordinate(-4, -5, 3, 3, 'wrap')).toEqual([2, 1]);
  });
});
