
"use client";

import React from 'react';
import { useSettings } from "@/contexts/settings-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { Label } from '../ui/label';
import { RefreshCw, Play } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Switch } from '../ui/switch';

export function SequenceControls() {
  const { 
    sequenceGameSettings, 
    startSequenceGame,
    setSequenceGameSettings,
  } = useSettings();
  const { status, level, soundEnabled } = sequenceGameSettings;

  const handleStart = () => {
    startSequenceGame();
  }

  const handleSpeedChange = (speed: "slow" | "normal" | "fast") => {
    setSequenceGameSettings(prev => ({...prev, speed}));
  }

  const handleSoundToggle = (enabled: boolean) => {
    setSequenceGameSettings(prev => ({...prev, soundEnabled: enabled}));
  }

  const getButtonText = () => {
    if(status === 'gameOver') return "Riprova";
    if(status === 'start') return "Inizia";
    return "Ricomincia";
  }
  
  const getButtonIcon = () => {
    if (status === 'start') return <Play className="mr-2" />;
    return <RefreshCw className="mr-2" />;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sequence (Simon)</CardTitle>
        <CardDescription>Ripeti la sequenza di colori e suoni.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        
        <div className="p-4 text-center bg-muted rounded-md font-bold text-lg">
            <p>Livello: {level}</p>
        </div>

        <div className="space-y-2">
            <Label>Velocità</Label>
            <Select 
                value={sequenceGameSettings.speed} 
                onValueChange={handleSpeedChange}
                disabled={status !== 'start' && status !== 'gameOver'}
            >
                <SelectTrigger>
                    <SelectValue placeholder="Seleziona velocità" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="slow">Lenta</SelectItem>
                    <SelectItem value="normal">Normale</SelectItem>
                    <SelectItem value="fast">Veloce</SelectItem>
                </SelectContent>
            </Select>
        </div>

        <div className="flex items-center justify-between rounded-lg border p-3 shadow-sm">
            <div className="space-y-0.5">
                <Label>Suoni Abilitati</Label>
                <CardDescription>
                    Attiva o disattiva i suoni del gioco.
                </CardDescription>
            </div>
            <Switch
                checked={soundEnabled}
                onCheckedChange={handleSoundToggle}
            />
        </div>

        <Button onClick={handleStart} className="w-full" variant="secondary">
            {getButtonIcon()}
            {getButtonText()}
        </Button>

      </CardContent>
    </Card>
  );
}
