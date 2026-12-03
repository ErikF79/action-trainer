"use client";

import React, { useState } from 'react';
import { useSettings, CROSSWORD_WORD_POINTS, CROSSWORD_LETTER_COST } from "@/contexts/settings-context";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { cn } from "@/lib/utils";
import { CheckCircle, Trophy } from "lucide-react";

export function CruciverbaDisplay() {
  const { cruciverbaSettings, guessCrosswordWord, quizSettings } = useSettings();
  const { title, entries, cells, status, mode, currentTeamId, scores, lastMessage } = cruciverbaSettings;
  const { teams } = quizSettings;

  const [selectedEntry, setSelectedEntry] = useState<number | null>(null);
  const [guessWord, setGuessWord] = useState('');

  const currentTeam = teams.find(t => t.id === currentTeamId);

  if (status === 'idle' || entries.length === 0) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-4 p-4 text-center">
        <Trophy className="w-12 h-12 text-court" />
        <h2 className="text-2xl md:text-4xl font-black">Cruciverba</h2>
        <p className="text-muted-foreground max-w-md">
          Aggiungi parole e indizi nel pannello controlli, poi genera lo schema a incroci.
        </p>
      </div>
    );
  }

  const width = cells.reduce((m, c) => Math.max(m, c.col + 1), 0);
  const height = cells.reduce((m, c) => Math.max(m, c.row + 1), 0);
  const cellMap = new Map(cells.map(c => [`${c.row},${c.col}`, c]));
  const startNumbers = new Map(entries.map(e => [`${e.row},${e.col}`, e.number]));

  const handleSubmit = () => {
    if (selectedEntry === null || !guessWord.trim()) return;
    guessCrosswordWord(selectedEntry, guessWord);
    setGuessWord('');
    setSelectedEntry(null);
  };

  const isSolved = (entryIndex: number) => {
    const e = entries[entryIndex];
    const dr = e.direction === 'across' ? 0 : 1;
    const dc = e.direction === 'across' ? 1 : 0;
    return e.answer.split('').every((_, i) => cellMap.get(`${e.row + dr * i},${e.col + dc * i}`)?.revealed);
  };

  const clueButton = (entry: typeof entries[number], entryIndex: number) => (
    <button
      key={entryIndex}
      type="button"
      onClick={() => { setSelectedEntry(entryIndex); setGuessWord(''); }}
      className={cn(
        "w-full text-left rounded-md border px-2.5 py-1.5 text-sm transition-colors",
        isSolved(entryIndex)
          ? "border-court/50 bg-court/10 text-muted-foreground line-through cursor-default"
          : selectedEntry === entryIndex
            ? "border-primary bg-primary/10 text-primary"
            : "border-border bg-card hover:border-primary/50"
      )}
      disabled={isSolved(entryIndex) || status !== 'playing'}
    >
      <span className="font-mono font-bold mr-1.5">{entry.number}</span>
      {entry.clue}
      {isSolved(entryIndex) && <CheckCircle className="w-3.5 h-3.5 inline ml-1.5 text-court" />}
    </button>
  );

  const across = entries.map((e, idx) => ({ e, idx })).filter(x => x.e.direction === 'across');
  const down = entries.map((e, idx) => ({ e, idx })).filter(x => x.e.direction === 'down');

  return (
    <div className="w-full h-full flex flex-col items-center gap-3 md:gap-5 p-4 overflow-y-auto">

      {/* Intestazione: titolo, squadre, stato */}
      <div className="flex flex-wrap items-center justify-center gap-2 md:gap-3">
        <span className="text-base md:text-lg font-black mr-1">{title}</span>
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

      {status === 'won' ? (
        <div className="text-center p-5 md:p-6 bg-card rounded-xl shadow-xl animate-in fade-in zoom-in-75">
          <h2 className="text-2xl md:text-3xl font-bold text-primary mb-2">Schema completato!</h2>
          <p className="text-muted-foreground">
            {entries.length} parole indovinate · {CROSSWORD_WORD_POINTS} punti a parola
          </p>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground text-center">
          Tocca un indizio e scrivi la parola · lettera comprata: −{CROSSWORD_LETTER_COST} punti · parola: +{CROSSWORD_WORD_POINTS} punti
        </p>
      )}

      {lastMessage && status !== 'won' && (
        <p className="text-sm font-medium bg-muted rounded-md px-4 py-2 text-center">{lastMessage}</p>
      )}

      <div className="flex flex-col lg:flex-row items-start justify-center gap-4 md:gap-8 w-full max-w-6xl">
        {/* Schema */}
        <div className="grid gap-1 mx-auto" style={{ gridTemplateColumns: `repeat(${width}, minmax(0, 1fr))` }}>
          {Array.from({ length: height }).map((_, r) =>
            Array.from({ length: width }).map((_, c) => {
              const cell = cellMap.get(`${r},${c}`);
              const num = startNumbers.get(`${r},${c}`);
              if (!cell) return <div key={`${r}-${c}`} className="w-9 h-9 md:w-11 md:h-11" />;
              return (
                <div
                  key={`${r}-${c}`}
                  className={cn(
                    "relative w-9 h-9 md:w-11 md:h-11 rounded border-2 flex items-center justify-center font-bold text-lg md:text-xl select-none",
                    cell.revealed
                      ? "border-court bg-card shadow-sm"
                      : "border-border bg-muted/50"
                  )}
                >
                  {num !== undefined && (
                    <span className="absolute top-0 left-1 text-[10px] font-normal text-muted-foreground leading-none mt-0.5">
                      {num}
                    </span>
                  )}
                  {cell.revealed
                    ? cell.letter
                    : cell.currentLetter
                      ? <span className="text-accent">{cell.currentLetter}</span>
                      : ''}
                </div>
              );
            })
          )}
        </div>

        {/* Indizi */}
        <div className="w-full lg:w-72 space-y-3 mx-auto">
          {selectedEntry !== null && (
            <div className="flex gap-2">
              <Input
                value={guessWord}
                onChange={(e) => setGuessWord(e.target.value.toUpperCase())}
                onKeyDown={(e) => { if (e.key === 'Enter') handleSubmit(); }}
                placeholder={`${entries[selectedEntry].answer.length} lettere`}
                className="font-mono tracking-widest uppercase"
                autoFocus
              />
              <Button onClick={handleSubmit} disabled={!guessWord.trim()}>Conferma</Button>
            </div>
          )}

          {across.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Orizzontali</p>
              {across.map(({ e, idx }) => clueButton(e, idx))}
            </div>
          )}

          {down.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Verticali</p>
              {down.map(({ e, idx }) => clueButton(e, idx))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
