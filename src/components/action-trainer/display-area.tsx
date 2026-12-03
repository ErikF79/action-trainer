"use client";

import { useSettings } from "@/contexts/settings-context";
import { TimerDisplay } from "./timer-display";
import { ArrowDisplay } from "./arrow-display";
import { TrafficLightDisplay } from "./traffic-light-display";
import { TrisDisplay } from "./tris-display";
import { Forza4Display } from "./forza4-display";
import { QuizDisplay } from "./quiz-display";
import { SpeederDisplay } from "./speeder-display";
import { MemoryDisplay } from "./memory-display";
import { TournamentDisplay } from "./tournament-display";
import { SequenceDisplay } from "./sequence-display";
import { ImpiccatoDisplay } from "./impiccato-display";
import { MastermindDisplay } from "./mastermind-display";
import { CharadesDisplay } from "./charades-display";
import { CruciverbaDisplay } from "./cruciverba-display";
import { RiddleHuntDisplay } from "./riddle-hunt-display";
import { ScoreboardDisplay } from "./scoreboard-display";
import { ModeSelector } from "./mode-selector";
import { CoachToolbar } from "./coach-toolbar";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { PanelLeft } from "lucide-react";
import { ControlsSidebar } from "./controls-sidebar";
import { cn } from "@/lib/utils";


const displayComponents: { [key: string]: React.ComponentType } = {
  timer: TimerDisplay,
  arrows: ArrowDisplay,
  'traffic-light': TrafficLightDisplay,
  tris: TrisDisplay,
  forza4: Forza4Display,
  quiz: QuizDisplay,
  speeder: SpeederDisplay,
  memory: MemoryDisplay,
  sequence: SequenceDisplay,
  impiccato: ImpiccatoDisplay,
  mastermind: MastermindDisplay,
  charades: CharadesDisplay,
  cruciverba: CruciverbaDisplay,
  'riddle-hunt': RiddleHuntDisplay,
  scoreboard: ScoreboardDisplay,
  tournament: TournamentDisplay,
};


export function DisplayArea() {
  const { activeTab, coachMode } = useSettings();
  const ActiveDisplay = displayComponents[activeTab];

  return (
    <div className={cn("flex flex-col h-screen relative", coachMode && "at-coach")}>
      <header className={cn("relative border-b flex items-center gap-4 px-4", coachMode ? "py-2" : "py-4")}>
         <div className="lg:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <PanelLeft />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-full max-w-xs p-0 flex flex-col">
                 <SheetTitle className="sr-only">Controlli del gioco</SheetTitle>
                 <ControlsSidebar />
              </SheetContent>
            </Sheet>
        </div>
        <ModeSelector />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-ball/70 to-transparent" />
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-4 md:p-8 relative overflow-hidden pb-20 md:pb-8">
        {ActiveDisplay && <ActiveDisplay />}
      </main>

      <CoachToolbar />
    </div>
  );
}
