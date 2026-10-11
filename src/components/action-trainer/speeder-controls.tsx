
"use client";

import React from 'react';
import { useSettings } from "@/contexts/settings-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { RefreshCw, Play, Plus, Trash2 } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '../ui/separator';

export function SpeederControls() {
  const { 
    speederSettings, setSpeederSettings, 
    quizSettings,
    startSpeederRound, resetSpeederGame
  } = useSettings();
  const { toast } = useToast();
  
  const { teams, addTeam, removeTeam, updateTeamName } = quizSettings; // We reuse the quiz teams structure
  const { totalRounds, gameState, currentRound } = speederSettings;

  const handleRoundsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rounds = parseInt(e.target.value, 10);
    if (rounds > 0) {
      setSpeederSettings(prev => ({...prev, totalRounds: rounds}));
    }
  }
  
  const handleStartRound = () => {
    if (teams.length < 2) {
      toast({ title: "Squadre insufficienti", description: "Sono necessarie almeno due squadre per giocare.", variant: "destructive" });
      return;
    }
    startSpeederRound();
  }

  const getStartButtonText = () => {
    if (gameState === 'idle' || gameState === 'gameOver') return 'Inizia Partita';
    if (gameState === 'roundOver') return 'Prossimo Round';
    return 'Round in Corso';
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Speeder Game</CardTitle>
        <CardDescription>Il più veloce vince il round. Chi ha il record ottiene un bonus.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        
        <Accordion type="multiple" className="w-full">
            <AccordionItem value="item-1">
                <AccordionTrigger>Gestione Squadre ({teams.length})</AccordionTrigger>
                <AccordionContent className="space-y-4 pt-4">
                   <div className="space-y-3 max-h-48 overflow-y-auto pr-2">
                    {teams.map(team => (
                        <div key={team.id} className="flex items-center gap-2">
                            <div className="w-4 h-4 rounded-sm" style={{ backgroundColor: team.color }} />
                            <Input 
                                value={team.name}
                                onChange={(e) => updateTeamName(team.id, e.target.value)}
                                placeholder="Nome Squadra"
                                disabled={gameState !== 'idle'}
                            />
                            <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => removeTeam(team.id)}
                                disabled={teams.length <= 1 || gameState !== 'idle'}
                            >
                                <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                        </div>
                    ))}
                   </div>
                   <Button onClick={() => addTeam()} variant="outline" className="w-full" disabled={teams.length >= 10 || gameState !== 'idle'}>
                     <Plus className="mr-2" /> Aggiungi Squadra
                   </Button>
                </AccordionContent>
            </AccordionItem>
        </Accordion>
        
        <Separator/>

        <div className="space-y-2">
          <Label htmlFor="total-rounds">Numero di Round</Label>
          <Input 
            id="total-rounds"
            type="number"
            value={totalRounds}
            onChange={handleRoundsChange}
            min="1"
            disabled={gameState !== 'idle'}
          />
        </div>
        
        <div className="p-2 text-center bg-muted rounded-md font-semibold">
           Round: {currentRound} / {totalRounds}
        </div>

        <div className="grid grid-cols-2 gap-2">
            <Button onClick={handleStartRound} disabled={gameState === 'running' || gameState === 'waiting'}>
                <Play className="mr-2" />
                {getStartButtonText()}
            </Button>
            <Button onClick={resetSpeederGame} variant="destructive">
                <RefreshCw className="mr-2" />
                Resetta Partita
            </Button>
        </div>
      </CardContent>
    </Card>
  );
}
