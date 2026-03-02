import { Layout } from './Layout';
import { Grid } from '../components/grid/Grid';
import { BoardControls } from '../components/controls/BoardControls';
import { TransportControls } from '../components/controls/TransportControls';
import { useBoardStore } from '../state/boardStore';

export function App() {
  const { 
    edgeMode, setEdgeMode,
    playbackMode, setPlaybackMode,
    audioSettings, setAudioSettings
  } = useBoardStore();

  const settingsContent = (
    <div className="flex flex-col gap-6">
       <div className="flex flex-col gap-2">
         <label className="text-sm text-neutral-400 font-medium">Edge Mode</label>
         <div className="flex bg-neutral-950 p-1 rounded-lg border border-neutral-800">
           <button 
              onClick={() => setEdgeMode('clamp')}
              className={`flex-1 py-1.5 px-3 rounded-md text-sm transition-colors ${edgeMode === 'clamp' ? 'bg-neutral-800 text-white shadow-sm' : 'text-neutral-500 hover:text-neutral-300'}`}
           >
             Clamp (Default)
           </button>
           <button 
              onClick={() => setEdgeMode('wrap')}
              className={`flex-1 py-1.5 px-3 rounded-md text-sm transition-colors ${edgeMode === 'wrap' ? 'bg-neutral-800 text-white shadow-sm' : 'text-neutral-500 hover:text-neutral-300'}`}
           >
             Wrap (Toroidal)
           </button>
         </div>
         <p className="text-xs text-neutral-500 mt-1">
           {edgeMode === 'clamp' ? "Cells out of bounds are treated as dead space." : "The grid is a continuous torus connecting all edges."}
         </p>
       </div>

       <hr className="border-neutral-800" />
       
       <div className="flex flex-col gap-2">
          <label className="text-sm text-neutral-400 font-medium">Playback Mode</label>
          <div className="flex flex-col gap-2">
            <select 
               value={playbackMode} 
               onChange={(e) => setPlaybackMode(e.target.value as any)}
               className="bg-neutral-900 border border-neutral-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-emerald-500 text-neutral-200"
            >
               <option value="column">Column Sweep (Left to Right)</option>
               <option value="row">Row Sweep (Top to Bottom)</option>
               <option value="full-grid">Full Grid (All at once)</option>
            </select>
            {playbackMode === 'full-grid' && (
              <p className="text-xs text-emerald-400">Note: Full Grid mode triggers all live cells simultaneously on every beat. Recommended for sparse patterns or small grids. Reverb echo and dampening are only active here.</p>
            )}
            {playbackMode !== 'full-grid' && (
              <p className="text-xs text-neutral-500">Note: Continuous repeating structures do NOT fade out during directional sweeps.</p>
            )}
          </div>
       </div>

       <hr className="border-neutral-800" />

       <div className="flex flex-col gap-4">
          <label className="text-sm text-neutral-400 font-medium">Audio Synthesizer</label>
          
          <div className="flex flex-col gap-1">
             <label className="text-xs text-neutral-500 flex justify-between">
                <span>Echo / Reverb</span>
                <span>{Math.round(audioSettings.reverb * 100)}%</span>
             </label>
             <input type="range" min="0" max="1" step="0.05" value={audioSettings.reverb} onChange={e => setAudioSettings({ reverb: parseFloat(e.target.value) })} className="accent-emerald-500" />
          </div>

          <div className="flex flex-col gap-1">
             <label className="text-xs text-neutral-500 flex justify-between">
                <span>Base Note Length</span>
                <span>{audioSettings.noteLength}ms</span>
             </label>
             <input type="range" min="50" max="2000" step="50" value={audioSettings.noteLength} onChange={e => setAudioSettings({ noteLength: parseInt(e.target.value, 10) })} className="accent-emerald-500" />
          </div>
       </div>
    </div>
  );

  const controlsContent = (
    <>
      <TransportControls />
      <BoardControls />
    </>
  );

  return (
    <Layout controls={controlsContent} settings={settingsContent}>
      <Grid />
    </Layout>
  );
}
