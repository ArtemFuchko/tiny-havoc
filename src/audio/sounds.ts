import { state } from '../core/state';
import { bufferOf, isMuted, mixer, wakeMixer } from './mixer';
import { RECIPES, type SoundName } from './recipes';
import { RATE, render } from './synth';

// Every sound is synthesised, there are no audio files. It is rendered once and then played like a record, a little higher or lower each time.
export type { SoundName };
const FAR = 95; // metres at which nothing can be heard any more
const VOICES = 26;
const REST: Partial<Record<SoundName, number>> = { bump: 0.45, bounce: 0.09, hit: 0.07 }; // seconds before the same sound may start again
const SAME: readonly SoundName[] = ['beep', 'go', 'alarm', 'ready', 'win', 'finish', 'lap', 'charm', 'super']; // tunes keep their pitch

const records = new Map<SoundName, AudioBuffer>();
const last = new Map<SoundName, number>();
let voices = 0;

function recordOf(name: SoundName, context: AudioContext): AudioBuffer {
  const known = records.get(name) ?? bufferOf(context, render(RECIPES[name]), RATE);
  records.set(name, known);
  return known;
}

/** Makes the records one by one in the pauses of the game. */
function press(names: SoundName[]): void {
  const [next, ...rest] = names;
  const desk = mixer();
  if (!next || !desk) return;
  recordOf(next, desk.context);
  setTimeout(() => press(rest), 30);
}

export const unlockAudio = (): void => wakeMixer(() => press(Object.keys(RECIPES) as SoundName[]));

export interface Place { x: number; z: number }
/** Where a sound comes from, heard from the player's car: how far and on which side. */
export function hear(at?: Place): { near: number; side: number; distance: number } {
  const { player } = state;
  if (!at || !player) return { near: 1, side: 0, distance: 0 };
  const [dx, dz] = [at.x - player.x, at.z - player.z];
  const distance = Math.hypot(dx, dz);
  const right = dx * Math.sin(player.heading) + dz * Math.cos(player.heading);
  return { near: Math.max(0, 1 - distance / FAR) ** 1.7, side: Math.max(-0.8, Math.min(0.8, right / 22)), distance };
}

/** Plays a sound. With a place it comes from there: quieter, duller and from the side. */
export function sound(name: SoundName, at?: Place): void {
  const desk = mixer();
  if (!desk || isMuted() || desk.context.state !== 'running') return;
  const { context } = desk;
  const now = context.currentTime;
  const { near, side, distance } = hear(at);
  if (near < 0.03 || (voices >= VOICES && near < 0.6) || now - (last.get(name) ?? -1) < (REST[name] ?? 0.035)) return;
  last.set(name, now);
  const source = context.createBufferSource();
  source.buffer = recordOf(name, context);
  source.playbackRate.value = SAME.includes(name) ? 1 : 0.94 + Math.random() * 0.12;
  const air = context.createBiquadFilter();
  air.type = 'lowpass';
  air.frequency.value = Math.max(700, 14000 * (1 - distance / FAR) ** 2);
  const gain = context.createGain();
  gain.gain.value = near;
  const pan = context.createStereoPanner();
  pan.pan.value = side;
  source.connect(air).connect(gain).connect(pan).connect(desk.in);
  voices++;
  source.onended = () => {
    voices--;
    pan.disconnect();
  };
  source.start();
}

/** Every button clicks, and the first touch of the page wakes the sound up. */
export function bindSounds(): void {
  for (const type of ['pointerup', 'keydown', 'click'] as const) addEventListener(type, unlockAudio, { capture: true });
  addEventListener('click', (e) => {
    const button = (e.target as Element | null)?.closest?.('button');
    if (button && !button.disabled && !button.closest('#controls')) sound(button.matches('.option, .flip, .chip, [data-tab]') ? 'choose' : 'tap');
  }, { capture: true });
}
