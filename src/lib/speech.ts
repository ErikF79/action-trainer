export interface SpeechOptions {
  enabled: boolean;
  rate?: number;
  volume?: number;
  pitch?: number;
  lang?: string;
}

function pickItalianVoice(): SpeechSynthesisVoice | undefined {
  if (typeof window === 'undefined' || !window.speechSynthesis) return undefined;
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang.toLowerCase().startsWith('it') && v.localService) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('it')) ||
    voices.find((v) => v.default)
  );
}

export function speak(text: string, options: SpeechOptions): void {
  if (!options.enabled || !text.trim()) return;
  if (typeof window === 'undefined' || !window.speechSynthesis) return;

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = options.lang ?? 'it-IT';
    utterance.rate = options.rate ?? 1;
    utterance.volume = options.volume ?? 1;
    utterance.pitch = options.pitch ?? 1;
    const voice = pickItalianVoice();
    if (voice) utterance.voice = voice;
    window.speechSynthesis.speak(utterance);
  } catch {
    // speech non disponibile: ignora silenziosamente
  }
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

export function primeVoices(): void {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.getVoices();
  }
}
