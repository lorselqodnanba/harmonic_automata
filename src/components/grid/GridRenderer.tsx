import React, { useRef } from 'react';
import { useBoardStore } from '../../state/boardStore';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

export function GridRenderer() {
  const { rows, cols, cells, dragMode, toggleCell, paintCell } = useBoardStore();
  const isDragging = useRef(false);
  const lastInteraction = useRef<{r: number, c: number} | null>(null);

  const handlePointerDown = (r: number, c: number, e: React.PointerEvent) => {
    e.preventDefault();
    e.currentTarget.releasePointerCapture(e.pointerId);
    isDragging.current = true;
    lastInteraction.current = { r, c };
    toggleCell(r, c);
  };

  const handlePointerEnter = (r: number, c: number) => {
    if (!isDragging.current) return;
    if (lastInteraction.current?.r === r && lastInteraction.current?.c === c) return;
    
    lastInteraction.current = { r, c };
    paintCell(r, c, dragMode === 'paint' ? 'paint' : 'erase');
  };

  const handlePointerUp = () => {
    isDragging.current = false;
    lastInteraction.current = null;
  };

  return (
    <div 
      className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 touch-none pointer-events-auto overflow-auto"
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div 
        className="grid gap-[1px] bg-zinc-800 border border-zinc-800 shadow-xl"
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          width: 'fit-content',
        }}
        onPointerDown={() => isDragging.current = true}
      >
        {cells.map((row, r) => (
          row.map((active, c) => (
            <div
              key={`${r}-${c}`}
              onPointerDown={(e) => handlePointerDown(r, c, e)}
              onPointerEnter={() => handlePointerEnter(r, c)}
              className={cn(
                "w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 transition-colors duration-75 select-none",
                active ? "bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.6)] z-10 relative" : "bg-zinc-950 hover:bg-zinc-900",
                "cursor-crosshair"
              )}
            />
          ))
        ))}
      </div>
      <div className="mt-4 text-xs font-mono text-zinc-500">
        {cols} × {rows} Grid
      </div>
    </div>
  );
}
