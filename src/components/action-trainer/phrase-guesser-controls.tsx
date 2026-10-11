
"use client";

import React, { useState } from 'react';
import { useSettings } from "@/contexts/settings-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { RefreshCw, Eye, EyeOff } from 'lucide-react';
import { Textarea } from '../ui/textarea';
import { cn } from '@/lib/utils';

export function PhraseGuesserControls() {
  const {
    phraseGuesserSettings,
    setPhraseGuesserSettings,
    startNewPhraseGuesserGame,
  } = useSettings();
  const { phraseToGuess, status, wrongGuesses } = phraseGuesserSettings;
  const [isPhraseVisible, setIsPhraseVisible] = useState(false);

  const handlePhraseChange = (e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) => {
    setPhraseGuesserSettings(prev => ({...prev, phraseToGuess: e.target.value }));
  }

  const handleStart = () => {
    startNewPhraseGuesserGame();
  }

  const toggleVisibility = () => {
    setIsPhraseVisible(prev => !prev);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Phrase Guesser</CardTitle>
        <CardDescription>Indovina la frase nascosta, lettera per lettera.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        
        <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="phrase-input">Frase da Indovinare</Label>
              <Button variant="ghost" size="icon" onClick={toggleVisibility} className="w-8 h-8">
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
                  rows={4}
                  disabled={status !== 'playing'}
                  className="animate-in fade-in"
              />
            ) : (
              <Input
                  id="phrase-input"
                  type="password"
                  placeholder="Frase nascosta"
                  value={phraseToGuess}
                  onChange={handlePhraseChange}
                  disabled={status !== 'playing'}
                  className="animate-in fade-in"
              />
            )}
        </div>
        
        <div className="p-3 text-center bg-muted rounded-md font-semibold">
           <p>Errori: {wrongGuesses.length} / 6</p>
        </div>

        <Button onClick={handleStart} className="w-full">
            <RefreshCw className="mr-2" />
            Nuova Partita
        </Button>

      </CardContent>
    </Card>
  );
}
