
"use client";

import React, { useState, useEffect } from "react";
import { useSettings } from "@/contexts/settings-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Play, Pause, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

type ArrowDirection = "up" | "down" | "left" | "right" | "stop";

export function ArrowControls() {
  const { arrowSettings, setArrowSettings } = useSettings();
  const { interval, isRunning, sequence } = arrowSettings;

  const [sequenceInput, setSequenceInput] = useState(sequence.join(', '));

  useEffect(() => {
    setSequenceInput(sequence.join(', '));
  }, [sequence]);

  const handleStartPause = () => {
    if (sequence.length > 0) {
      setArrowSettings(prev => ({ ...prev, isRunning: !prev.isRunning }));
    }
  };

  const handleReset = () => {
    setArrowSettings(prev => ({
      ...prev,
      isRunning: false,
      currentIndex: 0,
    }));
  };
  
  const handleSequenceInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setSequenceInput(e.target.value);
  }

  const applySequenceChange = () => {
    const validDirections: ArrowDirection[] = ["up", "down", "left", "right", "stop"];
    const newSequence = sequenceInput
      .split(/[\s,]+/)
      .map(s => s.trim().toLowerCase())
      .filter(s => validDirections.includes(s as ArrowDirection)) as ArrowDirection[];
    
    setArrowSettings(prev => ({
      ...prev, 
      sequence: newSequence, 
      isRunning: false, 
      currentIndex: 0
    }));
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Arrow Sequence Settings</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="arrow-interval">Interval (seconds)</Label>
          <Input
            id="arrow-interval"
            type="number"
            value={interval}
            onChange={(e) => setArrowSettings(prev => ({...prev, interval: parseFloat(e.target.value) || 1, isRunning: false}))}
            min="0.1"
            step="0.1"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="arrow-sequence">Sequence</Label>
          <Textarea
            id="arrow-sequence"
            placeholder="e.g., up, down, left, right, stop"
            value={sequenceInput}
            onChange={handleSequenceInputChange}
            onBlur={applySequenceChange}
            rows={3}
          />
           <p className="text-xs text-muted-foreground">Use up, down, left, right, stop separated by comma or space.</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button onClick={handleStartPause} variant="secondary" disabled={sequence.length === 0}>
            {isRunning ? <Pause className="mr-2" /> : <Play className="mr-2" />}
            {isRunning ? "Pause" : "Start"}
          </Button>
          <Button onClick={handleReset} variant="outline">
            <RefreshCw className="mr-2" />
            Reset
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
