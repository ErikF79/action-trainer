let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) audioCtx = new Ctor();
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

interface ToneOptions {
  freq?: number;
  duration?: number;
  type?: OscillatorType;
  volume?: number;
  delay?: number;
  endFreq?: number;
}

export function playTone({
  freq = 440,
  duration = 0.15,
  type = 'sine',
  volume = 0.25,
  delay = 0,
  endFreq,
}: ToneOptions = {}): void {
  const ctx = getCtx();
  if (!ctx) return;

  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, endFreq), t0 + duration);
  }

  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

export const sfx = {
  tick: () => {
    playTone({ freq: 950, duration: 0.07, type: 'square', volume: 0.12 });
  },
  alarm: () => {
    playTone({ freq: 820, duration: 0.18, type: 'square', volume: 0.2, delay: 0 });
    playTone({ freq: 820, duration: 0.18, type: 'square', volume: 0.2, delay: 0.25 });
    playTone({ freq: 620, duration: 0.35, type: 'square', volume: 0.22, delay: 0.5 });
  },
  correct: () => {
    playTone({ freq: 523, duration: 0.12, type: 'triangle', volume: 0.25, delay: 0 });
    playTone({ freq: 659, duration: 0.12, type: 'triangle', volume: 0.25, delay: 0.1 });
    playTone({ freq: 784, duration: 0.2, type: 'triangle', volume: 0.28, delay: 0.2 });
  },
  wrong: () => {
    playTone({ freq: 220, duration: 0.3, type: 'sawtooth', volume: 0.15 });
  },
  click: () => {
    playTone({ freq: 1400, duration: 0.04, type: 'sine', volume: 0.08 });
  },
  swoosh: () => {
    playTone({ freq: 300, endFreq: 900, duration: 0.18, type: 'sine', volume: 0.15 });
  },
  pop: (index = 0) => {
    const scale = [523, 587, 659, 698, 784, 880];
    playTone({ freq: scale[index % scale.length], duration: 0.22, type: 'triangle', volume: 0.25 });
  },
  gong: () => {
    playTone({ freq: 392, duration: 0.7, type: 'sine', volume: 0.3 });
    playTone({ freq: 588, duration: 0.55, type: 'sine', volume: 0.18, delay: 0.02 });
    playTone({ freq: 196, duration: 0.9, type: 'sine', volume: 0.2, delay: 0.05 });
  },
};
