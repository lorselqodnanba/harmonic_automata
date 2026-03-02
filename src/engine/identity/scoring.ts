import { ComponentRecord, ComponentId } from './types';

export interface ScoreMatrix {
  // mapped as newCompId -> { oldCompId -> overlapScore }
  matrix: Map<ComponentId, Map<ComponentId, number>>;
}

/**
 * Calculates the intersection overlap between the cells of new components
 * and old components to establish predecessor relationships.
 */
export function buildScoringMatrix(
  newComps: ComponentRecord[],
  oldComps: ComponentRecord[]
): ScoreMatrix {
  const matrix = new Map<ComponentId, Map<ComponentId, number>>();

  for (const nComp of newComps) {
    const scores = new Map<ComponentId, number>();
    
    for (const cellKey of nComp.cells) {
      // Find if any old component contained this exact cell key
      for (const oComp of oldComps) {
        if (oComp.cells.has(cellKey)) {
          const currentScore = scores.get(oComp.id) || 0;
          scores.set(oComp.id, currentScore + 1);
        }
      }
    }
    
    matrix.set(nComp.id, scores);
  }

  return { matrix };
}
