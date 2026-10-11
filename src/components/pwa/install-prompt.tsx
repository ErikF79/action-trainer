'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { X, Download, Share, PlusSquare } from 'lucide-react';

interface BIPEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function isIOS(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function isStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as unknown as { standalone?: boolean }).standalone === true;
}

export function InstallPrompt() {
  const [deferredEvent, setDeferredEvent] = useState<BIPEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [iosMode, setIosMode] = useState(false);

  useEffect(() => {
    if (isStandalone()) return;

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredEvent(e as BIPEvent);
      const alreadyDismissed = localStorage.getItem('at-install-dismissed') === '1';
      if (!alreadyDismissed) setVisible(true);
    };
    window.addEventListener('beforeinstallprompt', handler);

    if (isIOS()) {
      const alreadyDismissed = localStorage.getItem('at-install-dismissed') === '1';
      if (!alreadyDismissed) {
        setTimeout(() => {
          setIosMode(true);
          setVisible(true);
        }, 3000);
      }
    }

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (!visible || dismissed) return null;
  if (!iosMode && !deferredEvent) return null;

  const install = async () => {
    if (!deferredEvent) return;
    setVisible(false);
    await deferredEvent.prompt();
    const choice = await deferredEvent.userChoice;
    if (choice.outcome === 'dismissed') {
      localStorage.setItem('at-install-dismissed', '1');
    }
    setDeferredEvent(null);
  };

  const close = () => {
    setVisible(false);
    setDismissed(true);
    localStorage.setItem('at-install-dismissed', '1');
  };

  return (
    <div className="fixed bottom-4 left-4 z-50 max-w-xs rounded-xl border bg-card p-4 shadow-card-pop">
      <div className="flex items-start gap-3">
        {iosMode ? (
          <PlusSquare className="w-5 h-5 text-primary shrink-0 mt-0.5" />
        ) : (
          <Download className="w-5 h-5 text-primary shrink-0 mt-0.5" />
        )}
        <div className="space-y-2 flex-1">
          {iosMode ? (
            <>
              <p className="text-sm font-medium">Installa Action Trainer</p>
              <p className="text-xs text-muted-foreground">
                Tocca <Share className="w-3.5 h-3.5 inline -mt-0.5" />{' '}
                <strong>Condividi</strong>, poi <strong>Aggiungi a Schermata Home</strong>.
              </p>
              <Button size="sm" variant="ghost" onClick={close}>Capito</Button>
            </>
          ) : (
            <>
              <p className="text-sm font-medium">Installa Action Trainer</p>
              <p className="text-xs text-muted-foreground">
                Usala offline in palestra, come un&apos;app vera sul tuo dispositivo.
              </p>
              <div className="flex gap-2">
                <Button size="sm" onClick={install}>Installa</Button>
                <Button size="sm" variant="ghost" onClick={close}>Non ora</Button>
              </div>
            </>
          )}
        </div>
        <Button size="icon" variant="ghost" className="w-6 h-6 shrink-0" onClick={close}>
          <X className="w-3 h-3" />
        </Button>
      </div>
    </div>
  );
}
