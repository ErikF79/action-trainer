"use client";

import React, { useState } from 'react';
import { useSettings } from "@/contexts/settings-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { useToast } from '@/hooks/use-toast';
import { Dices, Plus, Trash2, Drama } from 'lucide-react';
import { TurnModeSelector } from './turn-mode-selector';
import { ContentLibrary } from './content-library';
import { ScrollArea } from '../ui/scroll-area';

export function CharadesControls() {
  const {
    charadesSettings,
    setCharadesSettings,
    setCharadesItems,
    addCharadesItem,
    drawCharadesItem,
    quizSettings,
  } = useSettings();
  const { items, mode, status, activeItem, currentTeamId, scores, roundsPlayed } = charadesSettings;
  const { teams } = quizSettings;
  const { toast } = useToast();

  const [category, setCategory] = useState('');
  const [text, setText] = useState('');

  const currentTeam = teams.find(t => t.id === currentTeamId);

  const handleAdd = () => {
    if (!text.trim()) {
      toast({ title: "Testo mancante", description: "Scrivi il titolo o la frase da mimare.", variant: "destructive" });
      return;
    }
    addCharadesItem(category.trim() || 'Mimo', text.trim());
    setCategory('');
    setText('');
  };

  const handleRemoveItem = (id: number) => {
    setCharadesItems(items.filter(i => i.id !== id).map(i => ({ category: i.category, text: i.text })));
  };

  const handleLoadMimando = (mimandoItems: { text: string }[], title: string) => {
    setCharadesItems(mimandoItems.map(i => ({ category: title, text: i.text })));
    toast({ title: "Libreria caricata", description: `${mimandoItems.length} contenuti da "${title}".` });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Drama className="w-5 h-5 text-lemon" />
          Indovina mimando
        </CardTitle>
        <CardDescription>
          Un giocatore mima, gli altri indovinano a voce. A turno tutti mimano.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <TurnModeSelector
          value={mode}
          onChange={(m) => setCharadesSettings(prev => ({ ...prev, mode: m }))}
        />

        <div className="space-y-2">
          <Label>Squadra in turno (mima)</Label>
          <div className="flex items-center gap-2 p-2.5 bg-muted rounded-md">
            <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: currentTeam?.color ?? 'transparent' }} />
            <span className="font-semibold">{currentTeam?.name ?? '—'}</span>
            {activeItem && status === 'playing' && (
              <span className="ml-auto text-xs font-medium text-muted-foreground truncate">{activeItem.text}</span>
            )}
          </div>
        </div>

        <Button onClick={drawCharadesItem} className="w-full" disabled={items.length === 0}>
          <Dices className="mr-2" />
          {status === 'playing' ? 'Cambia contenuto' : 'Pesca un contenuto'}
        </Button>

        <div className="space-y-2">
          <Label htmlFor="cd-category">Categoria (opzionale)</Label>
          <Input
            id="cd-category"
            placeholder="Film, Canzone, Frase..."
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />
          <Label htmlFor="cd-text">Titolo o frase da mimare</Label>
          <div className="flex gap-2">
            <Input
              id="cd-text"
              placeholder="Es. Titanic"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleAdd(); }}
            />
            <Button variant="outline" size="icon" onClick={handleAdd} aria-label="Aggiungi contenuto">
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Lista contenuti ({items.length})</Label>
          {items.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Nessun contenuto: aggiungine uno oppure carica la libreria qui sotto.
            </p>
          ) : (
            <ScrollArea className="max-h-40">
              <div className="space-y-1.5 pr-2">
                {items.map(item => (
                  <div key={item.id} className="flex items-center gap-2 text-sm bg-muted rounded-md px-2.5 py-1.5">
                    <span className="shrink-0 text-[10px] font-bold uppercase tracking-wide text-muted-foreground w-14 truncate">
                      {item.category}
                    </span>
                    <span className="truncate flex-1">{item.text}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 shrink-0"
                      onClick={() => handleRemoveItem(item.id)}
                      aria-label={`Rimuovi ${item.text}`}
                    >
                      <Trash2 className="w-3.5 h-3.5 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </div>

        <ContentLibrary types={['mimando']} onLoadMimando={handleLoadMimando} />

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
          <p className="text-xs text-muted-foreground pt-1">Manche giocate: {roundsPlayed}</p>
        </div>
      </CardContent>
    </Card>
  );
}
