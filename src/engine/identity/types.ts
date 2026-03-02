export type ComponentId = string;
export type PitchRef = string; // E.g., 'C4', 'D#3'

/**
 * Partial interface matching Section 9.5 for Phase 3.
 * Full metadata (inheritance, split/merges) comes in Phase 6.
 */
export interface ComponentRecord {
  id: ComponentId;
  generationBorn: number;
  ageInGenerations: number;
  
  cells: Set<string>; // Stored as "row,col" strings
  
  boundingBox: {
    minRow: number;
    maxRow: number;
    minCol: number;
    maxCol: number;
  };
  
  centroid: {
    row: number;
    col: number;
  };
  
  size: number;
  
  // These will be populated in Phase 5 and 6
  instrumentId?: string;
  degreeIndex?: number;
  driftDirection?: 'up' | 'down';
  lastAudiblePrimaryNote?: PitchRef | null;
  predecessorIds?: ComponentId[];
  successorIds?: ComponentId[];
  status?: 'alive' | 'newborn' | 'merged' | 'splitChild' | 'dying';

  // Second Draft: Oscillator tracking
  shapeHash: string;
  history: string[];
  period: number;
  stableGenerations: number;
}
