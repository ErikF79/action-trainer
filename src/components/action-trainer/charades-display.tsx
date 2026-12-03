"use client";

import React from 'react';
import { useSettings } from "@/contexts/settings-context";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";
import { CheckCircle, XCircle, Dices, Trophy } from 'lucide-react';

export function CharadesDisplay() {
  const { charadesSettings, drawCharadesItem, resolveCharades, quizSettings } = useSettings();
  const { activeItem, status, currentTeamId, scores, roundsPlayed, mode, lastResolveCorrect, lastTeamId } = charadesSettings;
  const { teams } = quizSettings;

  const currentTeam = teams.find(t => t.id === currentTeamId);
  const lastTeam = teams.find(t => t.id === lastTeamId);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-4 md:gap-8 p-4">

      {/* Punteggi */}
      <div className="flex flex-wrap items-center justify-center gap-2 md:gap-3">
        {teams.map(team => (
          <span
            key={team.id}
            className={cn(
              "flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-semibold",
              team.id === currentTeamId && status === 'playing'
                ? "border-primary bg-primary/15 text-primary shadow-glow-ball"
                : "border-border bg-card"
            )}
          >
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: team.color }} />
            {team.name}
            <span className="font-mono">{scores[team.id] ?? 0}</span>
          </span>
        ))}
        {mode === 'conquistato' && (
          <span className="rounded-full border border-accent/60 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
            Turno conquistato
          </span>
        )}
      </div>

      {status === 'idle' && (
        <div className="text-center space-y-4 animate-in fade-in">
          <Trophy className="w-12 h-12 mx-auto text-lemon" />
          <h2 className="text-2xl md:text-4xl font-black">Indovina mimando</h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            Un giocatore mima un film, una canzone o una frase: gli altri devono indovinare a voce.
          </p>
          <Button size="lg" onClick={drawCharadesItem}>
            <Dices className="mr-2" /> Pesca un contenuto
          </Button>
        </div>
      )}

      {activeItem && status === 'playing' && (
        <div className="text-center space-y-5 animate-in fade-in">
          <p className="text-xs md:text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">
            {activeItem.category}
          </p>
          <h2 className="text-3xl md:text-6xl font-black max-w-3xl leading-tight break-words">
            {activeItem.text}
          </h2>
          <p className="text-base md:text-lg text-muted-foreground">
            Mima: <span className="font-bold text-foreground">{currentTeam?.name ?? '—'}</span>
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Button size="lg" onClick={() => resolveCharades(true)} className="bg-court text-white hover:bg-court/90">
              <CheckCircle className="mr-2" /> Indovinato
            </Button>
            <Button size="lg" variant="destructive" onClick={() => resolveCharades(false)}>
              <XCircle className="mr-2" /> Non indovinato
            </Button>
          </div>
        </div>
      )}

      {activeItem && status === 'resolved' && (
        <div className="text-center space-y-4 p-6 md:p-8 bg-card rounded-xl shadow-xl animate-in fade-in zoom-in-75 max-w-xl">
          <p className="text-xs md:text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">
            {activeItem.category}
          </p>
          <h2 className="text-2xl md:text-4xl font-black break-words">{activeItem.text}</h2>
          <p className={cn(
            "text-lg md:text-2xl font-bold",
            lastResolveCorrect ? 'text-primary' : 'text-muted-foreground'
          )}>
            {lastResolveCorrect
              ? `Punto a ${lastTeam?.name ?? 'la squadra'}!`
              : 'Nessun punto: turno passato.'}
          </p>
          <p className="text-sm text-muted-foreground">Manche giocate: {roundsPlayed}</p>
          <Button size="lg" onClick={drawCharadesItem}>
            <Dices className="mr-2" /> Manche successiva
          </Button>
        </div>
      )}
    </div>
  );
}
