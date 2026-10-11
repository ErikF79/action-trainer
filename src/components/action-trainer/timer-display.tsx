
"use client";

import { useSettings } from "@/contexts/settings-context";

export function TimerDisplay() {
  const { timerSettings } = useSettings();
  const { timeLeft, sequence, currentIndex, isRunning } = timerSettings;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };
  
  const currentTitle = sequence[currentIndex]?.title;
  const isPaused = !isRunning && (currentIndex > 0 || timeLeft !== sequence[currentIndex]?.duration);
  const displayTitle = isPaused ? "Pausa" : currentTitle;

  return (
    <div className="flex flex-col items-center justify-center w-full h-full text-center">
      <div 
        className="font-black font-mono leading-none select-none tnum text-foreground transition-colors duration-300 text-[clamp(4rem,25vw,20rem)] coach:text-[clamp(6rem,30vw,24rem)] coach:drop-shadow-[0_0_40px_hsl(25_95%_53%/0.35)]"
      >
        {formatTime(timeLeft)}
      </div>
      {displayTitle && (
        <div className="font-bold font-headline text-muted-foreground -mt-4 text-[clamp(1.5rem,5vw,3rem)] coach:text-[clamp(2.5rem,7vw,5rem)] coach:text-ball">
          {displayTitle}
        </div>
      )}
    </div>
  );
}
