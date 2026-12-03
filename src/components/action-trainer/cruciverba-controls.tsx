"use client";

import React, { useState } from 'react';
import {
  useSettings,
  CROSSWORD_WORD_POINTS,
  CROSSWORD_LETTER_COST,
} from "@/contexts/settings-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { useToast } from '@/hooks/use-toast';
import { SpellCheck, Plus, Trash2, Play, SkipForward } from 'lucide-react';
import { TurnModeSelector } from './turn-mode-selector';
import { cn } from '@/lib/utils';

interface LocalEntry {
  clue: string;
  answer: string;
}

export function CruciverbaControls() {
  const {
    cruciverbaSettings,
    setCruciverbaSettings,
    startCrosswordGame,
    revealCrosswordLetter,
    passCrosswordTurn,
    quizSettings,
  } = useSettings();
  const { title, entries, cells, status, mode, scores, currentTeamId, lastMessage, dropped, movesPlayed } = cruciverbaSettings;
  const { teams } = quizSettings;
  const { toast } = useToast();

  const [localTitle, setLocalTitle] = useState('');
  const [localEntries, setLocalEntries] = useState<LocalEntry[]>([]);
  const [clue, setClue] = useState('');
  const [answer, setAnswer] = useState('');

  const currentTeam = teams.find(t => t.id === currentTeamId);
  const isPlaying = status === 'playing';

  const schemaLetters = [...new Set(cells.map(c => c.letter))].sort();
  const revealedLetters = new Set(cells.filter(c => c.revealed).map(c => c.letter));
  const nextCost = movesPlayed === 0 ? 0 : CROSSWORD_LETTER_COST;

  const handleAddEntry = () => {
    if (!clue.trim() || !answer.trim()) {
      toast({ title: "Indizio o risposta mancante", description: "Compila sia l'indizio che la parola.", variant: "destructive" });
      return;
    }
    setLocalEntries(prev => [...prev, { clue: clue.trim(), answer: answer.trim() }]);
    setClue('');
    setAnswer('');
  };

  const handleRemoveEntry = (index: number) => {
    setLocalEntries(prev => prev.filter((_, i) => i !== index));
  };

  const handleStart = () => {
    if (localEntries.length < 2) {
      toast({ title: "Poche parole", description: "Servono almeno due parole con il loro indizio.", variant: "destructive" });
      return;
    }
    startCrosswordGame(localTitle.trim() || 'Cruciverba', localEntries);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <SpellCheck className="w-5 h-5 text-court" />
          Cruciverba
        </CardTitle>
        <CardDescription>
          Schema a incroci reali: indovina le parole intere, la prima lettera è gratis per chi apre la partita.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <TurnModeSelector
          value={mode}
          onChange={(m) => setCruciverbaSettings(prev => ({ ...prev, mode: m }))}
        />

        {/* Editor del schema */}
        <div className="space-y-2">
          <Label htmlFor="cw-title">Titolo dello schema</Label>
          <Input
            id="cw-title"
            placeholder="Es. Animali della fattoria"
            value={localTitle}
            onChange={(e) => setLocalTitle(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label>Parole e indizi ({localEntries.length})</Label>
          <div className="space-y-2">
            {localEntries.map((entry, index) => (
              <div key={index} className="flex items-center gap-2 text-sm bg-muted rounded-md px-2.5 py-1.5">
                <span className="font-mono font-bold shrink-0 text-muted-foreground">{index + 1}.</span>
                <span className="truncate flex-1">{entry.clue}</span>
                <span className="font-mono font-semibold shrink-0">{entry.answer}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 shrink-0"
                  onClick={() => handleRemoveEntry(index)}
                  aria-label={`Rimuovi ${entry.answer}`}
                >
                  <Trash2 className="w-3.5 h-3.5 text-destructive" />
                </Button>
              </div>
            ))}
          </div>
          <Label htmlFor="cw-clue">Indizio</Label>
          <Input
            id="cw-clue"
            placeholder="Es. Latte"
            value={clue}
            onChange={(e) => setClue(e.target.value)}
          />
          <Label htmlFor="cw-answer">Risposta</Label>
          <div className="flex gap-2">
            <Input
              id="cw-answer"
              placeholder="Es. mucca"
              value={answer}
              onChange={(e) => setAnswer(e.target.value.toUpperCase())}
              onKeyDown={(e) => { if (e.key === 'Enter') handleAddEntry(); }}
              className="font-mono uppercase"
            />
            <Button variant="outline" size="icon" onClick={handleAddEntry} aria-label="Aggiungi parola">
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <Button onClick={handleStart} className="w-full" disabled={localEntries.length < 2}>
          <Play className="mr-2" />
          {isPlaying ? 'Rigenera schema' : 'Genera schema'}
        </Button>

        {isPlaying && (
          <>
            <div className="space-y-2">
              <Label>Acquista lettera</Label>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{title} · {entries.length} parole · mossa {movesPlayed + 1}</span>
                <span className="font-semibold">
                  {nextCost === 0 ? 'Prima lettera gratis' : `Costo: ${nextCost} punti`}
                </span>
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {schemaLetters.map(letter => {
                  const isRevealed = revealedLetters.has(letter);
                  return (
                    <button
                      key={letter}
                      type="button"
                      disabled={isRevealed || (nextCost > 0 && currentTeamId !== null && (scores[currentTeamId] ?? 0) < nextCost)}
                      onClick={() => revealCrosswordLetter(letter)}
                      className={cn(
                        "h-9 rounded-md border-2 font-bold text-sm transition-colors",
                        isRevealed
                          ? "border-court/50 bg-court/15 text-court/60 line-through cursor-not-allowed"
                          : "border-border bg-card hover:border-primary hover:text-primary",
                        "disabled:opacity-40 disabled:cursor-not-allowed"
                      )}
                      aria-label={isRevealed ? `${letter} già rivelata` : `Compra lettera ${letter}`}
                    >
                      {letter}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Tocca a</Label>
              <div className="flex items-center gap-2 p-2.5 bg-muted rounded-md">
                <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: currentTeam?.color ?? 'transparent' }} />
                <span className="font-semibold">{currentTeam?.name ?? '—'}</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Punteggi</Label>
              {teams.map(team => (
                <div key={team.id} className="flex items-center justify-between text-sm bg-muted rounded-md px-3 py-1.5">
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: team.color }} />
                    <span className="truncate">{team.name}</span>
                  </span>
                  <span className="font-mono font-semibold shrink-0 ml-2">{scores[team.id] ?? 0}</span>
                </div>
              ))}
              <p className="text-xs text-muted-foreground pt-1">
                Parola indovinata: +{CROSSWORD_WORD_POINTS} punti · lettera: −{CROSSWORD_LETTER_COST} punti
              </p>
            </div>

            {dropped.length > 0 && (
              <p className="text-xs text-muted-foreground bg-muted rounded-md p-2.5">
                Escluse dallo schema (nessun incrocio): {dropped.join(', ')}
              </p>
            )}

            {lastMessage && (
              <p className="text-sm text-center font-medium bg-muted rounded-md p-2.5">{lastMessage}</p>
            )}

            <Button onClick={passCrosswordTurn} variant="outline" className="w-full">
              <SkipForward className="mr-2" />
              Passa il turno
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
