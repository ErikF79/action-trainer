"use client";

import React, { useState } from 'react';
import { useSettings, MASTERMIND_COLOR_NAMES } from "@/contexts/settings-context";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";
import { CheckCircle, XCircle } from "lucide-react";

const DOT_STYLES: Record<string, string> = {
  R: 'bg-red-500 border-red-600',
  G: 'bg-emerald-500 border-emerald-600',
  B: 'bg-blue-500 border-blue-600',
  Y: 'bg-yellow-400 border-yellow-500',
  O: 'bg-orange-500 border-orange-600',
  P: 'bg-purple-500 border-purple-600',
};

const CodeDot = ({ color, className }: { color: string | null; className?: string }) => (
  <span
    className={cn(
      "inline-block w-7 h-7 md:w-9 md:h-9 rounded-full border-2 shadow-inner",
      color ? DOT_STYLES[color] ?? 'bg-muted border-border' : 'bg-background/70 border-dashed border-border',
      className
    )}
    aria-label={color ? MASTERMIND_COLOR_NAMES[color] ?? color : 'vuoto'}
  />
);

export function MastermindDisplay() {
  const { mastermindSettings, handleMastermindGuess, startMastermindGame, quizSettings } = useSettings();
  const { code, length, palette, maxAttempts, guesses, status, mode, currentTeamId, difficulty, scores } = mastermindSettings;
  const { teams } = quizSettings;

  const [currentGuess, setCurrentGuess] = useState<(string | null)[]>(() => Array(length).fill(null));

  const currentTeam = teams.find(t => t.id === currentTeamId);
  const isPlaying = status === 'playing';
  const revealCode = status === 'won' || status === 'lost';

  // Reset della riga corrente se cambia la lunghezza (nuova partita).
  React.useEffect(() => {
    setCurrentGuess(Array(length).fill(null));
  }, [length, status]);

  const fillNext = (color: string) => {
    const idx = currentGuess.findIndex(c => c === null);
    if (idx === -1) return;
    const next = [...currentGuess];
    next[idx] = color;
    setCurrentGuess(next);
  };

  const clearSlot = (idx: number) => {
    const next = [...currentGuess];
    next[idx] = null;
    setCurrentGuess(next);
  };

  const canSubmit = isPlaying && currentGuess.every(c => c !== null);

  const submit = () => {
    if (!canSubmit) return;
    handleMastermindGuess(currentGuess as string[]);
    setCurrentGuess(Array(length).fill(null));
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-3 md:gap-6 p-4 overflow-y-auto">

      {/* Stato e turno */}
      <div className="flex flex-wrap items-center justify-center gap-2 md:gap-3">
        {teams.map(team => (
          <span
            key={team.id}
            className={cn(
              "flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-semibold",
              team.id === currentTeamId && isPlaying
                ? "border-primary bg-primary/15 text-primary shadow-glow-ball"
                : "border-border bg-card"
            )}
          >
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: team.color }} />
            {team.name}
            <span className="font-mono">{scores[team.id] ?? 0}</span>
          </span>
        ))}
        <span className="rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-muted-foreground">
          {guesses.length}/{maxAttempts} tentativi
        </span>
        {mode === 'conquistato' && (
          <span className="rounded-full border border-accent/60 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
            Turno conquistato
          </span>
        )}
      </div>

      {/* Codice segreto */}
      <div className="flex items-center gap-2 md:gap-3 p-3 md:p-4 bg-card rounded-xl shadow-lg border border-border/60">
        <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground mr-1">Codice</span>
        {Array.from({ length }).map((_, i) => (
          <CodeDot key={i} color={revealCode ? code[i] : null} />
        ))}
        {status === 'won' && <CheckCircle className="w-6 h-6 text-primary ml-1" />}
        {status === 'lost' && <XCircle className="w-6 h-6 text-destructive ml-1" />}
      </div>

      {status === 'idle' && (
        <p className="text-muted-foreground text-center">
          Scegli la difficoltà nei controlli e avvia la partita.
        </p>
      )}

      {status === 'lost' && (
        <div className="text-center p-4 bg-card rounded-lg shadow-xl animate-in fade-in zoom-in-75">
          <h2 className="text-2xl font-bold text-destructive mb-1">Tentativi esauriti!</h2>
          <p className="text-muted-foreground">Il codice era: {code.map(c => MASTERMIND_COLOR_NAMES[c]).join(' · ')}</p>
          <Button className="mt-3" onClick={() => startMastermindGame(difficulty)}>Rigioca</Button>
        </div>
      )}

      {status === 'won' && (
        <div className="text-center p-4 bg-card rounded-lg shadow-xl animate-in fade-in zoom-in-75">
          <h2 className="text-2xl font-bold text-primary mb-1">Codice indovinato!</h2>
          <p className="text-muted-foreground">
            {teams.find(t => t.id === guesses[guesses.length - 1]?.teamId)?.name ?? 'La squadra'} ha indovinato il codice in {guesses.length} tentativi.
          </p>
          <Button className="mt-3" onClick={() => startMastermindGame(difficulty)}>Nuova partita</Button>
        </div>
      )}

      {/* Cronologia tentativi */}
      {guesses.length > 0 && (
        <div className="w-full max-w-xl space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground text-center">Tentativi</p>
          <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
            {[...guesses].reverse().map((g, idx) => {
              const team = teams.find(t => t.id === g.teamId);
              return (
                <div key={guesses.length - idx} className="flex items-center justify-center gap-2 bg-card/80 border border-border/60 rounded-lg px-3 py-1.5">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: team?.color ?? 'transparent' }} />
                  <span className="font-mono text-xs text-muted-foreground w-6 text-right">{guesses.length - idx}.</span>
                  <div className="flex gap-1.5">
                    {g.colors.map((c, i) => <CodeDot key={i} color={c} className="w-5 h-5 md:w-6 md:h-6" />)}
                  </div>
                  <div className="flex gap-1 ml-1" title={`${g.black} esatti, ${g.white} presenti`}>
                    {Array.from({ length: g.black }).map((_, i) => (
                      <span key={`b${i}`} className="w-3 h-3 rounded-full bg-foreground border border-foreground/50" />
                    ))}
                    {Array.from({ length: g.white }).map((_, i) => (
                      <span key={`w${i}`} className="w-3 h-3 rounded-full bg-background border-2 border-foreground/70" />
                    ))}
                  </div>
                  <span className="text-xs font-mono text-muted-foreground w-14 text-right">{g.black}N {g.white}B</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {isPlaying && (
        <>
          {/* Riga corrente */}
          <div className="flex items-center gap-2 md:gap-3">
            <span className="text-sm font-semibold text-muted-foreground hidden sm:inline">
              {currentTeam?.name ?? '—'}:
            </span>
            {Array.from({ length }).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => clearSlot(i)}
                disabled={currentGuess[i] === null}
                aria-label={`Rimuovi colore dalla casella ${i + 1}`}
                className="focus:outline-none focus:ring-2 focus:ring-ring rounded-full"
              >
                <CodeDot color={currentGuess[i]} />
              </button>
            ))}
            <Button onClick={submit} disabled={!canSubmit} className="ml-2">
              Prova
            </Button>
          </div>

          {/* Tavolozza */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {palette.map(color => (
              <button
                key={color}
                type="button"
                onClick={() => fillNext(color)}
                aria-label={MASTERMIND_COLOR_NAMES[color]}
                className="w-11 h-11 md:w-12 md:h-12 rounded-full border-2 shadow-md hover:scale-110 active:scale-95 transition-transform focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background"
              >
                <span className={cn("block w-full h-full rounded-full border-2", DOT_STYLES[color])} />
              </button>
            ))}
          </div>

          <p className="text-xs text-muted-foreground text-center max-w-md">
            Nero = colore giusto al posto giusto · Bianco = colore giusto ma spostato
            {mode === 'conquistato' && ' · almeno un colore giusto e resti al turno'}
          </p>
        </>
      )}
    </div>
  );
}
