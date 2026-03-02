import React, { useCallback, useState } from 'react';
import { clsx } from 'clsx';
import { useBoardStore } from '../../state/boardStore';

export function Grid() {
  const { 
    cells, 
    rows, 
    cols, 
    dragMode, 
    toggleCell, 
    paintCell,
    playheadCol,
    isPlaying,
    playbackMode
  } = useBoardStore();

  const [isPressing, setIsPressing] = useState(false);

  const handlePointerDown = useCallback((r: number, c: number) => {
    setIsPressing(true);
    // On explicit click down, we simply toggle it to establish what we are painting/erasing
    toggleCell(r, c);
  }, [toggleCell]);

  const handlePointerUp = useCallback(() => {
    setIsPressing(false);
  }, []);

  const handlePointerEnter = useCallback((r: number, c: number) => {
    if (isPressing) {
      paintCell(r, c, dragMode);
    }
  }, [isPressing, paintCell, dragMode]);

  // Set up global pointer up to catch releases outside the grid
  React.useEffect(() => {
    window.addEventListener('pointerup', handlePointerUp);
    return () => window.removeEventListener('pointerup', handlePointerUp);
  }, [handlePointerUp]);

  return (
    <div className="flex-1 flex items-center justify-center p-4 overflow-hidden bg-neutral-900 rounded-lg shadow-inner">
      <div 
        className="grid gap-[2px] bg-neutral-800 p-2 rounded select-none touch-none aspect-square max-h-full max-w-full"
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
        }}
        onPointerLeave={handlePointerUp}
      >
        {cells.map((rowArr, r) => 
          rowArr.map((isAlive, c) => {
            // In full-grid mode there is no column/row sweep, so no playhead highlight applies.
            const isPlayhead = isPlaying && playbackMode !== 'full-grid' && c === playheadCol;
            return (
              <div
                key={`${r}-${c}`}
                onPointerDown={() => handlePointerDown(r, c)}
                onPointerEnter={() => handlePointerEnter(r, c)}
                className={clsx(
                  "w-4 h-4 rounded-sm transition-colors duration-100 cursor-pointer", // Standard sizing
                  isAlive && !isPlayhead && "bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.5)] border border-emerald-300",
                  !isAlive && !isPlayhead && "bg-neutral-800 border border-neutral-700 hover:bg-neutral-700",
                  isPlayhead && !isAlive && "bg-neutral-700/50 outline outline-1 outline-neutral-500 z-10",
                  isPlayhead && isAlive && "bg-emerald-300 outline outline-1 outline-emerald-200 shadow-[0_0_10px_rgba(52,211,153,0.8)] z-10"
                )}
              />
            );
          })
        )}
      </div>
    </div>
  );
}
