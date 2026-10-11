
"use client";

import React, { useState, useEffect, useRef } from "react";
import { useSettings } from "@/contexts/settings-context";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Play, Pause, RefreshCw, Volume2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Textarea } from "../ui/textarea";
import { sfx } from "@/lib/audio";

// Helper to convert sequence array to string for display
const sequenceToString = (sequence: {title?: string, duration: number}[]) => {
  return sequence.map(s => s.title ? `${s.title}:${s.duration}` : s.duration).join(', ');
}

// Helper to parse string from textarea into sequence array
const stringToSequence = (value: string) => {
  return value
    .split(/[\s,]+/) // Split by comma or space
    .map(s => s.trim())
    .filter(s => s)
    .map(s => {
      const parts = s.split(':');
      if (parts.length === 2 && parts[0].trim() && !isNaN(parseInt(parts[1].trim(), 10))) {
        const duration = parseInt(parts[1].trim(), 10);
        if (duration > 0) {
          return { title: parts[0].trim(), duration };
        }
      } else {
        const duration = parseInt(s, 10);
        if (!isNaN(duration) && duration > 0) {
          return { duration };
        }
      }
      return null;
    })
    .filter((s): s is { title?: string; duration: number } => s !== null);
};


export function TimerControls() {
  const { timerSettings, setTimerSettings, musicSettings } = useSettings();
  const { isRunning, sequence } = timerSettings;

  const [inputValue, setInputValue] = useState(sequenceToString(sequence));
  
  const playSound = (id: string) => {
    if (musicSettings.isMuted) return;
    if (id.includes('tick')) sfx.tick();
    else sfx.alarm();
  };

  useEffect(() => {
    setInputValue(sequenceToString(sequence));
  }, [sequence]);

  const handleStartPause = () => {
    // If it's currently running, pause it.
    if (isRunning) {
        setTimerSettings(prev => ({...prev, isRunning: false }));
        return;
    }

    // If it's not running, start it (or resume it).
    const newSequence = stringToSequence(inputValue);
    if (newSequence.length === 0) return;

    setTimerSettings(prev => {
        const isDifferentSequence = JSON.stringify(newSequence) !== JSON.stringify(prev.sequence);
        const sequenceToUse = isDifferentSequence ? newSequence : prev.sequence;
        
        // If sequence is different, or we are at the beginning, restart fully.
        if (isDifferentSequence || (prev.currentIndex === 0 && prev.timeLeft === sequenceToUse[0]?.duration)) {
             return {
                ...prev,
                sequence: sequenceToUse,
                timeLeft: sequenceToUse[0].duration,
                currentIndex: 0,
                isRunning: true,
            };
        }
        
        // Otherwise, just resume.
        return { ...prev, sequence: sequenceToUse, isRunning: true };
    });
  };

  const handleReset = () => {
    const newSequence = stringToSequence(inputValue);
    const sequenceToUse = newSequence.length > 0 ? newSequence : timerSettings.sequence;
    setTimerSettings({
      ...timerSettings,
      sequence: sequenceToUse,
      isRunning: false,
      timeLeft: sequenceToUse[0]?.duration || 0,
      currentIndex: 0,
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value);
  };
  
  const handleBlur = () => {
    const newSequence = stringToSequence(inputValue);
    if (newSequence.length > 0) {
        // Only update the sequence, don't change the running state
        setTimerSettings(prev => ({
          ...prev,
          sequence: newSequence,
        }));
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Countdown Series</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="duration-sequence">Durations (seconds)</Label>
          <Textarea
            id="duration-sequence"
            placeholder="e.g., Warmup:60, 30, Rest:15"
            value={inputValue}
            onChange={handleChange}
            onBlur={handleBlur}
            rows={3}
          />
          <p className="text-xs text-muted-foreground">Use "Title:Secs" or "Secs", separated by comma or space.</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button onClick={handleStartPause} variant="secondary" disabled={stringToSequence(inputValue).length === 0}>
            {isRunning ? <Pause className="mr-2" /> : <Play className="mr-2" />}
            {isRunning ? "Pause" : "Start"}
          </Button>
          <Button onClick={handleReset} variant="outline">
            <RefreshCw className="mr-2" />
            Reset
          </Button>
        </div>
         <div className="space-y-2 pt-4">
          <Label>Sound Test</Label>
           <div className="grid grid-cols-2 gap-2">
              <Button onClick={() => playSound('tick-sound')} variant="outline">
                <Volume2 className="mr-2" />
                Test Tick
              </Button>
              <Button onClick={() => playSound('alarm-sound')} variant="outline">
                <Volume2 className="mr-2" />
                Test Alarm
              </Button>
           </div>
        </div>
      </CardContent>
    </Card>
  );
}
