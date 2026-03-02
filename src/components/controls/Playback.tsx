import { useBoardStore } from '../../state/boardStore';
import { Play, Pause, SkipForward, Trash2 } from 'lucide-react';
import { cn } from '../grid/GridRenderer';

export function Playback() {
  const { isPlaying, setPlaying, clearBoard, dragMode, setDragMode } = useBoardStore();

  return (
    <div className="flex items-center space-x-2 sm:space-x-4 bg-zinc-900/90 backdrop-blur p-2 rounded-xl border border-zinc-800 pointer-events-auto">
      <button 
        onClick={() => setPlaying(!isPlaying)}
        className={cn(
          "p-3 rounded-lg transition-all",
          isPlaying 
            ? "bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30" 
            : "bg-zinc-800 hover:bg-zinc-700 text-zinc-100"
        )}
        title={isPlaying ? "Pause" : "Play"}
      >
        {isPlaying ? <Pause size={20} className="fill-current" /> : <Play size={20} className="fill-current ml-0.5" />}
      </button>

      <button 
        className="p-3 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors text-zinc-100 disabled:opacity-50 disabled:cursor-not-allowed"
        disabled={isPlaying}
        title="Step"
      >
        <SkipForward size={20} />
      </button>

      <div className="w-px h-8 bg-zinc-800 mx-1 sm:mx-2" />

      <button 
        onClick={() => clearBoard()}
        className="p-3 bg-zinc-800 hover:bg-red-500/20 hover:text-red-400 rounded-lg transition-colors text-zinc-100"
        title="Clear Board"
      >
        <Trash2 size={20} />
      </button>

      <div className="w-px h-8 bg-zinc-800 mx-1 sm:mx-2" />

      <div className="flex bg-zinc-950 rounded-lg border border-zinc-800 overflow-hidden">
        <button
          onClick={() => setDragMode('paint')}
          className={cn(
            "px-3 sm:px-4 py-2 sm:py-2.5 text-sm font-medium transition-colors",
            dragMode === 'paint' ? "bg-cyan-900/40 text-cyan-400" : "text-zinc-500 hover:bg-zinc-900 hover:text-zinc-300"
          )}
        >
          Paint
        </button>
        <button
          onClick={() => setDragMode('erase')}
          className={cn(
            "px-3 sm:px-4 py-2 sm:py-2.5 text-sm font-medium transition-colors border-l border-zinc-800",
            dragMode === 'erase' ? "bg-cyan-900/40 text-cyan-400" : "text-zinc-500 hover:bg-zinc-900 hover:text-zinc-300"
          )}
        >
          Erase
        </button>
      </div>
    </div>
  );
}
