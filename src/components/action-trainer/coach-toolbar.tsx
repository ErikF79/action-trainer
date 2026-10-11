'use client';

import { useEffect, useState } from 'react';
import { useSettings } from '@/contexts/settings-context';
import { useWakeLock } from '@/hooks/use-wake-lock';
import { Button } from '@/components/ui/button';
import { Maximize2, Minimize2, PanelRightOpen, PanelRightClose, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

export function CoachToolbar() {
  const { coachMode, setCoachMode } = useSettings();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const wakeLock = useWakeLock();

  useEffect(() => {
    const onChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  useEffect(() => {
    if (coachMode) {
      void wakeLock.request();
    }
  }, [coachMode, wakeLock]);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // fullscreen non permesso
    }
  };

  const toggleCoachMode = () => {
    const next = !coachMode;
    setCoachMode(next);
    if (next) {
      if (!document.fullscreenElement) {
        void toggleFullscreen();
      }
      void wakeLock.request();
    } else {
      if (document.fullscreenElement) {
        void document.exitFullscreen().catch(() => undefined);
      }
      void wakeLock.release();
    }
  };

  return (
    <div className="absolute bottom-4 right-4 z-30 flex items-center gap-2">
      <div
        className={cn(
          'flex items-center gap-1 rounded-full border bg-card/95 px-1.5 py-1.5 shadow-lg backdrop-blur',
          coachMode && 'border-primary/50'
        )}
      >
        <Button
          variant={coachMode ? 'default' : 'ghost'}
          size="sm"
          className="rounded-full"
          onClick={toggleCoachMode}
          title="Modalità allenamento: schermo interno pieno, sidebar nascosta e schermo sempre acceso"
        >
          {coachMode ? <Minimize2 className="w-4 h-4 mr-2" /> : <Maximize2 className="w-4 h-4 mr-2" />}
          {coachMode ? 'Esci' : 'Allenamento'}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full"
          onClick={() => void toggleFullscreen()}
          title="Schermo intero"
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className={cn('rounded-full', wakeLock.active && 'text-primary')}
          onClick={() => (wakeLock.active ? void wakeLock.release() : void wakeLock.request())}
          title={
            wakeLock.supported
              ? wakeLock.active
                ? 'Schermo sempre acceso: attivo'
                : 'Tieni lo schermo acceso'
              : 'Wake Lock non supportato da questo browser'
          }
          disabled={!wakeLock.supported}
        >
          <Zap className={cn('w-4 h-4', wakeLock.active && 'fill-current')} />
        </Button>
      </div>
      {coachMode && (
        <div className="hidden md:flex items-center gap-1 rounded-full border bg-card/95 px-3 py-1.5 text-xs text-muted-foreground shadow-lg backdrop-blur">
          <PanelRightOpen className="w-3.5 h-3.5" />
          Modalità allenamento attiva
        </div>
      )}
    </div>
  );
}
