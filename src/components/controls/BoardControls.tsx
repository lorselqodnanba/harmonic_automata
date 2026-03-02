import { useState, useEffect } from 'react';
import { useBoardStore } from '../../state/boardStore';
import { SEEDS, SeedName } from '../../engine/board/seeds';

export function BoardControls() {
  const { 
    rows, 
    cols, 
    applyResize, 
    selectedSeed, 
    setSelectedSeed, 
    applySelectedSeed,
    dragMode,
    setDragMode
  } = useBoardStore();

  const [inputRows, setInputRows] = useState(rows.toString());
  const [inputCols, setInputCols] = useState(cols.toString());

  // Sync inputs if global state changes externally
  useEffect(() => {
    setInputRows(rows.toString());
    setInputCols(cols.toString());
  }, [rows, cols]);

  const handleResize = () => {
    const r = parseInt(inputRows, 10);
    const c = parseInt(inputCols, 10);
    if (!isNaN(r) && r > 0 && !isNaN(c) && c > 0) {
      applyResize(r, c);
    }
  };

  const seedOptions = ['Clear', 'Random', ...Object.keys(SEEDS)];

  return (
    <div className="flex flex-col gap-4 p-4 bg-neutral-950 rounded border border-neutral-800 text-neutral-200">
      <div className="text-sm font-semibold uppercase tracking-wider text-neutral-500">Board Configuration</div>
      
      {/* Dimensions Set */}
      <div className="flex items-end gap-2">
        <div className="flex flex-col gap-1 w-20">
          <label className="text-xs text-neutral-400">Rows</label>
          <input 
            type="number" 
            value={inputRows}
            onChange={(e) => setInputRows(e.target.value)}
            className="bg-neutral-900 border border-neutral-700 rounded px-2 py-1 text-sm focus:outline-none focus:border-emerald-500"
            min="1"
          />
        </div>
        <div className="flex flex-col gap-1 w-20">
          <label className="text-xs text-neutral-400">Cols</label>
          <input 
            type="number" 
            value={inputCols}
            onChange={(e) => setInputCols(e.target.value)}
            className="bg-neutral-900 border border-neutral-700 rounded px-2 py-1 text-sm focus:outline-none focus:border-emerald-500"
            min="1"
          />
        </div>
        <button 
          onClick={handleResize}
          className="bg-neutral-800 hover:bg-neutral-700 px-3 py-1 rounded text-sm transition-colors border border-neutral-700"
        >
          Apply
        </button>
      </div>

      <hr className="border-neutral-800" />

      {/* Editing Mode */}
      <div className="flex flex-col gap-1">
        <label className="text-xs text-neutral-400">Draw Mode</label>
        <div className="flex gap-2">
           <button 
              onClick={() => setDragMode('paint')}
              className={`flex-1 py-1 rounded text-sm transition-colors border ${dragMode === 'paint' ? 'bg-emerald-900/30 border-emerald-500 text-emerald-400' : 'bg-neutral-900 border-neutral-700 hover:bg-neutral-800'}`}
           >
             Paint
           </button>
           <button 
              onClick={() => setDragMode('erase')}
              className={`flex-1 py-1 rounded text-sm transition-colors border ${dragMode === 'erase' ? 'bg-red-900/30 border-red-500 text-red-400' : 'bg-neutral-900 border-neutral-700 hover:bg-neutral-800'}`}
           >
             Erase
           </button>
        </div>
      </div>

       <hr className="border-neutral-800" />

      {/* Seed Set */}
      <div className="flex flex-col gap-2">
        <label className="text-xs text-neutral-400">Seed Pattern</label>
        <div className="flex gap-2">
          <select 
            value={selectedSeed || ''} 
            onChange={(e) => setSelectedSeed(e.target.value as SeedName)}
            className="flex-1 bg-neutral-900 border border-neutral-700 rounded px-2 py-1 text-sm focus:outline-none focus:border-emerald-500 text-neutral-200"
          >
            <option value="" disabled>Select a seed...</option>
            {seedOptions.map(opt => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
          <button 
            onClick={applySelectedSeed}
            disabled={!selectedSeed}
            className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-neutral-800 disabled:text-neutral-500 disabled:cursor-not-allowed px-3 py-1 rounded text-sm transition-colors text-white font-medium"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}
