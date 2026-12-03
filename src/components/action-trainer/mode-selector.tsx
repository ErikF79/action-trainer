"use client";

import { useSettings } from "@/contexts/settings-context";
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Timer, ArrowBigUp, CircleDot, BrainCircuit, Rows, Grid3x3, Zap, Trophy, MemoryStick, Gamepad2, ClipboardCheck, Puzzle, Skull, KeyRound, Drama, SpellCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const tabsConfig = [
    { value: "timer", label: "Timer", Icon: Timer, color: "text-court" },
    { value: "arrows", label: "Arrows", Icon: ArrowBigUp, color: "text-court" },
    { value: "traffic-light", label: "Traffic", Icon: CircleDot, color: "text-court" },
    { value: "tris", label: "Tris", Icon: Grid3x3, color: "text-ball" },
    { value: "forza4", label: "Forza 4", Icon: Rows, color: "text-ball" },
    { value: "quiz", label: "Quiz", Icon: BrainCircuit, color: "text-bubble" },
    { value: "speeder", label: "Speeder", Icon: Zap, color: "text-bubble" },
    { value: "memory", label: "Memory", Icon: MemoryStick, color: "text-lemon" },
    { value: "sequence", label: "Sequence", Icon: Gamepad2, color: "text-lemon" },
    { value: "impiccato", label: "Impiccato", Icon: Skull, color: "text-candy" },
    { value: "mastermind", label: "Mastermind", Icon: KeyRound, color: "text-bubble" },
    { value: "charades", label: "Mimando", Icon: Drama, color: "text-lemon" },
    { value: "cruciverba", label: "Cruciverba", Icon: SpellCheck, color: "text-court" },
    { value: "riddle-hunt", label: "Riddle", Icon: Puzzle, color: "text-candy" },
    { value: "scoreboard", label: "Scoreboard", Icon: ClipboardCheck, color: "text-grape" },
    { value: "tournament", label: "Torneo", Icon: Trophy, color: "text-grape" },
]

export function ModeSelector() {
  const { activeTab, setActiveTab } = useSettings();

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full flex justify-center">
      <TabsList className="grid w-full grid-cols-4 sm:grid-cols-6 md:grid-cols-8 h-auto bg-card/70 border border-border/60 shadow-lg shadow-black/20 p-1 rounded-2xl">
        {tabsConfig.map(({ value, label, Icon, color }) => (
            <TabsTrigger
              key={value}
              value={value}
              className={cn(
                "flex flex-col md:flex-row gap-1 md:gap-2 h-auto py-2 rounded-xl data-[state=active]:shadow-md transition-all",
                color,
                activeTab === value && "data-[state=active]:bg-primary/15 data-[state=active]:text-primary"
              )}
            >
                <Icon className="w-5 h-5" />
                <span className="hidden sm:inline text-foreground/80 data-[state=active]:text-primary">{label}</span>
            </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
