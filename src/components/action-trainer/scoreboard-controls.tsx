
"use client";

import React from 'react';
import { useSettings } from "@/contexts/settings-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { RefreshCw, Play, Plus, Trash2, Pause } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';
import { Separator } from '../ui/separator';
import { useToast } from '@/hooks/use-toast';

export function ScoreboardControls() {
  const { 
    scoreboardSettings, setScoreboardSettings, 
    addScoreboardTeam, removeScoreboardTeam, updateScoreboardTeamName,
    startScoreboard, pauseScoreboard, resetScoreboard,
  } = useSettings();
  
  const { teams, status, winCondition, targetScore, timeLimit } = scoreboardSettings;
  const { toast } = useToast();

  const handleStart = () => {
    if (teams.length < 2) {
      toast({ title: "Squadre insufficienti", description: "Sono necessarie almeno due squadre.", variant: "destructive" });
      return;
    }
    startScoreboard();
  };

  const handlePause = () => {
    pauseScoreboard();
  };

  const isSettingsDisabled = status === 'running' || status === 'paused';

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tabellone Punteggi</CardTitle>
        <CardDescription>Configura la tua gara a squadre.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">

         <Accordion type="multiple" defaultValue={['item-1']} className="w-full">
            <AccordionItem value="item-1">
                <AccordionTrigger>Gestione Squadre ({teams.length})</AccordionTrigger>
                <AccordionContent className="space-y-4 pt-4">
                   <div className="space-y-3 max-h-48 overflow-y-auto pr-2">
                    {teams.map(team => (
                        <div key={team.id} className="flex items-center gap-2">
                            <div className="w-4 h-4 rounded-sm" style={{ backgroundColor: team.color }} />
                            <Input 
                                value={team.name}
                                onChange={(e) => updateScoreboardTeamName(team.id, e.target.value)}
                                placeholder="Nome Squadra"
                                disabled={isSettingsDisabled}
                            />
                            <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => removeScoreboardTeam(team.id)}
                                disabled={teams.length <= 1 || isSettingsDisabled}
                            >
                                <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                        </div>
                    ))}
                   </div>
                   <Button onClick={addScoreboardTeam} variant="outline" className="w-full" disabled={teams.length >= 10 || isSettingsDisabled}>
                     <Plus className="mr-2" /> Aggiungi Squadra
                   </Button>
                </AccordionContent>
            </AccordionItem>
        </Accordion>
        
        <Separator/>
        
        <div className="space-y-2">
            <Label>Condizione di Vittoria</Label>
            <Select 
                value={winCondition} 
                onValueChange={(value) => setScoreboardSettings(prev => ({...prev, winCondition: value as any}))}
                disabled={isSettingsDisabled}
            >
                <SelectTrigger>
                    <SelectValue placeholder="Seleziona condizione" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="targetScore">Punteggio Target</SelectItem>
                    <SelectItem value="timeLimit">Limite di Tempo</SelectItem>
                    <SelectItem value="manual">Manuale</SelectItem>
                </SelectContent>
            </Select>
        </div>
        
        {winCondition === 'targetScore' && (
          <div className="space-y-2 animate-in fade-in">
            <Label htmlFor="target-score">Punteggio da Raggiungere</Label>
            <Input 
              id="target-score"
              type="number"
              value={targetScore}
              onChange={(e) => setScoreboardSettings(prev => ({ ...prev, targetScore: parseInt(e.target.value, 10) || 10 }))}
              min="1"
              disabled={isSettingsDisabled}
            />
          </div>
        )}

        {winCondition === 'timeLimit' && (
          <div className="space-y-2 animate-in fade-in">
            <Label htmlFor="time-limit">Tempo Limite (secondi)</Label>
            <Input 
              id="time-limit"
              type="number"
              value={timeLimit}
              onChange={(e) => setScoreboardSettings(prev => ({ ...prev, timeLimit: parseInt(e.target.value, 10) || 60 }))}
              min="1"
              disabled={isSettingsDisabled}
            />
          </div>
        )}

        <div className="grid grid-cols-2 gap-2 pt-4">
            <Button onClick={status === 'running' ? handlePause : handleStart} variant="secondary">
                {status === 'running' ? <Pause className="mr-2" /> : <Play className="mr-2" />}
                {status === 'running' ? 'Pausa' : (status === 'paused' ? 'Riprendi' : 'Inizia')}
            </Button>
            <Button onClick={resetScoreboard} variant="destructive">
                <RefreshCw className="mr-2" />
                Resetta
            </Button>
        </div>

      </CardContent>
    </Card>
  );
}
