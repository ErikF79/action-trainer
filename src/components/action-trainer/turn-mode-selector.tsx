"use client";

import type { TurnMode } from "@/contexts/settings-context";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { RefreshCw, Trophy } from "lucide-react";

interface TurnModeSelectorProps {
  value: TurnMode;
  onChange: (mode: TurnMode) => void;
  disabled?: boolean;
}

const options: { value: TurnMode; label: string; description: string; Icon: typeof RefreshCw }[] = [
  {
    value: 'classico',
    label: 'Classico',
    description: 'Il turno passa alla squadra successiva dopo ogni azione.',
    Icon: RefreshCw,
  },
  {
    value: 'conquistato',
    label: 'Turno conquistato',
    description: "Chi ha successo nell'attività extra mantiene il turno, altrimenti passa.",
    Icon: Trophy,
  },
];

/**
 * Selettore Classico / Turno conquistato, ripreso da FreeTime.
 * In "conquistato" il turno si conserva solo se l'attività extra ha successo
 * (risposta corretta, lettera giusta, coppia trovata, parola indovinata...).
 */
export function TurnModeSelector({ value, onChange, disabled }: TurnModeSelectorProps) {
  const active = options.find(o => o.value === value) ?? options[0];

  return (
    <div className="space-y-2">
      <Label>Modalità di turno</Label>
      <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Modalità di turno">
        {options.map(({ value: v, label, Icon }) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={value === v}
            disabled={disabled}
            onClick={() => onChange(v)}
            className={cn(
              "flex items-center justify-center gap-2 rounded-md border-2 px-3 py-2.5 text-sm font-semibold transition-colors",
              value === v
                ? "border-primary bg-primary/10 text-primary shadow-sm"
                : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
              disabled && "opacity-50 cursor-not-allowed"
            )}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
          </button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">{active.description}</p>
    </div>
  );
}
