"use client";

import React from 'react';
import { useSettings, HANGMAN_MAX_ERRORS } from "@/contexts/settings-context";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";

const HangmanFigure = ({ errors }: { errors: number }) => {
    const parts = [
      // Base
      <line key="base" x1="60" y1="220" x2="180" y2="220" />,
      // Pole
      <line key="pole" x1="100" y1="220" x2="100" y2="60" />,
      // Beam
      <line key="beam" x1="100" y1="60" x2="180" y2="60" />,
      // Rope
      <line key="rope" x1="180" y1="60" x2="180" y2="90" />,
      // Head
      <circle key="head" cx="180" cy="110" r="20" />,
      // Body
      <line key="body" x1="180" y1="130" x2="180" y2="170" />,
      // Left Arm
      <line key="leftArm" x1="180" y1="140" x2="150" y2="160" />,
      // Right Arm
      <line key="rightArm" x1="180" y1="140" x2="210" y2="160" />,
      // Left Leg
      <line key="leftLeg" x1="180" y1="170" x2="150" y2="200" />,
      // Right Leg
      <line key="rightLeg" x1="180" y1="170" x2="210" y2="200" />,
    ];

    // Only show the first `errors` parts
    const visibleParts = parts.slice(0, errors + 3);

    return (
      <svg viewBox="0 0 250 250" className="w-36 h-36 md:w-48 md:h-48">
        <g stroke="hsl(var(--foreground))" strokeWidth="4" fill="none" strokeLinecap="round">
          {visibleParts}
        </g>
      </svg>
    );
};

export function ImpiccatoDisplay() {
    const { impiccatoSettings, handleImpiccatoGuess, startNewImpiccatoGame, quizSettings } = useSettings();
    const { phraseToGuess, guessedLetters, status, wrongGuesses, errorsByTeam, currentTeamId, scores, mode } = impiccatoSettings;
    const { teams } = quizSettings;

    const currentTeam = teams.find(t => t.id === currentTeamId);
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split('');

    const hiddenPhrase = phraseToGuess
        .toUpperCase()
        .split('')
        .map(char => {
            if (char === ' ') return ' ';
            if (!alphabet.includes(char)) return char; // Punctuation etc.
            return guessedLetters.includes(char) ? char : '_';
        })
        .join('');

    return (
        <div className="w-full h-full flex flex-col items-center justify-center gap-3 md:gap-6 p-4">

            {/* Turno e punteggi */}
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

            <HangmanFigure errors={currentTeamId !== null ? (errorsByTeam[currentTeamId] ?? 0) : wrongGuesses.length} />

            <div className="text-xl md:text-3xl font-mono tracking-widest text-center min-h-[3rem] flex flex-wrap items-center justify-center gap-y-2">
                {hiddenPhrase.split(' ').map((word, i) => (
                    <span key={i} className="inline-block mx-1.5 md:mx-2">{word}</span>
                ))}
            </div>

            {status !== 'playing' && (
                <div className="text-center p-4 md:p-6 bg-card rounded-lg shadow-xl animate-in fade-in zoom-in-75">
                    <h2 className={cn(
                        "text-2xl md:text-3xl font-bold mb-2",
                        status === 'won' ? 'text-primary' : 'text-destructive'
                    )}>
                        {status === 'won' ? `${currentTeam?.name ?? 'Squadra'} ha completato la frase!` : "Squadre eliminate!"}
                    </h2>
                    <p className="mb-4 text-muted-foreground">La frase era: "{phraseToGuess}"</p>
                    <Button onClick={() => startNewImpiccatoGame()}>Gioca Ancora</Button>
                </div>
            )}

            <div className="flex flex-wrap gap-1.5 md:gap-2 justify-center max-w-3xl">
                {alphabet.map(letter => {
                    const isGuessed = guessedLetters.includes(letter);
                    return (
                        <Button
                            key={letter}
                            variant={isGuessed ? (wrongGuesses.includes(letter) ? 'destructive' : 'secondary') : 'outline'}
                            className="w-9 h-9 md:w-11 md:h-11 text-base md:text-lg font-bold"
                            onClick={() => handleImpiccatoGuess(letter)}
                            disabled={isGuessed || status !== 'playing'}
                        >
                            {letter}
                        </Button>
                    );
                })}
            </div>

            {status === 'playing' && (
                <p className="text-sm text-muted-foreground">
                    Tocca a <span className="font-semibold text-foreground">{currentTeam?.name ?? '—'}</span>
                    {currentTeamId !== null && ` · errori ${errorsByTeam[currentTeamId] ?? 0}/${HANGMAN_MAX_ERRORS}`}
                </p>
            )}
        </div>
    );
}
