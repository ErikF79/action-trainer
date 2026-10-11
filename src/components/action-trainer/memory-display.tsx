
"use client";

import React from 'react';
import { useSettings } from "@/contexts/settings-context";
import { Card, CardContent } from "../ui/card";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";
import { icons } from "lucide-react";
import { Trophy } from 'lucide-react';

const MemoryCard = ({ card, onClick, isFlipped }: { card: { symbol: keyof typeof icons, status: string }, onClick: () => void, isFlipped: boolean }) => {
    const Icon = icons[card.symbol];
    return (
        <div className="aspect-square [perspective:1000px]" onClick={onClick}>
            <div className={cn(
                "relative w-full h-full text-center transition-transform duration-500 [transform-style:preserve-3d]",
                isFlipped ? '[transform:rotateY(180deg)]' : ''
            )}>
                {/* Fronte della carta */}
                <div className="absolute w-full h-full rounded-xl flex items-center justify-center [backface-visibility:hidden] border-2 border-bubble bg-gradient-to-b from-bubble/90 to-bubble/55 shadow-md shadow-bubble/40">
                    <span className="text-3xl font-bold text-white drop-shadow-md">?</span>
                </div>
                {/* Retro della carta */}
                <div className={cn(
                    "absolute w-full h-full rounded-xl flex items-center justify-center [backface-visibility:hidden] [transform:rotateY(180deg)] border-2 bg-card",
                    card.status === 'matched'
                        ? 'border-court bg-court/20 shadow-glow-court'
                        : 'border-primary/60 shadow-md shadow-primary/25'
                )}>
                    {Icon && <Icon className="w-1/2 h-1/2" style={{ color: "hsl(var(--primary))" }} />}
                </div>
            </div>
        </div>
    );
};

export function MemoryDisplay() {
  const { memorySettings, handleMemoryCardFlip, quizSettings } = useSettings();
  const { grid, gridSize, flippedCards, scores, isGameOver } = memorySettings;
  const { teams } = quizSettings;

  const gridDimensions = {
    '4x4': 'grid-cols-4',
    '4x5': 'grid-cols-5',
    '6x6': 'grid-cols-6',
  };

  const getWinner = () => {
    if (!isGameOver) return null;
    const sortedScores = Object.entries(scores).sort(([, a], [, b]) => b - a);
    if (sortedScores.length === 0 || (sortedScores.length > 1 && sortedScores[0][1] === sortedScores[1][1])) {
        return "Pareggio!"; // Draw
    }
    const winnerId = parseInt(sortedScores[0][0], 10);
    return teams.find(t => t.id === winnerId)?.name || null;
  }

  const winnerName = getWinner();

  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-4 p-4">
       <div className="w-full flex justify-around items-center px-4 flex-wrap gap-4">
          {teams.map(team => (
            <div 
              key={team.id} 
              className="text-center p-3 bg-card rounded-lg shadow-md min-w-[150px] flex-1 border-b-4"
              style={{ borderColor: team.color }}
            >
                <h3 
                  className="text-lg font-semibold truncate"
                  style={{ color: team.color }}
                >
                  {team.name}
                </h3>
                <p 
                  className="text-4xl font-bold"
                  style={{ color: team.color }}
                >
                  {scores[team.id] || 0}
                </p>
            </div>
          ))}
      </div>

      {isGameOver && (
         <Card className="p-6 my-4 flex flex-col items-center gap-2 bg-primary/10 animate-in fade-in zoom-in-75">
             <Trophy className="w-10 h-10 text-primary" />
             <h2 className="text-2xl font-bold">Partita Finita!</h2>
             <p className="text-lg">{winnerName === 'Pareggio!' ? 'È un pareggio!' : `Vince ${winnerName}!`}</p>
         </Card>
      )}

      <div className={cn(
        "grid gap-2 md:gap-4 w-full max-w-xl",
        gridDimensions[gridSize]
      )}>
        {grid.map((card, index) => (
          <MemoryCard
            key={card.id}
            card={card}
            onClick={() => handleMemoryCardFlip(index)}
            isFlipped={card.status !== 'hidden'}
          />
        ))}
      </div>
    </div>
  );
}
