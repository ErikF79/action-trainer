'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import {
  fetchLibrary,
  loadLibraryEntry,
  parseQuizQuestions,
  parseRiddleStages,
  parseMimandoItems,
  type LibraryEntry,
  type LibraryEntryType,
  type RiddleStageData,
} from '@/lib/quiz-library';
import type { QuizQuestionData } from '@/contexts/settings-context';
import { BookOpen, FileUp, Loader2, Puzzle, Drama } from 'lucide-react';

interface ContentLibraryProps {
  onLoadQuiz?: (questions: QuizQuestionData[], title: string) => void;
  onLoadRiddle?: (stages: RiddleStageData[], title: string) => void;
  onLoadMimando?: (items: { text: string }[], title: string) => void;
  /** Limita la libreria mostrata a queste tipologie (default: tutte). */
  types?: LibraryEntryType[];
}

export function ContentLibrary({ onLoadQuiz, onLoadRiddle, onLoadMimando, types }: ContentLibraryProps) {
  const [entries, setEntries] = useState<LibraryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    let cancelled = false;
    fetchLibrary()
      .then((data) => {
        if (!cancelled) setEntries(data);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const visible = types && types.length > 0 ? entries.filter((e) => types.includes(e.type)) : entries;

  const handleLoadEntry = async (entry: LibraryEntry) => {
    setBusyId(entry.id);
    try {
      const data = await loadLibraryEntry(entry);
      if (entry.type === 'quiz') {
        if (!onLoadQuiz) throw new Error('Tipologia non supportata qui');
        const questions = parseQuizQuestions(data);
        if (!questions) throw new Error('Formato quiz non valido');
        onLoadQuiz(questions, entry.title);
      } else if (entry.type === 'mimando') {
        if (!onLoadMimando) throw new Error('Tipologia non supportata qui');
        const items = parseMimandoItems(data);
        if (!items) throw new Error('Formato mimando non valido');
        onLoadMimando(items, entry.title);
      } else {
        if (!onLoadRiddle) throw new Error('Tipologia non supportata qui');
        const stages = parseRiddleStages(data);
        if (!stages) throw new Error('Formato enigmi non valido');
        onLoadRiddle(stages, entry.title);
      }
      toast({ title: 'Contenuto caricato', description: entry.title });
    } catch (error) {
      toast({
        title: 'Errore',
        description: error instanceof Error ? error.message : 'Impossibile caricare il contenuto.',
        variant: 'destructive',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const data = JSON.parse(text);
      const fileName = file.name.replace(/\.json$/i, '');

      if (onLoadQuiz) {
        const questions = parseQuizQuestions(data);
        if (questions) {
          onLoadQuiz(questions, fileName);
          toast({ title: 'Quiz importato', description: `${questions.length} domande da ${file.name}` });
          return;
        }
      }

      if (onLoadRiddle) {
        const stages = parseRiddleStages(data);
        if (stages) {
          onLoadRiddle(stages, fileName);
          toast({ title: 'Enigmi importati', description: `${stages.length} tappe da ${file.name}` });
          return;
        }
      }

      if (onLoadMimando) {
        const items = parseMimandoItems(data);
        if (items) {
          onLoadMimando(items, fileName);
          toast({ title: 'Contenuti mimando importati', description: `${items.length} voci da ${file.name}` });
          return;
        }
      }

      throw new Error(
        'Formato non riconosciuto. Atteso: array con {text, options, correctAnswerIndex}, {riddle, keyword} oppure {text}.'
      );
    } catch (error) {
      toast({
        title: 'Import fallito',
        description: error instanceof Error ? error.message : 'File JSON non valido.',
        variant: 'destructive',
      });
    }
  };

  const quizzes = visible.filter((e) => e.type === 'quiz');
  const riddles = visible.filter((e) => e.type === 'riddle');
  const mimandos = visible.filter((e) => e.type === 'mimando');

  const renderEntry = (
    entry: LibraryEntry,
    badgeLabel: string,
    icon?: React.ReactNode
  ) => (
    <Button
      key={entry.id}
      variant="outline"
      size="sm"
      className="w-full justify-between h-auto py-2"
      disabled={busyId !== null}
      onClick={() => void handleLoadEntry(entry)}
    >
      <span className="truncate text-left flex items-center gap-2">
        {icon}
        {entry.title}
      </span>
      {busyId === entry.id ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin ml-2 shrink-0" />
      ) : (
        <Badge variant="secondary" className="ml-2 shrink-0">{badgeLabel}</Badge>
      )}
    </Button>
  );

  return (
    <Card className="bg-background/50">
      <CardHeader className="p-4">
        <CardTitle className="text-base flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-primary" />
          Libreria contenuti
        </CardTitle>
        <CardDescription>
          Quiz, cacce al tesoro e titoli da mimare pronti, più importazione di file JSON tuoi.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-4 pt-0 space-y-4">
        {loading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground py-4 justify-center">
            <Loader2 className="w-4 h-4 animate-spin" /> Caricamento libreria…
          </div>
        ) : (
          <>
            {quizzes.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Quiz</p>
                <ScrollArea className="max-h-48">
                  <div className="space-y-1.5 pr-2">
                    {quizzes.map((entry) => renderEntry(entry, 'Quiz'))}
                  </div>
                </ScrollArea>
              </div>
            )}

            {riddles.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Caccia al tesoro</p>
                <ScrollArea className="max-h-40">
                  <div className="space-y-1.5 pr-2">
                    {riddles.map((entry) => renderEntry(entry, 'Enigmi', <Puzzle className="w-3.5 h-3.5 text-accent shrink-0" />))}
                  </div>
                </ScrollArea>
              </div>
            )}

            {mimandos.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Indovina mimando</p>
                <ScrollArea className="max-h-40">
                  <div className="space-y-1.5 pr-2">
                    {mimandos.map((entry) => renderEntry(entry, 'Mimando', <Drama className="w-3.5 h-3.5 text-lemon shrink-0" />))}
                  </div>
                </ScrollArea>
              </div>
            )}

            {visible.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-2">
                Nessun contenuto in libreria.
              </p>
            )}
          </>
        )}

        <Button variant="outline" size="sm" className="w-full" onClick={() => fileInputRef.current?.click()}>
          <FileUp className="w-4 h-4 mr-2" />
          Importa file JSON…
        </Button>
        <input
          type="file"
          accept=".json,application/json"
          ref={fileInputRef}
          onChange={handleFileUpload}
          className="hidden"
        />
      </CardContent>
    </Card>
  );
}
