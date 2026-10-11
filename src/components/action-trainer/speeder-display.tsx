
"use client";

import React, { useEffect } from "react";
import { useSettings } from "@/contexts/settings-context";
import { Card, CardContent } from "../ui/card";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";
import { Award, Timer, Play, Trophy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const formatTime = (milliseconds: number | null) => {
    if (milliseconds === null) return "0.0";
    if (milliseconds < 0) milliseconds = 0;
    return (milliseconds / 1000).toFixed(1);
};

export function SpeederDisplay() {
  const { 
    speederSettings, 
    quizSettings,
    resetSpeederGame,
    handleSpeederButtonClick,
    startSpeederRound
  } = useSettings();
  const { gameState, timerValue, roundRecord, recordHolderId, currentRoundWinnerId, finalScores, currentRound } = speederSettings;
  const { teams } = quizSettings;
  const { toast } = useToast();

  const recordHolder = teams.find(t => t.id === recordHolderId);
  const roundWinner = teams.find(t => t.id === currentRoundWinnerId);
  
  const sortedFinalScores = finalScores ? [...finalScores].sort((a,b) => b.totalScore - a.totalScore) : [];

  useEffect(() => {
    if (roundWinner && roundRecord !== null && speederSettings.timerValue <= roundRecord) {
        toast({
            title: "Nuovo Record!",
            description: `${roundWinner.name} ha stabilito un nuovo record di ${formatTime(roundRecord)}s!`,
        });
    }
  }, [currentRoundWinnerId, roundRecord, speederSettings.timerValue, roundWinner, toast]);


  const mainScreenContent = () => {
    switch(gameState) {
      case 'idle':
        return (
          <Card className="p-8 md:p-12 flex flex-col items-center gap-6 shadow-2xl animate-in fade-in zoom-in-75 w-full max-w-md">
            <Trophy className="w-16 h-16 text-accent" />
            <h2 className="text-4xl font-bold text-center">Gioco di Velocità</h2>
            <p className="text-muted-foreground text-center">
                Quando lo schermo cambia colore, premi il pulsante della tua squadra il più velocemente possibile!
            </p>
            <Button size="lg" className="mt-4" onClick={startSpeederRound}>
                <Play className="mr-2"/>
                Inizia Partita
            </Button>
          </Card>
        );
      case 'gameOver':
         return (
          <Card className="p-8 md:p-12 flex flex-col items-center gap-6 shadow-2xl animate-in fade-in zoom-in-75 w-full max-w-lg">
            <h2 className="text-4xl font-bold text-center flex items-center gap-3"><Trophy className="text-accent" /> Partita Finita!</h2>
            <div className="w-full space-y-2">
                {sortedFinalScores.map((score, index) => (
                    <div key={score.team.id} className="flex justify-between items-center bg-muted/50 p-3 rounded-md">
                        <div className="flex items-center gap-3">
                           <span className="font-bold text-lg w-6 text-center">{index + 1}.</span>
                           <div className="w-4 h-4 rounded-sm" style={{ backgroundColor: score.team.color }}/>
                           <span className="font-semibold">{score.team.name}</span>
                        </div>
                        <div className="text-right">
                           <span className="font-bold text-lg">{score.totalScore}</span>
                           <p className="text-xs text-muted-foreground">{score.baseScore} pts + {score.bonus} bonus</p>
                        </div>
                    </div>
                ))}
            </div>
            <Button size="lg" className="mt-4" onClick={resetSpeederGame}>
                <Play className="mr-2"/>
                Gioca Ancora
            </Button>
          </Card>
        );
      case 'waiting':
        return <h2 className="text-5xl md:text-7xl font-bold text-center text-muted-foreground/80 animate-pulse">Preparati...</h2>;
      case 'running':
      case 'roundOver':
        return (
          <div className="text-center flex flex-col items-center gap-4">
            <div className="text-7xl md:text-9xl font-black font-mono leading-none select-none text-foreground transition-colors duration-300">
                {formatTime(timerValue)}
            </div>
            {gameState === 'roundOver' && roundWinner ? (
                 <p className="text-2xl md:text-4xl font-bold -mt-4 animate-in fade-in zoom-in-50" style={{ color: roundWinner.color }}>Vince {roundWinner.name}!</p>
            ) : (
                <div className="flex items-center justify-center gap-4 text-xl md:text-2xl font-bold font-headline text-muted-foreground/90 -mt-4">
                  <Award className="text-accent" />
                  <span>
                    Record: {formatTime(roundRecord)}
                    {recordHolder && ` (${recordHolder.name})`}
                  </span>
                </div>
            )}
        </div>
        );
    }
  }


  return (
    <div className={cn(
        "w-full h-full flex flex-col items-center justify-between p-4 md:p-8 gap-4 relative transition-colors duration-200",
        gameState === 'waiting' && 'bg-accent/10',
        (gameState === 'running' || gameState === 'roundOver') && 'bg-primary'
    )}>
       {/* Scoreboard */}
       {(gameState !== 'idle' && gameState !== 'gameOver' && currentRound > 0) && (
         <div className="w-full flex justify-center items-center px-4 flex-wrap gap-2 md:gap-4 z-10">
            {teams.map(team => (
              <div 
                key={team.id} 
                className={cn(
                    "text-center p-3 bg-card rounded-lg shadow-md min-w-[120px] flex-1 border-b-4 max-w-[200px] transition-transform duration-300",
                    speederSettings.currentRoundWinnerId === team.id && "scale-110"
                )}
                style={{ borderColor: team.color }}
              >
                  <h3 className="text-md font-semibold truncate" style={{ color: team.color }}>
                    {team.name}
                  </h3>
                  <p className="text-3xl font-bold" style={{ color: team.color }}>
                    {speederSettings.teams.find(rt => rt.id === team.id)?.score || 0}
                  </p>
              </div>
            ))}
        </div>
       )}

      {/* Main Display */}
      <div className="flex-1 flex items-center justify-center w-full">
        {mainScreenContent()}
      </div>
      
       {/* Team Buttons */}
       <div className="w-full flex justify-center items-center flex-wrap gap-4 z-10 pb-4">
        {gameState === 'running' && teams.map((team) => (
           <Button
            key={team.id}
            onClick={() => handleSpeederButtonClick(team.id)}
            className="h-20 md:h-24 text-lg font-bold shadow-2xl text-primary-foreground animate-in fade-in zoom-in-50 flex-1 basis-1/4 max-w-xs"
            style={{ backgroundColor: team.color }}
           >
               <span className="truncate w-full text-center">{team.name}</span>
           </Button>
        ))}
       </div>
    </div>
  );
}
