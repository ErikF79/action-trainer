"use client";

import React, { useState } from 'react';
import {
  useSettings,
  MASTERMIND_DIFFICULTIES,
  MASTERMIND_COLOR_NAMES,
  type MastermindDifficulty,
} from "@/contexts/settings-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { KeyRound, RefreshCw } from 'lucide-react';
import { TurnModeSelector } from './turn-mode-selector';
import { cn } from '@/lib/utils';

export function MastermindControls() {
  const {
    mastermindSettings,
    setMastermindSettings,
    startMastermindGame,
    quizSettings,
  } = useSettings();
  const { difficulty, status, mode, length, palette, maxAttempts, guesses, currentTeamId, scores } = mastermindSettings;
  const { teams } = quizSettings;
  const [secretCode, setSecretCode] = useState('');

  const currentTeam = teams.find(t => t.id === currentTeamId);
  const conf = MASTERMIND_DIFFICULTIES[difficulty];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-bubble" />
          Mastermind
        </CardTitle>
        <CardDescription>
          Indovina il codice segreto colore per colore, un tentativo alla volta.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Difficoltà</Label>
          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(MASTERMIND_DIFFICULTIES) as MastermindDifficulty[]).map(d => (
              <button
                key={d}
                type="button"
                disabled={status === 'playing'}
                onClick={() => setMastermindSettings(prev => ({ ...prev, difficulty: d }))}
                className={cn(
                  "rounded-md border-2 px-2 py-2 text-sm font-semibold transition-colors",
                  difficulty === d
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-card text-muted-foreground hover:border-primary/40",
                  status === 'playing' && "opacity-50 cursor-not-allowed"
                )}
              >
                {MASTERMIND_DIFFICULTIES[d].label}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            {conf.length} caselle · {conf.colors} colori · {conf.attempts} tentativi
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="mm-secret">Codice segreto (opzionale)</Label>
          <Input
            id="mm-secret"
            placeholder={palette.slice(0, length).join('')}
            value={secretCode}
            onChange={(e) => setSecretCode(e.target.value.toUpperCase().replace(/\s+/g, ''))}
            disabled={status === 'playing'}
            className="font-mono tracking-widest uppercase"
          />
          <p className="text-xs text-muted-foreground">
            Lascia vuoto per un codice casuale. Colori ammessi: {palette.map(c => MASTERMIND_COLOR_NAMES[c]).join(', ')}.
          </p>
        </div>

        <TurnModeSelector
          value={mode}
          onChange={(m) => setMastermindSettings(prev => ({ ...prev, mode: m }))}
        />

        <div className="space-y-2">
          <Label>Squadra in turno</Label>
          <div className="flex items-center gap-2 p-2.5 bg-muted rounded-md">
            <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: currentTeam?.color ?? 'transparent' }} />
            <span className="font-semibold">{currentTeam?.name ?? '—'}</span>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Punteggi</Label>
          <div className="space-y-1.5">
            {teams.map(team => (
              <div key={team.id} className="flex items-center justify-between text-sm bg-muted rounded-md px-3 py-1.5">
                <span className="flex items-center gap-2 min-w-0">
                  <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: team.color }} />
                  <span className="truncate">{team.name}</span>
                </span>
                <span className="font-mono font-semibold shrink-0 ml-2">{scores[team.id] ?? 0}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-3 text-center bg-muted rounded-md text-sm font-semibold">
          Tentativi: {guesses.length} / {maxAttempts}
          {status === 'won' && <span className="text-primary"> · Codice indovinato!</span>}
          {status === 'lost' && <span className="text-destructive"> · Tentativi esauriti</span>}
        </div>

        <Button onClick={() => startMastermindGame(difficulty, secretCode || undefined)} className="w-full">
          <RefreshCw className="mr-2" />
          {status === 'idle' ? 'Inizia Partita' : 'Nuova Partita'}
        </Button>
      </CardContent>
    </Card>
  );
}
