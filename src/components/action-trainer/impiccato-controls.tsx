"use client";

import React, { useState } from 'react';
import { useSettings, HANGMAN_MAX_ERRORS } from "@/contexts/settings-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { RefreshCw, Eye, EyeOff, Skull } from 'lucide-react';
import { Textarea } from '../ui/textarea';
import { TurnModeSelector } from './turn-mode-selector';
import { cn } from '@/lib/utils';

export function ImpiccatoControls() {
  const {
    impiccatoSettings,
    setImpiccatoSettings,
    startNewImpiccatoGame,
    quizSettings,
  } = useSettings();
  const { phraseToGuess, status, mode, currentTeamId, scores, errorsByTeam } = impiccatoSettings;
  const { teams } = quizSettings;
  const [isPhraseVisible, setIsPhraseVisible] = useState(false);

  const currentTeam = teams.find(t => t.id === currentTeamId);

  const handlePhraseChange = (e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) => {
    setImpiccatoSettings(prev => ({ ...prev, phraseToGuess: e.target.value }));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Skull className="w-5 h-5 text-candy" />
          Impiccato
        </CardTitle>
        <CardDescription>
          Indovina la parola lettera per lettera: ogni squadra ha {HANGMAN_MAX_ERRORS} errori a disposizione.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <TurnModeSelector
          value={mode}
          onChange={(m) => setImpiccatoSettings(prev => ({ ...prev, mode: m }))}
        />

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="phrase-input">Frase da Indovinare</Label>
            <Button variant="ghost" size="icon" onClick={() => setIsPhraseVisible(prev => !prev)} className="w-8 h-8">
              {isPhraseVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span className="sr-only">{isPhraseVisible ? "Nascondi frase" : "Mostra frase"}</span>
            </Button>
          </div>
          {isPhraseVisible ? (
            <Textarea
              id="phrase-input"
              placeholder="Scrivi qui la frase..."
              value={phraseToGuess}
              onChange={handlePhraseChange}
              rows={3}
              className="animate-in fade-in"
            />
          ) : (
            <Input
              id="phrase-input"
              type="password"
              placeholder="Frase nascosta"
              value={phraseToGuess}
              onChange={handlePhraseChange}
              className="animate-in fade-in"
            />
          )}
        </div>

        <div className="space-y-2">
          <Label>Tocca a</Label>
          <div className="flex items-center gap-2 p-2.5 bg-muted rounded-md">
            <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: currentTeam?.color ?? 'transparent' }} />
            <span className="font-semibold">{currentTeam?.name ?? '—'}</span>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Errori per squadra</Label>
          <div className="space-y-1.5">
            {teams.map(team => {
              const errors = errorsByTeam[team.id] ?? 0;
              const eliminated = errors >= HANGMAN_MAX_ERRORS;
              return (
                <div key={team.id} className="flex items-center justify-between text-sm bg-muted rounded-md px-3 py-1.5">
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: team.color }} />
                    <span className="truncate">{team.name}</span>
                  </span>
                  <span className={cn(
                    "font-mono font-semibold shrink-0 ml-2",
                    eliminated ? "text-destructive" : errors > 0 ? "text-accent" : "text-muted-foreground"
                  )}>
                    {errors}/{HANGMAN_MAX_ERRORS}{eliminated ? ' · fuori' : ''}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="p-3 text-center bg-muted rounded-md text-sm font-semibold">
          <p>Punti: {teams.map(t => `${t.name} ${scores[t.id] ?? 0}`).join(' · ')}</p>
        </div>

        <Button onClick={startNewImpiccatoGame} className="w-full">
          <RefreshCw className="mr-2" />
          Nuova Partita
        </Button>
      </CardContent>
    </Card>
  );
}
