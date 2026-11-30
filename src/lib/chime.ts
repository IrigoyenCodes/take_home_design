// "¡Listo!" chime, synthesized with Web Audio: no audio files, no dependencies.
// Browsers only let a page make sound after the person tapped it, so the context is
// "unlocked" inside a tap (the "Pedir" button, or the sound switch on tracking).

/** Two soft notes going up (G5 → C6): friendly, short, audible over a noisy café. */
const NOTES = [
  { frequency: 784, at: 0 },
  { frequency: 1047, at: 0.14 },
];
const PEAK_GAIN = 0.22;
const ATTACK_S = 0.02;
const DECAY_S = 0.6;

let context: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (context) return context;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  context = new Ctor();
  return context;
}

/** Call from a tap: lets the page play the chime later, when no one is touching the screen. */
export function unlockSound() {
  const ctx = getContext();
  if (ctx?.state === 'suspended') void ctx.resume();
}

export function playChime() {
  const ctx = getContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') void ctx.resume();
  const start = ctx.currentTime;
  for (const note of NOTES) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t = start + note.at;
    osc.type = 'sine';
    osc.frequency.value = note.frequency;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(PEAK_GAIN, t + ATTACK_S);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + DECAY_S);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + DECAY_S + 0.05);
  }
}
