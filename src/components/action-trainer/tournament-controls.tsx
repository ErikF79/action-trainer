
"use client";

import React from 'react';
import { useSettings } from "@/contexts/settings-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { RefreshCw, Play, Plus, Trash2, Trophy, AlertTriangle } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '../ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Alert, AlertDescription } from '../ui/alert';

export function TournamentControls() {
  const { 
    tournamentSettings, setTournamentSettings,
    quizSettings,
    startTournament, resetTournament
  } = useSettings();
  const { toast } = useToast();
  
  const { teams, addTeam, removeTeam, updateTeamName } = quizSettings; // We reuse the quiz teams structure
  const { status, mode } = tournamentSettings;

  const handleStartTournament = () => {
    if (teams.length < 2) {
      toast({ title: "Squadre insufficienti", description: "Sono necessarie almeno due squadre per iniziare un torneo.", variant: "destructive" });
      return;
    }
    startTournament();
    toast({ title: "Torneo Iniziato!", description: "Le partite sono state generate. Inserisci i risultati."});
  }
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Gestione Torneo</CardTitle>
        <CardDescription>Organizza un torneo a squadre.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        
        <Accordion type="multiple" className="w-full" defaultValue={['item-1']}>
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
                                disabled={status !== 'setup'}
                            />
                            <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => removeTeam(team.id)}
                                disabled={teams.length <= 2 || status !== 'setup'}
                            >
                                <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                        </div>
                    ))}
                   </div>
                   <Button onClick={addTeam} variant="outline" className="w-full" disabled={teams.length >= 10 || status !== 'setup'}>
                     <Plus className="mr-2" /> Aggiungi Squadra
                   </Button>
                </AccordionContent>
            </AccordionItem>
        </Accordion>
        
        <Separator/>

        <div className="space-y-2">
            <Label>Modalità Torneo</Label>
             <Select 
                value={mode} 
                onValueChange={(value) => setTournamentSettings(prev => ({...prev, mode: value as any}))}
                disabled={status !== 'setup'}
            >
                <SelectTrigger>
                    <SelectValue placeholder="Seleziona modalità" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="round-robin">Tutti contro tutti</SelectItem>
                    <SelectItem value="elimination">Eliminazione diretta</SelectItem>
                </SelectContent>
            </Select>
            {mode === 'elimination' && (
                 <Alert variant="default" className="mt-2 text-xs">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                        Per un tabellone bilanciato, usa un numero di squadre che sia una potenza di 2 (es. 2, 4, 8).
                    </AlertDescription>
                </Alert>
            )}
        </div>

        <div className="grid grid-cols-2 gap-2 pt-4">
            <Button onClick={handleStartTournament} disabled={status !== 'setup'}>
                <Play className="mr-2" />
                Inizia Torneo
            </Button>
            <Button onClick={resetTournament} variant="destructive">
                <RefreshCw className="mr-2" />
                Resetta Torneo
            </Button>
        </div>
      </CardContent>
    </Card>
  );
}
