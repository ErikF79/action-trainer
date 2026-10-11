
"use client";

import React from 'react';
import { useSettings } from "@/contexts/settings-context";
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
      <svg viewBox="0 0 250 250" className="w-48 h-48 md:w-64 md:h-64">
        <g stroke="hsl(var(--foreground))" strokeWidth="4" fill="none" strokeLinecap="round">
          {visibleParts}
        </g>
      </svg>
    );
};

export function PhraseGuesserDisplay() {
    const { phraseGuesserSettings, handlePhraseGuess, startNewPhraseGuesserGame } = useSettings();
    const { phraseToGuess, guessedLetters, status, wrongGuesses } = phraseGuesserSettings;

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
        <div className="w-full h-full flex flex-col items-center justify-center gap-4 md:gap-8 p-4">
            
            <HangmanFigure errors={wrongGuesses.length} />

            <div className="text-2xl md:text-4xl font-mono tracking-widest text-center h-16">
                {hiddenPhrase.split(' ').map((word, i) => (
                    <span key={i} className="inline-block mx-2">{word}</span>
                ))}
            </div>

            {status !== 'playing' && (
                <div className="text-center p-6 bg-card rounded-lg shadow-xl animate-in fade-in zoom-in-75">
                    <h2 className={cn(
                        "text-3xl font-bold mb-2",
                        status === 'won' ? 'text-primary' : 'text-destructive'
                    )}>
                        {status === 'won' ? "Hai Vinto!" : "Hai Perso!"}
                    </h2>
                    <p className="mb-4 text-muted-foreground">La frase era: "{phraseGuesserSettings.phraseToGuess}"</p>
                    <Button onClick={() => startNewPhraseGuesserGame()}>Gioca Ancora</Button>
                </div>
            )}
            
            <div className="flex flex-wrap gap-2 justify-center max-w-2xl">
                {alphabet.map(letter => {
                    const isGuessed = guessedLetters.includes(letter);
                    return (
                        <Button
                            key={letter}
                            variant={isGuessed ? (wrongGuesses.includes(letter) ? 'destructive' : 'secondary') : 'outline'}
                            className="w-10 h-10 md:w-12 md:h-12 text-lg md:text-xl font-bold"
                            onClick={() => handlePhraseGuess(letter)}
                            disabled={isGuessed || status !== 'playing'}
                        >
                            {letter}
                        </Button>
                    );
                })}
            </div>
        </div>
    );
}
