import { useBoardStore } from '../../state/boardStore';
import { Play, Square, SkipForward, Trash2, Shuffle } from 'lucide-react';

export function TransportControls() {
  const { 
    clearBoard, applyRandomize, randomDensity, setRandomDensity, 
    stepGeneration, generationCount, isPlaying, setPlaying, bpm, setBpm 
  } = useBoardStore();

  return (
    <div className="flex flex-col gap-4 p-4 bg-neutral-950 rounded border border-neutral-800 text-neutral-200">
       <div className="flex justify-between items-center text-sm font-semibold uppercase tracking-wider text-neutral-500">
          <span>Transport & Action</span>
          <span className="font-mono text-xs bg-neutral-900 px-2 py-0.5 rounded border border-neutral-800">
            Gen: {generationCount}
          </span>
       </div>
      
       <div className="flex gap-2">
          <button 
            onClick={() => setPlaying(!isPlaying)}
            className={`flex-1 flex justify-center items-center gap-2 px-4 py-2 rounded transition-colors text-white font-medium ${isPlaying ? 'bg-emerald-900/30 text-emerald-400 border border-emerald-900 shadow-[0_0_10px_rgba(16,185,129,0.2)]' : 'bg-emerald-600 hover:bg-emerald-500 border border-emerald-600'}`}
            title={isPlaying ? "Stop" : "Play (Phase 4)"}
          >
            {isPlaying ? <Square size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />} {isPlaying ? 'Stop' : 'Play'}
          </button>
          
          <button 
            onClick={stepGeneration}
            disabled={isPlaying}
            className="bg-neutral-800 hover:bg-neutral-700 px-4 py-2 rounded transition-colors border border-neutral-700 hover:border-emerald-500 hover:text-emerald-400 group disabled:opacity-50 disabled:pointer-events-none"
            title="Step One Generation (Phase 2)"
          >
            <SkipForward size={16} className="group-hover:fill-emerald-400" />
          </button>
       </div>

       {/* BPM Slider */}
       <div className="flex flex-col gap-1 mt-2">
          <div className="flex justify-between items-center text-xs text-neutral-400">
             <label>Tempo (BPM)</label>
             <span className="font-mono text-emerald-400 font-medium">{bpm}</span>
          </div>
          <input 
            type="range"
            min="40"
            max="240"
            step="1"
            value={bpm}
            onChange={(e) => setBpm(parseInt(e.target.value))}
            className="w-full accent-emerald-500 cursor-pointer"
          />
       </div>

       <hr className="border-neutral-800" />

       <div className="flex gap-2">
         <button 
            onClick={clearBoard}
            className="flex-1 flex justify-center items-center gap-2 bg-neutral-800 hover:bg-red-900/30 hover:text-red-400 hover:border-red-900 px-4 py-2 rounded transition-colors border border-neutral-700 text-sm"
          >
            <Trash2 size={16} /> Clear
          </button>
          <button 
            onClick={() => applyRandomize()}
            className="flex-1 flex justify-center items-center gap-2 bg-neutral-800 hover:bg-neutral-700 px-4 py-2 rounded transition-colors border border-neutral-700 text-sm"
          >
            <Shuffle size={16} /> Randomize
          </button>
       </div>

       {/* Randomize Density Slider */}
       <div className="flex flex-col gap-1 mt-2">
          <div className="flex justify-between items-center text-xs text-neutral-400">
             <label>Random Density</label>
             <span>{Math.round(randomDensity * 100)}%</span>
          </div>
          <input 
            type="range"
            min="0.1"
            max="0.9"
            step="0.05"
            value={randomDensity}
            onChange={(e) => setRandomDensity(parseFloat(e.target.value))}
            className="w-full accent-emerald-500 cursor-pointer"
          />
       </div>
    </div>
  );
}
