
"use client";

import { useSettings } from "@/contexts/settings-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { RefreshCw } from "lucide-react";
import { Label } from "../ui/label";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { TurnModeSelector } from "./turn-mode-selector";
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


export function TrisControls() {
  const { trisSettings, setTrisSettings, resetTrisGame } = useSettings();
  const { winner, currentPlayer, isGameOver, turnMode, turnActive } = trisSettings;
  // In conquistato, finché il turno non è assegnato nessun giocatore è selezionato.
  const selectedPlayer = turnMode === 'conquistato' && !turnActive ? '' : currentPlayer;

  const getStatusMessage = () => {
    if (winner) {
      if (winner === 'Draw') {
        return "Pareggio!";
      }
      return `Giocatore ${winner} vince!`;
    }
    if (isGameOver) {
        return "Partita finita!";
    }
    if (turnMode === 'conquistato' && !turnActive) {
      return "Turno da assegnare: scegli il giocatore che ha superato l'attività.";
    }
    return `È il turno del giocatore ${currentPlayer}`;
  };

  const handlePlayerChange = (value: string) => {
    if(!isGameOver) {
      setTrisSettings(prev => ({...prev, currentPlayer: value as 'X' | 'O', turnActive: true}))
    }
  }

  const handleTurnModeChange = (mode: 'classico' | 'conquistato') => {
    setTrisSettings(prev => ({
      ...prev,
      turnMode: mode,
      turnActive: mode === 'classico' ? true : false,
    }));
  }
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Gioco del Tris</CardTitle>
        <CardDescription>Un classico gioco di strategia. Seleziona quale giocatore deve fare la prossima mossa.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <TurnModeSelector value={turnMode} onChange={handleTurnModeChange} />

        <div className="space-y-3">
            <Label>{turnMode === 'conquistato' ? 'Assegna il turno a' : 'Prossimo a muovere'}</Label>
            <RadioGroup 
                value={selectedPlayer} 
                onValueChange={handlePlayerChange}
                className="grid grid-cols-2 gap-4"
                disabled={isGameOver}
            >
                <Label htmlFor="playerX" className={cn(
                    "flex items-center gap-3 cursor-pointer p-3 rounded-md border-2 bg-card transition-colors",
                    selectedPlayer === 'X' ? 'border-primary bg-primary/10' : 'border-border'
                )}>
                    <RadioGroupItem value="X" id="playerX" className="sr-only" />
                    <div className="w-6 h-6"><IconX className="text-primary" /></div>
                    <span>Giocatore X</span>
                </Label>
                
                <Label htmlFor="playerO" className={cn(
                    "flex items-center gap-3 cursor-pointer p-3 rounded-md border-2 bg-card transition-colors",
                    selectedPlayer === 'O' ? 'border-accent bg-accent/10' : 'border-border'
                )}>
                    <RadioGroupItem value="O" id="playerO" className="sr-only" />
                    <div className="w-6 h-6"><IconO className="text-accent" /></div>
                    <span>Giocatore O</span>
                </Label>
            </RadioGroup>
        </div>

        <div className="text-center p-4 bg-muted rounded-md">
            <p className="font-semibold text-lg">{getStatusMessage()}</p>
        </div>
        
        <Button onClick={resetTrisGame} variant="outline" className="w-full">
            <RefreshCw className="mr-2" />
            Nuova Partita
        </Button>
      </CardContent>
    </Card>
  );
}
