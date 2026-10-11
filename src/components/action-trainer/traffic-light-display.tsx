"use client";

import { useSettings } from "@/contexts/settings-context";
import { cn } from "@/lib/utils";
import { Pause } from "lucide-react";

export function TrafficLightDisplay() {
  const { trafficLightSettings } = useSettings();
  const { isRunning, currentColor } = trafficLightSettings;

  const colorClasses = {
    green: "bg-primary",
    orange: "bg-accent",
    red: "bg-destructive",
  };

  return (
    <div className="flex items-center justify-center w-full h-full">
       <div className="w-64 h-64 md:w-96 md:h-96 rounded-full flex items-center justify-center transition-all duration-500 ease-in-out shadow-2xl animate-in fade-in zoom-in-75">
        {isRunning ? (
          <div
            className={cn(
              "w-full h-full rounded-full transition-colors duration-300",
              colorClasses[currentColor]
            )}
          />
        ) : (
          <Pause className="w-1/2 h-1/2 text-muted-foreground" />
        )}
      </div>
    </div>
  );
}
