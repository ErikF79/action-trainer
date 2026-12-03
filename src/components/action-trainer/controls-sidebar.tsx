"use client";

import { useState } from "react";
import { useSettings } from "@/contexts/settings-context";
import { TimerControls } from "./timer-controls";
import { ArrowControls } from "./arrow-controls";
import { TrafficLightControls } from "./traffic-light-controls";
import { TrisControls } from "./tris-controls";
import { Forza4Controls } from "./forza4-controls";
import { QuizControls } from "./quiz-controls";
import { SpeederControls } from "./speeder-controls";
import { MemoryControls } from "./memory-controls";
import { TournamentControls } from "./tournament-controls";
import { SequenceControls } from "./sequence-controls";
import { ImpiccatoControls } from "./impiccato-controls";
import { MastermindControls } from "./mastermind-controls";
import { CharadesControls } from "./charades-controls";
import { CruciverbaControls } from "./cruciverba-controls";
import { ScoreboardControls } from "./scoreboard-controls";
import { RiddleHuntControls } from "./riddle-hunt-controls";
import { MediaPanel, ConfigPanel } from "./global-controls";
import {
  SidebarHeader,
  SidebarContent,
} from "@/components/ui/sidebar";
import { useSidebar } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Gamepad2, Settings2, Music, PanelRightClose } from "lucide-react";

const controlComponents: { [key: string]: React.ComponentType } = {
  timer: TimerControls,
  arrows: ArrowControls,
  'traffic-light': TrafficLightControls,
  tris: TrisControls,
  forza4: Forza4Controls,
  quiz: QuizControls,
  speeder: SpeederControls,
  memory: MemoryControls,
  sequence: SequenceControls,
  impiccato: ImpiccatoControls,
  mastermind: MastermindControls,
  charades: CharadesControls,
  cruciverba: CruciverbaControls,
  'riddle-hunt': RiddleHuntControls,
  scoreboard: ScoreboardControls,
  tournament: TournamentControls,
};

type PanelId = 'game' | 'config' | 'media';

const railItems: { id: PanelId; label: string; Icon: typeof Gamepad2 }[] = [
  { id: 'game', label: 'Controlli gioco', Icon: Gamepad2 },
  { id: 'config', label: 'Configurazione', Icon: Settings2 },
  { id: 'media', label: 'Musica e voci', Icon: Music },
];

const panelSubtitles: Record<PanelId, string> = {
  game: 'Controlli della modalità attiva',
  config: 'Salva e carica le tue impostazioni',
  media: 'Musica, suoni e voci',
};

export function ControlsSidebar() {
  const { activeTab } = useSettings();
  const { setOpen, isMobile } = useSidebar();
  const [panel, setPanel] = useState<PanelId | null>('game');
  const ActiveControl = controlComponents[activeTab];

  return (
    <div className="flex h-full">
      <nav className="flex flex-col items-center gap-1.5 py-3 px-1.5 border-r bg-sidebar/60 w-12 shrink-0">
        {railItems.map(({ id, label, Icon }) => (
          <Button
            key={id}
            variant={panel === id ? 'default' : 'ghost'}
            size="icon"
            className={cn(
              'h-9 w-9 rounded-xl',
              panel === id && 'shadow-glow-ball'
            )}
            title={label}
            aria-label={label}
            aria-pressed={panel === id}
            onClick={() => setPanel(panel === id ? null : id)}
          >
            <Icon className="h-4 w-4" />
          </Button>
        ))}
        <div className="flex-1" />
        {isMobile && (
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 rounded-xl"
            title="Chiudi pannello"
            aria-label="Chiudi"
            onClick={() => setOpen(false)}
          >
            <PanelRightClose className="h-4 w-4" />
          </Button>
        )}
      </nav>

      <div className="flex-1 flex flex-col min-w-0">
        <SidebarHeader className="pb-2">
          <h1 className="text-xl font-black tracking-tight">
            <span className="text-primary">Action</span>
            <span className="text-bubble">Trainer</span>
          </h1>
          <p className="text-xs text-muted-foreground">
            {panel ? panelSubtitles[panel] : 'Scegli un pannello dalla barra'}
          </p>
        </SidebarHeader>

        <SidebarContent>
          {panel === null && (
            <div className="p-4 text-sm text-muted-foreground">
              Seleziona un pannello dalla barra laterale per iniziare.
            </div>
          )}
          {panel === 'game' && ActiveControl && (
            <div className="p-4">
              <ActiveControl />
            </div>
          )}
          {panel === 'config' && (
            <div className="p-4">
              <ConfigPanel />
            </div>
          )}
          {panel === 'media' && (
            <div className="p-4">
              <MediaPanel />
            </div>
          )}
        </SidebarContent>
      </div>
    </div>
  );
}
