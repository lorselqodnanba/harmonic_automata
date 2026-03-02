import { describe, it, expect } from 'vitest';
import { detectComponents } from './components';

describe('detectComponents', () => {
  it('finds isolated components under clamp mode', () => {
    /*
      0: F T F F
      1: F T F F
      2: F F F F
      3: F F T T
    */
    const cells = [
      [false, true, false, false],
      [false, true, false, false],
      [false, false, false, false],
      [false, false, true, true],
    ];

    const comps = detectComponents(cells, 'clamp', 0);
    expect(comps.length).toBe(2);

    // Sorted topmost, leftmost, largest:
    // First should be the vertical line at [0,1], [1,1]
    expect(comps[0].size).toBe(2);
    expect(comps[0].boundingBox.minRow).toBe(0);
    expect(comps[0].boundingBox.maxRow).toBe(1);
    expect(comps[0].boundingBox.minCol).toBe(1);

    // Second should be the horizontal line at [3,2], [3,3]
    expect(comps[1].size).toBe(2);
    expect(comps[1].boundingBox.minRow).toBe(3);
  });

  it('merges wrap-around components under wrap mode', () => {
    /*
      0: T F F T  <-- connected via wrap
      1: F F F F
      2: F F F F
      3: T F F F  <-- connected to [0,0] via wrap
    */
    const cells = [
      [true, false, false, true],
      [false, false, false, false],
      [false, false, false, false],
      [true, false, false, false],
    ];

    const clampComps = detectComponents(cells, 'clamp', 0);
    expect(clampComps.length).toBe(3); // Isolated corners

    const wrapComps = detectComponents(cells, 'wrap', 0);
    expect(wrapComps.length).toBe(1); // They all touch via wrap
    expect(wrapComps[0].size).toBe(3);
    expect(wrapComps[0].cells.has('0,0')).toBe(true);
    expect(wrapComps[0].cells.has('0,3')).toBe(true);
    expect(wrapComps[0].cells.has('3,0')).toBe(true);
  });

  it('correctly calculates centroid', () => {
    const cells = [
      [false, false, false],
      [false, true, true],
      [false, true, true],
    ];
    // Block from [1,1] to [2,2]
    // sumRow = 1+1+2+2 = 6. avg = 6/4 = 1.5
    // sumCol = 1+2+1+2 = 6. avg = 6/4 = 1.5

    const comps = detectComponents(cells, 'clamp', 0);
    expect(comps[0].centroid.row).toBe(1.5);
    expect(comps[0].centroid.col).toBe(1.5);
  });
});
