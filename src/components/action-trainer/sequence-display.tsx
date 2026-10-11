
"use client";

import React, { useEffect, useRef, useState } from 'react';
import { useSettings } from "@/contexts/settings-context";
import { cn } from "@/lib/utils";
import { sfx } from "@/lib/audio";

const colors = ["green", "red", "yellow", "blue"];
const colorClasses = {
  green: "bg-green-500 border-green-700",
  red: "bg-red-500 border-red-700",
  yellow: "bg-yellow-500 border-yellow-700",
  blue: "bg-blue-500 border-blue-700",
};

const playPadSound = (color: string) => {
  sfx.pop(Math.max(0, colors.indexOf(color)));
};

export function SequenceDisplay() {
  const { 
    sequenceGameSettings, 
    handleSequencePadClick 
  } = useSettings();
  const { status, activePad, message } = sequenceGameSettings;
  
  const [pressedPad, setPressedPad] = useState<string | null>(null);

  const Pad = ({ color }: { color: string }) => {
    const isActive = activePad === color || pressedPad === color;

    const handleClick = () => {
      if (status === 'userInput') {
        // Visual feedback
        setPressedPad(color);
        setTimeout(() => setPressedPad(null), 200);
        
        // Sound feedback
        if (sequenceGameSettings.soundEnabled) {
          playPadSound(color);
        }
        
        // Game logic
        handleSequencePadClick(color);
      }
    };
    
    useEffect(() => {
        if (activePad === color && status === 'showingSequence' && sequenceGameSettings.soundEnabled) {
            playPadSound(color);
        }
    }, [activePad, color, status])

    return (
      <button
        onClick={handleClick}
        disabled={status !== 'userInput'}
        className={cn(
          "w-1/2 h-1/2 border-[10px] transition-all duration-200",
          colorClasses[color as keyof typeof colorClasses],
          isActive ? "brightness-150 scale-105" : "brightness-75",
          status !== 'userInput' ? 'cursor-not-allowed' : 'cursor-pointer',
          color === 'green' && 'rounded-tl-full',
          color === 'red' && 'rounded-tr-full',
          color === 'yellow' && 'rounded-bl-full',
          color === 'blue' && 'rounded-br-full'
        )}
        aria-label={`Pad ${color}`}
      />
    );
  };

  return (
    <div className="flex flex-col items-center justify-center gap-8 w-full h-full">
      <div className="relative w-96 h-96 md:w-[30rem] md:h-[30rem] flex flex-wrap rounded-full shadow-2xl bg-background overflow-hidden">
        <Pad color="green" />
        <Pad color="red" />
        <Pad color="yellow" />
        <Pad color="blue" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-gray-800 rounded-full flex items-center justify-center border-[10px] border-background">
          <div className="text-center text-white">
            <h2 className="text-3xl font-bold uppercase tracking-widest">SEQ</h2>
            {message && (
                 <p className={cn(
                    "text-lg font-semibold mt-1 animate-in fade-in",
                    status === 'gameOver' && 'text-destructive'
                )}>
                    {message}
                </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
