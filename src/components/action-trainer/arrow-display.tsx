
"use client";

import React from "react";
import { useSettings } from "@/contexts/settings-context";
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Pause, Ban } from "lucide-react";

export function ArrowDisplay() {
  const { arrowSettings } = useSettings();
  const { isRunning, sequence, currentIndex } = arrowSettings;

  const currentArrow = sequence[currentIndex];

  const arrowMap = {
    up: <ArrowUp className="w-full h-full text-primary" strokeWidth={1.5} />,
    down: <ArrowDown className="w-full h-full text-primary" strokeWidth={1.5} />,
    left: <ArrowLeft className="w-full h-full text-primary" strokeWidth={1.5} />,
    right: <ArrowRight className="w-full h-full text-primary" strokeWidth={1.5} />,
    stop: <Ban className="w-full h-full text-destructive" strokeWidth={1.5} />,
  };

  return (
    <div className="flex items-center justify-center w-full h-full transition-opacity duration-300">
       <div className="relative w-80 h-80 md:w-[28rem] md:h-[28rem]">
        {isRunning && currentArrow ? (
          <div className="absolute inset-0 animate-in fade-in zoom-in-75 duration-500">
             {arrowMap[currentArrow]}
          </div>
        ) : (
          <Pause className="w-full h-full text-muted-foreground" />
        )}
      </div>
    </div>
  );
}
