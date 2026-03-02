import { ReactNode } from 'react';
import { useBoardStore } from '../state/boardStore';
import { Settings } from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
  controls: ReactNode;
  settings?: ReactNode;
}

export function Layout({ children, controls, settings }: LayoutProps) {
  const { settingsOpen, setSettingsOpen } = useBoardStore();

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200 font-sans flex flex-col md:flex-row overflow-hidden">
      
      {/* Main Grid Area */}
      <main className="flex-1 flex flex-col relative min-w-0">
        
        {/* Header Bar */}
        <header className="flex-none p-4 flex justify-between items-center bg-neutral-900 border-b border-neutral-800 shadow-sm z-10">
          <div>
            <h1 className="text-xl font-medium tracking-tight text-white flex gap-2 items-center">
              Harmonic <span className="text-emerald-500 font-bold">Automata</span>
            </h1>
            <p className="text-xs text-neutral-400 mt-1">Instrument Phase 1 (Board Scaffolding)</p>
          </div>
          
          <button 
            onClick={() => setSettingsOpen(!settingsOpen)}
            className={`p-2 rounded-lg transition-colors border ${settingsOpen ? 'bg-emerald-900/40 text-emerald-400 border-emerald-500/50' : 'bg-neutral-800 text-neutral-400 border-neutral-700 hover:bg-neutral-700 hover:text-white'}`}
            title="Advanced Settings"
          >
            <Settings size={20} />
          </button>
        </header>
        
        {/* Grid Container */}
        <div className="flex-1 min-h-0 flex bg-neutral-950 p-4 md:p-8">
           {children}
        </div>
        
      </main>

      {/* Main Controls Sidebar (always visible on desktop, flows below on mobile) */}
      <aside className="w-full md:w-80 flex-none bg-neutral-900 border-t md:border-t-0 md:border-l border-neutral-800 p-4 overflow-y-auto flex flex-col gap-6 scrollbar-hide">
         {controls}
      </aside>

      {/* Advanced Settings Drawer Overlay */}
      {settingsOpen && (
        <div className="absolute inset-0 z-50 flex justify-end">
          <div 
            className="absolute inset-0 bg-neutral-950/50 backdrop-blur-sm cursor-pointer"
            onClick={() => setSettingsOpen(false)}
          />
          <div className="relative w-full max-w-sm h-full bg-neutral-900 border-l border-neutral-800 shadow-xl p-6 overflow-y-auto animate-in slide-in-from-right-10 duration-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-medium text-white">Advanced Settings</h2>
              <button 
                onClick={() => setSettingsOpen(false)}
                className="text-neutral-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            {settings}
          </div>
        </div>
      )}
      
    </div>
  );
}
