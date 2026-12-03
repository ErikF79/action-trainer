
"use client";

import { useSettings } from "@/contexts/settings-context";
import { cn } from "@/lib/utils";

const ROWS = 6;
const COLS = 7;

const Cell = ({ value }: { value: 'Red' | 'Yellow' | null }) => {
    return (
        <div className="aspect-square bg-blue-900 rounded-lg flex items-center justify-center p-1 shadow-inner">
            <div className={cn(
                "w-full h-full rounded-full transition-all duration-300 shadow-md",
                value === 'Red' && 'bg-destructive animate-in fade-in zoom-in-50',
                value === 'Yellow' && 'bg-accent animate-in fade-in zoom-in-50',
                !value && 'bg-background/80'
            )} />
        </div>
    );
};

export function Forza4Display() {
  const { forza4Settings, handleForza4Move } = useSettings();
  const { board, isGameOver, winner, turnMode, turnActive, currentPlayer } = forza4Settings;

  return (
    <div className="flex flex-col items-center justify-center w-full h-full gap-4">
      {turnMode === 'conquistato' && !isGameOver && (
        <p className={cn(
          "text-sm md:text-base font-semibold rounded-full border px-4 py-1.5",
          turnActive ? "border-primary bg-primary/10 text-primary" : "border-accent bg-accent/10 text-accent"
        )}>
          {turnActive
            ? `Turno di Giocatore ${currentPlayer === 'Red' ? 'Rosso' : 'Giallo'}`
            : 'Turno da assegnare dai controlli'}
        </p>
      )}
      <div 
        className={cn(
            "p-2 md:p-4 bg-blue-950 rounded-xl shadow-2xl",
            isGameOver && "opacity-70"
        )}
      >
        <div className="grid grid-cols-7 gap-1 md:gap-3">
          {Array.from({ length: COLS }).map((_, colIndex) => (
             <button 
                key={`button-${colIndex}`}
                className="w-10 h-10 md:w-16 md:h-16 bg-card rounded-md mb-2 hover:bg-muted transition-colors focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() => handleForza4Move(colIndex)}
                disabled={isGameOver || board[0][colIndex] !== null}
                aria-label={`Fai cadere pedina nella colonna ${colIndex + 1}`}
             >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-1/2 h-1/2 mx-auto text-muted-foreground"><path d="M12 5v14m-7-7h14"/></svg>
             </button>
          ))}
          {board.flat().map((cell, index) => (
             <Cell key={`cell-${index}`} value={cell} />
          ))}
        </div>
      </div>
    </div>
  );
}
