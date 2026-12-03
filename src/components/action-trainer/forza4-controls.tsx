
"use client";

import { useSettings } from "@/contexts/settings-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { RefreshCw } from "lucide-react";
import { Label } from "../ui/label";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { TurnModeSelector } from "./turn-mode-selector";
import { cn } from "@/lib/utils";

const PlayerIcon = ({ color }: { color: 'red' | 'yellow' }) => (
    <div className={cn(
        "w-6 h-6 rounded-full border-2 border-white/50 shadow-md",
        color === 'red' ? 'bg-destructive' : 'bg-accent'
    )} />
);


export function Forza4Controls() {
  const { forza4Settings, setForza4Settings, resetForza4Game } = useSettings();
  const { winner, currentPlayer, isGameOver, turnMode, turnActive } = forza4Settings;
  // In conquistato, finché il turno non è assegnato nessun giocatore è selezionato.
  const selectedPlayer = turnMode === 'conquistato' && !turnActive ? '' : currentPlayer;

  const getStatusMessage = () => {
    if (winner) {
      if (winner === 'Draw') {
        return "Pareggio!";
      }
      return `Giocatore ${winner === 'Red' ? 'Rosso' : 'Giallo'} vince!`;
    }
    if (isGameOver) {
        return "Partita finita!";
    }
    if (turnMode === 'conquistato' && !turnActive) {
      return "Turno da assegnare: scegli il giocatore che ha superato l'attività.";
    }
    return `È il turno del giocatore ${currentPlayer === 'Red' ? 'Rosso' : 'Giallo'}`;
  };

  const handlePlayerChange = (value: string) => {
    if(!isGameOver) {
       setForza4Settings(prev => ({...prev, currentPlayer: value as 'Red' | 'Yellow', turnActive: true}))
    }
  }

  const handleTurnModeChange = (mode: 'classico' | 'conquistato') => {
    setForza4Settings(prev => ({
      ...prev,
      turnMode: mode,
      turnActive: mode === 'classico' ? true : false,
    }));
  }
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Gioco del Forza 4</CardTitle>
        <CardDescription>Unisci quattro pedine per vincere.</CardDescription>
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
                <Label htmlFor="playerRed" className={cn(
                    "flex items-center gap-3 cursor-pointer p-3 rounded-md border-2 bg-card transition-colors",
                    selectedPlayer === 'Red' ? 'border-destructive bg-destructive/10' : 'border-border'
                )}>
                    <RadioGroupItem value="Red" id="playerRed" className="sr-only" />
                    <PlayerIcon color="red" />
                    <span>Giocatore Rosso</span>
                </Label>
                
                <Label htmlFor="playerYellow" className={cn(
                    "flex items-center gap-3 cursor-pointer p-3 rounded-md border-2 bg-card transition-colors",
                    selectedPlayer === 'Yellow' ? 'border-accent bg-accent/10' : 'border-border'
                )}>
                    <RadioGroupItem value="Yellow" id="playerYellow" className="sr-only" />
                    <PlayerIcon color="yellow" />
                    <span>Giocatore Giallo</span>
                </Label>
            </RadioGroup>
        </div>

        <div className="text-center p-4 bg-muted rounded-md">
            <p className="font-semibold text-lg">{getStatusMessage()}</p>
        </div>
        
        <Button onClick={resetForza4Game} variant="outline" className="w-full">
            <RefreshCw className="mr-2" />
            Nuova Partita
        </Button>
      </CardContent>
    </Card>
  );
}
