import { ComponentRecord, ComponentId } from './types';
import { buildScoringMatrix } from './scoring';

export interface ReconciliationResult {
  nextComps: ComponentRecord[];
  extinctComps: ComponentRecord[];
}

function findPeriod(currentHash: string, history: string[]): number {
  for (let i = history.length - 1; i >= 0; i--) {
    if (history[i] === currentHash) {
      return history.length - i;
    }
  }
  return 0;
}

function getOscillatorStats(nComp: ComponentRecord, oldComp: ComponentRecord) {
  const history = [...oldComp.history, oldComp.shapeHash];
  if (history.length > 30) history.shift();
  
  const period = findPeriod(nComp.shapeHash, history);
  let stableGenerations = 0;
  
  if (period > 0 && period === oldComp.period) {
    stableGenerations = oldComp.stableGenerations + 1;
  } else if (period > 0) {
    stableGenerations = 1;
  }
  
  return { history, period, stableGenerations };
}

/**
 * Deterministically resolves the identity of entities crossing a generation boundary.
 * Returns both the living components and the list of components that died (Extinctions).
 */
export function reconcileIdentities(
  newCompsRaw: ComponentRecord[],
  oldComps: ComponentRecord[],
  currentGeneration: number
): ReconciliationResult {
  if (oldComps.length === 0) {
    return {
      nextComps: newCompsRaw.map((comp, idx) => ({
        ...comp,
        id: `lifeform-${currentGeneration}-${idx}`,
        generationBorn: currentGeneration,
        ageInGenerations: 0,
        status: 'newborn',
        history: [],
        period: 0,
        stableGenerations: 0
      })),
      extinctComps: []
    };
  }

  const { matrix } = buildScoringMatrix(newCompsRaw, oldComps);
  
  // Track which new components have claimed which old predecessors
  // oldCompId -> array of newCompId that claim it
  const predecessorClaimants = new Map<ComponentId, ComponentId[]>();
  
  // Map of old components for quick lookup
  const oldCompMap = new Map<ComponentId, ComponentRecord>();
  oldComps.forEach(c => oldCompMap.set(c.id, c));

  const finalComps: ComponentRecord[] = [];
  const extinctComps: ComponentRecord[] = [];

  // Pass 1: For each new comp, identify its Dominant Predecessor
  const newCompDominants = new Map<ComponentId, ComponentId>();
  
  // Track all old comps that were claimed
  const allClaimedOldIds = new Set<ComponentId>();
  
  for (const nComp of newCompsRaw) {
    const scores = matrix.get(nComp.id);
    if (!scores || scores.size === 0) {
      // Birth: No predecessors
      continue; 
    }

    // Find highest scoring predecessor
    let bestOldId: ComponentId = '';
    let bestScore = -1;
    let fallbackTieBreakerScore = -1; // tie breakers use old size natively as proxy

    for (const [oId, score] of scores.entries()) {
      if (score > bestScore) {
        bestScore = score;
        bestOldId = oId;
        fallbackTieBreakerScore = oldCompMap.get(oId)?.size || 0;
      } else if (score === bestScore) {
        // Spec: Tie-breaker behavior must be deterministic.
        // We favor the larger predecessor from the past.
        const currentOldSize = oldCompMap.get(oId)?.size || 0;
        if (currentOldSize > fallbackTieBreakerScore) {
          bestScore = score;
          bestOldId = oId;
          fallbackTieBreakerScore = currentOldSize;
        } else if (currentOldSize === fallbackTieBreakerScore) {
           // Deep tie-breaker: sort alphabetically on ID
           if (oId < bestOldId) {
             bestOldId = oId;
           }
        }
      }
    }

    if (bestOldId) {
      newCompDominants.set(nComp.id, bestOldId);
      allClaimedOldIds.add(bestOldId);
      const claimants = predecessorClaimants.get(bestOldId) || [];
      claimants.push(nComp.id);
      predecessorClaimants.set(bestOldId, claimants);
    }
  }

  // Find pure deaths (Extinctions)
  for (const oComp of oldComps) {
    if (!allClaimedOldIds.has(oComp.id)) {
      extinctComps.push({
        ...oComp,
        status: 'dying'
      });
    }
  }

  // Pass 2: Reconcile and apply mutations
  let splitCounter = 0;
  
  for (const nComp of newCompsRaw) {
    const dominantId = newCompDominants.get(nComp.id);
    
    if (!dominantId) {
      // BIRTH
      finalComps.push({
        ...nComp,
        id: `lifeform-${currentGeneration}-${splitCounter++}`,
        generationBorn: currentGeneration,
        ageInGenerations: 0,
        status: 'newborn',
        history: [],
        period: 0,
        stableGenerations: 0
      });
      continue;
    }

    const oldComp = oldCompMap.get(dominantId)!;
    const claimants = predecessorClaimants.get(dominantId)!;

    if (claimants.length === 1) {
      // Check if this was a Merge (meaning the oldComp might have been the dominant for nComp, 
      // but were there OTHER oldComps that also fed into nComp?)
      const allOldContributors = matrix.get(nComp.id)?.size || 0;
      const isMerge = allOldContributors > 1;

      // SURVIVAL / MERGE
      const oscStats = getOscillatorStats(nComp, oldComp);
      finalComps.push({
        ...nComp,
        id: oldComp.id, // Keep exact ID
        generationBorn: oldComp.generationBorn,
        ageInGenerations: oldComp.ageInGenerations + 1,
        instrumentId: oldComp.instrumentId,
        degreeIndex: oldComp.degreeIndex,
        lastAudiblePrimaryNote: oldComp.lastAudiblePrimaryNote,
        predecessorIds: isMerge ? Array.from(matrix.get(nComp.id)!.keys()) : [oldComp.id],
        status: isMerge ? 'merged' : 'alive',
        ...oscStats
      });
    } else {
      // SPLIT scenario: 1 oldComp fractured into N nComps
      // Spec: 1 primary descendant keeps the exact ID. The rest are children.
      // Who keeps the primary ID? The one with the highest overlap strictly with the oldComp.
      let primaryDescendantId = '';
      let bestSplitScore = -1;

      for (const claimant of claimants) {
        const claimantScore = matrix.get(claimant)?.get(dominantId) || 0;
        if (claimantScore > bestSplitScore) {
          bestSplitScore = claimantScore;
          primaryDescendantId = claimant;
        } else if (claimantScore === bestSplitScore) { 
           // Secondary tie-breaker: larger new mass wins primary id
           const claimantSize = newCompsRaw.find(c => c.id === claimant)?.size || 0;
           const currentPrimarySize = newCompsRaw.find(c => c.id === primaryDescendantId)?.size || 0;
           if (claimantSize > currentPrimarySize) {
              primaryDescendantId = claimant;
           } else if (claimantSize === currentPrimarySize && claimant < primaryDescendantId) {
              primaryDescendantId = claimant;
           }
        }
      }

      if (nComp.id === primaryDescendantId) {
         // Primary Split Lineage
         const oscStats = getOscillatorStats(nComp, oldComp);
         finalComps.push({
          ...nComp,
          id: oldComp.id,
          generationBorn: oldComp.generationBorn,
          ageInGenerations: oldComp.ageInGenerations + 1,
          instrumentId: oldComp.instrumentId,
          degreeIndex: oldComp.degreeIndex,
          lastAudiblePrimaryNote: oldComp.lastAudiblePrimaryNote,
          predecessorIds: [oldComp.id],
          status: 'alive',
          ...oscStats
        });
      } else {
        // Splinter child lineage
        finalComps.push({
          ...nComp,
          id: `child-${currentGeneration}-${splitCounter++}`,
          generationBorn: currentGeneration,
          ageInGenerations: 0,
          instrumentId: oldComp.instrumentId, // Inherits tone
          degreeIndex: (oldComp.degreeIndex || 0) + 1, // Modulates outwards
          predecessorIds: [oldComp.id],
          status: 'splitChild',
          history: [],
          period: 0,
          stableGenerations: 0
        });
      }
    }
  }

  return { nextComps: finalComps, extinctComps };
}
