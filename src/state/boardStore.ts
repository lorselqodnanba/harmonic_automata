import { create } from 'zustand';
import { EdgeMode } from '../engine/board/coords';
import { createEmptyBoard, resizeBoard, randomizeBoard } from '../engine/board/model';
import { SEEDS, SeedName, applySeedPattern } from '../engine/board/seeds';
import { advanceGeneration } from '../engine/sim/life';
import { scheduler } from '../engine/audio/scheduler';
import { strudel } from '../engine/audio/strudel';
import { scanColumnForEvents } from '../engine/audio/scanner';
import { ComponentRecord } from '../engine/identity/types';
import { detectComponents } from '../engine/identity/components';
import { reconcileIdentities } from '../engine/identity/reconcile';
import { scanRowForEvents, scanFullGridForEvents } from '../engine/audio/scanner';

type DragMode = 'paint' | 'erase';
export type PlaybackMode = 'full-grid' | 'column' | 'row';

export interface BoardState {
  // Board configuration
  rows: number;
  cols: number;
  cells: boolean[][];
  edgeMode: EdgeMode;
  boardVersion: number; // Incremented on every change to trigger recomputation down the line
  generationCount: number; // Incremented explicitly on tick
  components: ComponentRecord[]; // Persistent lifeform tracking
  
  // Audio Transport state
  isPlaying: boolean;
  bpm: number;
  playheadCol: number;
  playbackMode: PlaybackMode;
  audioSettings: {
    reverb: number;
    noteLength: number;
    preset: string;
  };
  
  // UI interaction state
  dragMode: DragMode;
  settingsOpen: boolean;
  selectedSeed: SeedName | null;
  randomDensity: number;
  
  // Actions
  setEdgeMode: (mode: EdgeMode) => void;
  setDragMode: (mode: DragMode) => void;
  setSettingsOpen: (open: boolean) => void;
  setSelectedSeed: (seed: SeedName | null) => void;
  setRandomDensity: (density: number) => void;
  setPlaybackMode: (mode: PlaybackMode) => void;
  setAudioSettings: (settings: Partial<BoardState['audioSettings']>) => void;
  
  // Board-mutating actions
  toggleCell: (r: number, c: number) => void;
  paintCell: (r: number, c: number, mode: DragMode) => void;
  applyResize: (newRows: number, newCols: number) => void;
  clearBoard: () => void;
  applyRandomize: (density?: number) => void;
  applySelectedSeed: () => void;
  setBoardState: (newCells: boolean[][]) => void; // Used by Game of Life engine to write back ticks
  stepGeneration: () => void; // Triggers one atomic Conway tick

  // Transport actions
  setPlaying: (playing: boolean) => void;
  setBpm: (bpm: number) => void;
  setPlayheadCol: (col: number) => void;
  advancePlayhead: () => void;
}

export const useBoardStore = create<BoardState>()((set, get) => ({
  // Default bounds, could be overridden easily, per rules 24x32 is candidate
  rows: 24,
  cols: 32,
  cells: createEmptyBoard(24, 32),
  edgeMode: 'clamp',
  boardVersion: 0,
  generationCount: 0,
  components: [],
  
  isPlaying: false,
  bpm: 120,
  playheadCol: 0,
  playbackMode: 'column',
  audioSettings: {
    reverb: 0.1,
    noteLength: 200,
    preset: 'sine',
  },
  
  dragMode: 'paint',
  settingsOpen: false,
  selectedSeed: null,
  randomDensity: 0.2,
  
  setEdgeMode: (mode) => set({ edgeMode: mode }),
  setDragMode: (mode) => set({ dragMode: mode }),
  setSettingsOpen: (open) => set({ settingsOpen: open }),
  setSelectedSeed: (seed) => set({ selectedSeed: seed }),
  setRandomDensity: (density) => set({ randomDensity: density }),
  setPlaybackMode: (mode) => set({ playbackMode: mode }),
  setAudioSettings: (settings) => set((state) => ({ audioSettings: { ...state.audioSettings, ...settings } })),
  
  toggleCell: (r, c) => set((state) => {
    // Clone board row
    const nextCells = [...state.cells];
    nextCells[r] = [...nextCells[r]];
    nextCells[r][c] = !nextCells[r][c];
    return { cells: nextCells, boardVersion: state.boardVersion + 1 };
  }),
  
  paintCell: (r, c, mode) => set((state) => {
    const targetValue = mode === 'paint';
    if (state.cells[r][c] === targetValue) return {}; // No-op if already matching mode
    
    const nextCells = [...state.cells];
    nextCells[r] = [...nextCells[r]];
    nextCells[r][c] = targetValue;
    return { cells: nextCells, boardVersion: state.boardVersion + 1 };
  }),
  
  applyResize: (newRows, newCols) => set((state) => {
    const newCells = resizeBoard(state.cells, newRows, newCols);
    return {
      rows: newRows,
      cols: newCols,
      cells: newCells,
      boardVersion: state.boardVersion + 1
    };
  }),
  
  clearBoard: () => set((state) => ({
    cells: createEmptyBoard(state.rows, state.cols),
    boardVersion: state.boardVersion + 1,
    generationCount: 0,
    components: []
  })),
  
  applyRandomize: (density) => set((state) => ({
    cells: randomizeBoard(state.rows, state.cols, density ?? state.randomDensity),
    boardVersion: state.boardVersion + 1,
    generationCount: 0,
    components: []
  })),
  
  applySelectedSeed: () => set((state) => {
    if (!state.selectedSeed) return {};
    if (state.selectedSeed === 'Clear') {
       return { 
           cells: createEmptyBoard(state.rows, state.cols),
           boardVersion: state.boardVersion + 1,
           generationCount: 0,
           components: []
       };
    }
    if (state.selectedSeed === 'Random') {
      return {
          cells: randomizeBoard(state.rows, state.cols, state.randomDensity),
          boardVersion: state.boardVersion + 1,
          generationCount: 0,
          components: []
      };
    }
    
    const seed = SEEDS[state.selectedSeed];
    if (!seed) return {};
    
    const nextCells = applySeedPattern(state.cells, seed);
    return { 
      cells: nextCells, 
      boardVersion: state.boardVersion + 1, 
      generationCount: 0,
      components: [] 
    };
  }),
  
  setBoardState: (newCells) => set((state) => ({
    cells: newCells,
    boardVersion: state.boardVersion + 1,
    components: [] // Erase identity tracking on manual set state overrides for now
  })),

  stepGeneration: () => set((state) => {
    const { nextCells } = advanceGeneration(state.cells, state.edgeMode);
    
    // Phase 6 Identity tracking
    const rawNewComps = detectComponents(nextCells, state.edgeMode, state.generationCount + 1);
    const { nextComps, extinctComps } = reconcileIdentities(rawNewComps, state.components, state.generationCount + 1);

    // Phase 7 Extinction Chimes
    if (state.isPlaying) {
       for (const ext of extinctComps) {
          strudel.playExtinctionChime(ext);
       }
    }

    return {
      cells: nextCells,
      boardVersion: state.boardVersion + 1,
      generationCount: state.generationCount + 1,
      components: nextComps
    };
  }),

  setPlaying: (playing) => {
    set({ isPlaying: playing });
    const state = get();
    if (playing) {
      strudel.init(); // Initialize audio context on first user gesture
      
      let maxSteps = state.cols;
      if (state.playbackMode === 'row') maxSteps = state.rows;
      if (state.playbackMode === 'full-grid') maxSteps = 1;

      // 4 steps per beat means 1 column = 1 16th note (default)
      // Keep track of stretches of empty scans for drum fills
      let emptyStretchCounter = 0;

      scheduler.start(state.bpm, maxSteps, (step) => {
        state.setPlayheadCol(step);
        
        // Trigger audio events for the active step
        const currentState = get();
        const cellMap = new Map<string, ComponentRecord>();
        for (const comp of currentState.components) {
          for (const cellKey of comp.cells) {
            cellMap.set(cellKey, comp);
          }
        }
        
        let firedEvents = 0;
        if (currentState.playbackMode === 'column') {
          firedEvents = scanColumnForEvents(currentState.cells, step, currentState.edgeMode, true, currentState.playbackMode, cellMap);
        } else if (currentState.playbackMode === 'row') {
          firedEvents = scanRowForEvents(currentState.cells, step, currentState.edgeMode, true, currentState.playbackMode, cellMap);
        } else if (currentState.playbackMode === 'full-grid') {
          firedEvents = scanFullGridForEvents(currentState.cells, currentState.edgeMode, true, currentState.playbackMode, cellMap);
        }
        
        // Execute dynamic fillers for row/col mode only
        if (currentState.playbackMode !== 'full-grid') {
           if (firedEvents === 0) {
              emptyStretchCounter++;
              if (emptyStretchCounter >= 8 && emptyStretchCounter % 4 === 0) {
                 strudel.playDrumFill(Math.min(1.5, emptyStretchCounter / 16));
              } else {
                 strudel.playHiHat(0.2);
              }
           } else {
              emptyStretchCounter = 0; // Reset
           }
        }
        
      }, 4);
    } else {
      scheduler.stop();
    }
  },

  setBpm: (bpm) => {
    set({ bpm });
    scheduler.updateBpm(bpm, 4);
  },

  setPlayheadCol: (col) => {
    set({ playheadCol: col });
    if (col === 0 && get().isPlaying) {
      // Wrapped around! Tick generation!
      get().stepGeneration();
    }
  },

  advancePlayhead: () => {
    // For manual column stepping if needed
    const { playheadCol, cols, isPlaying } = get();
    if (isPlaying) return; // Managed by scheduler
    
    let next = playheadCol + 1;
    if (next >= cols) {
       next = 0;
       get().stepGeneration();
    }
    set({ playheadCol: next });
  }
}));
