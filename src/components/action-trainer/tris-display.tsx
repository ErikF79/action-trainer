
"use client";

import { useSettings } from "@/contexts/settings-context";
import { cn } from "@/lib/utils";

const IconX = ({ className }: { className?: string }) => (
    <svg 
        className={cn("w-full h-full", className)} 
        viewBox="0 0 100 100" 
        stroke="currentColor" 
        strokeWidth="12" 
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <path d="M15 15 L85 85 M85 15 L15 85" />
    </svg>
);

const IconO = ({ className }: { className?: string }) => (
    <svg 
        className={cn("w-full h-full", className)} 
        viewBox="0 0 100 100" 
        stroke="currentColor" 
        strokeWidth="12" 
        fill="none"
    >
        <circle cx="50" cy="50" r="35" />
    </svg>
);


const Square = ({ value, onClick }: { value: 'X' | 'O' | null, onClick: () => void }) => {
    return (
        <button 
            className="w-full h-full flex items-center justify-center bg-card hover:bg-muted transition-colors duration-200 rounded-lg shadow-md aspect-square focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background"
            onClick={onClick}
        >
            <div className="w-3/4 h-3/4">
                {value === 'X' && <IconX className="text-primary" />}
                {value === 'O' && <IconO className="text-accent" />}
            </div>
        </button>
    );
};

export function TrisDisplay() {
  const { trisSettings, handleTrisMove } = useSettings();
  const { board, isGameOver, turnMode, turnActive, currentPlayer } = trisSettings;

  return (
    <div className="flex flex-col items-center justify-center gap-4 w-full h-full">
      {turnMode === 'conquistato' && !isGameOver && (
        <p className={cn(
          "text-sm md:text-base font-semibold rounded-full border px-4 py-1.5",
          turnActive ? "border-primary bg-primary/10 text-primary" : "border-accent bg-accent/10 text-accent"
        )}>
          {turnActive ? `Turno di Giocatore ${currentPlayer}` : 'Turno da assegnare dai controlli'}
        </p>
      )}
      <div 
        className={cn(
            "grid grid-cols-3 grid-rows-3 gap-3 md:gap-4 p-4 bg-background rounded-xl shadow-2xl w-[20rem] h-[20rem] sm:w-[24rem] sm:h-[24rem] md:w-[32rem] md:h-[32rem]",
            isGameOver && "opacity-60"
        )}
        >
        {board.map((value, index) => (
          <Square key={index} value={value} onClick={() => handleTrisMove(index)} />
        ))}
      </div>
    </div>
  );
}
