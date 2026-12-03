
"use client";

import React from 'react';
import { useSettings } from "@/contexts/settings-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { Label } from '../ui/label';
import { RefreshCw, Play, Plus, Trash2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';
import { Input } from '../ui/input';
import { Separator } from '../ui/separator';
import { TurnModeSelector } from './turn-mode-selector';

export function MemoryControls() {
  const { 
    memorySettings, setMemorySettings, startNewMemoryGame, 
    quizSettings
  } = useSettings();
  const { gridSize, isGameOver, currentPlayerId, turnMode } = memorySettings;
  const { teams, addTeam, removeTeam, updateTeamName } = quizSettings;

  const currentPlayer = teams.find(t => t.id === currentPlayerId);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Memory Game</CardTitle>
        <CardDescription>Trova tutte le coppie. A chi tocca?</CardDescription>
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
                                disabled={!isGameOver}
                            />
                            <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => removeTeam(team.id)}
                                disabled={teams.length <= 1 || !isGameOver}
                            >
                                <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                        </div>
                    ))}
                   </div>
                   <Button onClick={addTeam} variant="outline" className="w-full" disabled={teams.length >= 10 || !isGameOver}>
                     <Plus className="mr-2" /> Aggiungi Squadra
                   </Button>
                </AccordionContent>
            </AccordionItem>
        </Accordion>
        
        <Separator/>

        <TurnModeSelector
          value={turnMode}
          onChange={(m) => setMemorySettings(prev => ({ ...prev, turnMode: m }))}
        />

        <div className="space-y-2">
            <Label>Dimensione Griglia</Label>
            <Select 
                value={gridSize} 
                onValueChange={(value) => startNewMemoryGame(value as any)}
            >
                <SelectTrigger>
                    <SelectValue placeholder="Seleziona dimensione" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="4x4">4 x 4 (8 coppie)</SelectItem>
                    <SelectItem value="4x5">4 x 5 (10 coppie)</SelectItem>
                    <SelectItem value="6x6">6 x 6 (18 coppie)</SelectItem>
                </SelectContent>
            </Select>
        </div>

        <div className="p-3 text-center bg-muted rounded-md font-semibold">
           {isGameOver 
                ? "Partita Finita!" 
                : `Turno di: ${currentPlayer?.name || '...'}`
           }
        </div>

        <Button onClick={() => startNewMemoryGame(gridSize)} variant="secondary" className="w-full">
            <RefreshCw className="mr-2" />
            Nuova Partita
        </Button>

      </CardContent>
    </Card>
  );
}
