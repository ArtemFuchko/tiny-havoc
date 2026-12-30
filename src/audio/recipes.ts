import type { Layer, Recipe } from './synth';

// Every effect of the game. Big sounds have three parts: a crack at the beginning, a body and a tail.
export type SoundName =
  | 'plasma' | 'spikes' | 'tyre' | 'ball' | 'heart' | 'rocket' | 'harpoon' | 'mine' | 'mineset' | 'oil' | 'volley' | 'whirl' | 'charm' | 'ram' | 'raid' | 'whistle'
  | 'hit' | 'explosion' | 'bang' | 'spin' | 'block' | 'shield' | 'crate' | 'turbo' | 'swap' | 'super' | 'ready' | 'bounce' | 'land' | 'bump' | 'splash' | 'rip' | 'rumble' | 'press' | 'squash' | 'boing' | 'sneeze' | 'monkey' | 'coconut' | 'tail' | 'yawn' | 'bubbles' | 'snowman' | 'firework'
  | 'beep' | 'go' | 'alarm' | 'win' | 'finish' | 'arrive' | 'tap' | 'choose' | 'buy' | 'no' | 'put' | 'lap' | 'squeak' | 'caught';

const noise = (from: number, to: number, time: number, volume: number, more: Partial<Layer> = {}): Layer => ({ wave: 'noise', from, to, time, volume, ...more });
const sine = (from: number, to: number, time: number, volume: number, more: Partial<Layer> = {}): Layer => ({ wave: 'sine', from, to, time, volume, ...more });
const tone = (wave: Layer['wave'], from: number, to: number, time: number, volume: number, more: Partial<Layer> = {}): Layer => ({ wave, from, to, time, volume, ...more });
/** A toy bell: a clear tone with a glassy beginning. */
const bell = (hz: number, at: number, time = 0.5, volume = 0.6): Layer[] => [
  sine(hz, hz, time, volume, { at, fade: 5, fm: [3.01, 0.25] }),
  sine(hz * 2, hz * 2, time * 0.5, volume * 0.3, { at, fade: 7 }),
];
/** A short brass note for fanfares. */
const brass = (hz: number, at: number, time: number, volume = 0.5): Layer[] => [
  tone('saw', hz, hz, time, volume, { at, attack: 0.02, fade: 1.6, low: hz * 5, wobble: [5.5, 0.006] }),
  tone('saw', hz * 1.006, hz * 1.006, time, volume * 0.7, { at, attack: 0.025, fade: 1.6, low: hz * 4 }),
];
const boom = (at = 0, size = 1): Layer[] => [
  noise(5200, 900, 0.05, 0.9, { at, width: 3, fade: 3 }),
  sine(170 / size, 34, 0.55 * size, 1.1, { at, bend: 2.4, fade: 4, drive: 0.35 }),
  noise(1500 / size, 110, 0.75 * size, 0.85, { at, bend: 2, width: 2.2, fade: 4.5, drive: 0.2 }),
];
const [C5, E5, G5, A5, C6, E6, G6] = [523, 659, 784, 880, 1047, 1319, 1568];

export const RECIPES: Record<SoundName, Recipe> = {
  // Weapons, each with its own voice
  plasma: { volume: 0.5, layers: [tone('saw', 1900, 240, 0.2, 0.7, { fm: [1.5, 0.8], bend: 1.6, low: 5200 }), sine(3200, 500, 0.12, 0.5, { bend: 2 }), noise(6000, 2500, 0.09, 0.3)] },
  spikes: { volume: 0.5, layers: [0, 0.045, 0.09].flatMap((at) => [sine(1500 + at * 4000, 1300, 0.22, 0.5, { at, fm: [2.76, 0.9], fade: 6 }), noise(7000, 4000, 0.05, 0.5, { at, width: 2 })]) },
  tyre: { volume: 0.5, layers: [noise(500, 2600, 0.38, 0.9, { attack: 0.06, width: 1.2, fade: 3 }), sine(150, 70, 0.22, 0.8, { bend: 2 }), noise(4200, 1800, 0.3, 0.35, { beat: [26, 0.8] })] },
  ball: { volume: 0.7, echo: 0.05, layers: [...boom(0, 0.8), noise(3000, 400, 0.12, 0.6, { width: 2 })] },
  heart: { volume: 0.45, layers: [...bell(E6, 0, 0.3), ...bell(G6, 0.06, 0.35), sine(300, 900, 0.18, 0.5, { bend: 0.7 }), noise(2500, 5000, 0.2, 0.15)] },
  rocket: { volume: 0.55, layers: [noise(900, 3400, 0.6, 0.9, { attack: 0.03, bend: 1.5, width: 1.6, fade: 3.2 }), tone('saw', 90, 210, 0.5, 0.5, { low: 900, drive: 0.5, fade: 3 }), noise(5000, 1500, 0.06, 0.7, { width: 3 })] },
  harpoon: { volume: 0.55, layers: [noise(4200, 1500, 0.07, 0.9, { width: 2.5 }), sine(720, 520, 0.4, 0.5, { fm: [1.41, 1.1], fade: 6 }), ...[0.06, 0.1, 0.14, 0.18, 0.22, 0.26].map((at) => noise(3600, 3000, 0.022, 0.5, { at, width: 0.6 }))] },
  mine: { volume: 0.45, layers: [sine(330, 300, 0.35, 0.6, { fm: [2.3, 1.2], fade: 7 }), sine(120, 60, 0.16, 0.9, { bend: 2 }), noise(2600, 900, 0.05, 0.6)] },
  mineset: { volume: 0.5, layers: [sine(170, 55, 0.2, 1, { bend: 2 }), noise(1800, 500, 0.07, 0.7), sine(1250, 1250, 0.09, 0.5, { at: 0.16 }), sine(1250, 1250, 0.09, 0.5, { at: 0.34 })] },
  oil: { volume: 0.55, layers: [0, 0.09, 0.2, 0.28].map((at, i) => sine(170 + i * 40, 520 - i * 60, 0.13, 0.7, { at, bend: 0.6, fade: 3, attack: 0.02 })).concat(noise(700, 240, 0.5, 0.5, { width: 1.5, attack: 0.05, fade: 3 })) },
  volley: { volume: 0.8, echo: 0.09, layers: [0, 0.05, 0.12, 0.17].flatMap((at) => boom(at, 0.85)) },
  whirl: { volume: 0.6, layers: [noise(400, 2800, 0.7, 0.9, { attack: 0.12, width: 1, fade: 2, beat: [15, 0.7] }), sine(90, 190, 0.6, 0.6, { beat: [15, 0.6], fade: 2, attack: 0.05 })] },
  charm: { volume: 0.5, layers: [C5, E5, G5, C6, E6, G6].flatMap((hz, i) => bell(hz * 1.5, i * 0.055, 0.6, 0.45)) },
  ram: { volume: 0.7, layers: [...[98, 147, 196].map((hz) => tone('saw', hz, hz * 1.02, 0.75, 0.5, { attack: 0.04, fade: 1.2, low: 1500, drive: 0.6 })), noise(300, 1500, 0.7, 0.5, { attack: 0.1, fade: 2 })] },
  raid: { volume: 0.55, layers: [...[0, 0.1].map((at) => tone('square', 1350, 1350, 0.06, 0.25, { at, fade: 0.5 })), noise(500, 2400, 1.1, 0.9, { at: 0.12, attack: 0.5, width: 0.9, fade: 1.4, bend: 0.6 }), tone('saw', 120, 80, 1, 0.45, { at: 0.12, attack: 0.4, low: 500, fade: 1.2, drive: 0.4 })] },
  whistle: { volume: 0.35, layers: [sine(2300, 640, 1, 0.8, { attack: 0.08, fade: 0.3, bend: 0.7, wobble: [7, 0.008] }), noise(2300, 700, 1, 0.2, { attack: 0.3, width: 0.3, fade: 0 })] },

  // What happens to cars
  hit: { volume: 0.75, layers: [noise(3800, 700, 0.09, 1, { width: 2.5, drive: 0.5 }), sine(240, 70, 0.2, 1, { bend: 2, drive: 0.4 }), sine(560, 480, 0.3, 0.4, { fm: [1.73, 1.6], fade: 7 }), ...[0.05, 0.11, 0.16].map((at) => noise(5200, 3600, 0.04, 0.3, { at, width: 0.8 }))] },
  explosion: { volume: 0.95, echo: 0.11, layers: [...boom(0, 1.25), ...[0.18, 0.27, 0.33, 0.42].map((at) => noise(2600, 1500, 0.06, 0.25, { at, width: 0.7 }))] },
  bang: { volume: 0.6, layers: boom(0, 0.6) },
  spin: { volume: 0.5, layers: [tone('saw', 1150, 620, 1.1, 0.35, { wobble: [9, 0.05], low: 3000, attack: 0.04, fade: 1.6 }), tone('saw', 1230, 640, 1, 0.3, { wobble: [11, 0.06], low: 3000, attack: 0.05, fade: 1.8 }), noise(2100, 1100, 1.1, 0.5, { width: 0.5, attack: 0.03, fade: 1.8 }), sine(200, 60, 0.25, 0.8, { bend: 2 })] },
  block: { volume: 0.55, layers: [...bell(1180, 0, 0.7, 0.6), ...bell(1770, 0.015, 0.5, 0.4), noise(5200, 2200, 0.08, 0.5), sine(260, 130, 0.2, 0.6)] },
  shield: { volume: 0.45, layers: [sine(260, 780, 0.45, 0.6, { attack: 0.05, fade: 1.8, wobble: [14, 0.02] }), sine(390, 1170, 0.45, 0.4, { attack: 0.08, fade: 1.8 }), ...bell(1560, 0.26, 0.5, 0.35)] },
  crate: { volume: 0.45, layers: [...bell(A5, 0, 0.18, 0.5), ...bell(1320, 0.07, 0.45, 0.6), noise(6500, 9000, 0.12, 0.15)] },
  turbo: { volume: 0.65, layers: [noise(300, 4200, 1.1, 0.9, { attack: 0.05, width: 1.4, fade: 2.4, bend: 2 }), tone('saw', 70, 260, 0.9, 0.6, { low: 1100, drive: 0.7, fade: 2, bend: 2 }), noise(4500, 1500, 0.07, 0.8, { width: 3 }), sine(900, 2600, 0.9, 0.12, { attack: 0.1, fade: 2 })] },
  swap: { volume: 0.55, layers: [sine(180, 1900, 0.32, 0.6, { fm: [0.5, 0.6], attack: 0.03, fade: 0.8 }), sine(1900, 160, 0.4, 0.6, { at: 0.3, fm: [0.5, 0.6], fade: 2 }), noise(800, 5200, 0.34, 0.35, { width: 0.6, attack: 0.05, fade: 0.5 }), noise(5000, 500, 0.35, 0.3, { at: 0.32, width: 0.6 })] },
  super: { volume: 0.55, layers: [tone('saw', 196, 392, 0.22, 0.5, { low: 2600, fade: 0.6 }), ...[392, 587, 784].map((hz) => tone('saw', hz, hz, 0.55, 0.35, { at: 0.16, low: 3600, fade: 3 })), sine(110, 45, 0.4, 0.9, { at: 0.16, bend: 2 }), noise(1200, 7000, 0.2, 0.3)] },
  ready: { volume: 0.45, layers: [C6, E6, G6, 2093].flatMap((hz, i) => bell(hz, i * 0.07, 0.45, 0.5)) },
  rumble: { volume: 1, echo: 0.12, layers: [noise(260, 90, 2, 1.1, { width: 2.4, attack: 0.35, fade: 1.2, drive: 0.4, beat: [11, 0.4] }), sine(62, 34, 1.9, 1, { attack: 0.3, fade: 1.3, drive: 0.3 }), noise(1800, 420, 1.7, 0.45, { at: 0.2, attack: 0.5, width: 1.8, fade: 1.6, beat: [17, 0.5] })] },
  rip: { volume: 0.7, layers: [noise(5200, 1400, 0.24, 1, { width: 1.6, fade: 2.2, beat: [52, 0.7] }), noise(2600, 500, 0.3, 0.7, { width: 2, fade: 3 }), sine(190, 70, 0.18, 0.8, { bend: 2 }), ...[E6, G6].flatMap((hz, i) => bell(hz, 0.1 + i * 0.07, 0.4, 0.3))] },
  press: { volume: 0.9, echo: 0.1, layers: [sine(120, 30, 0.4, 1.2, { bend: 2.4, drive: 0.4 }), noise(1800, 240, 0.22, 0.9, { width: 2.2, drive: 0.4 }), sine(410, 395, 0.5, 0.35, { fm: [1.41, 2], fade: 6 }), noise(5200, 2600, 0.5, 0.3, { at: 0.12, attack: 0.04, width: 1, fade: 2 })] },
  squash: { volume: 0.7, layers: [sine(700, 120, 0.22, 0.8, { bend: 2, fm: [1.7, 1.4] }), noise(3600, 600, 0.14, 0.9, { width: 2 }), ...[0.05, 0.1, 0.14].map((at) => noise(4800, 3000, 0.05, 0.35, { at, width: 0.8 })), tone('square', 300, 90, 0.25, 0.3, { at: 0.05, low: 1400, bend: 1.6 })] },
  sneeze: { volume: 0.85, layers: [sine(190, 420, 0.24, 0.5, { bend: 1.4, attack: 0.08, wobble: [11, 0.05] }), noise(3800, 700, 0.5, 1, { at: 0.2, width: 2.6, fade: 3, drive: 0.3 }), tone('saw', 520, 130, 0.42, 0.55, { at: 0.2, bend: 1.8, low: 1500, wobble: [27, 0.09], fade: 2.6 }), noise(6500, 2200, 0.7, 0.3, { at: 0.24, width: 1.4, fade: 4 })] },
  monkey: { volume: 0.5, layers: [[0, 420, 620], [0.11, 460, 700], [0.22, 700, 1150], [0.36, 820, 1300], [0.48, 700, 1050]].flatMap(([at = 0, from = 0, to = 0]) => [tone('saw', from, to, 0.1, 0.5, { at, attack: 0.012, bend: 0.8, low: 2600, fade: 2 }), sine(from, to, 0.1, 0.5, { at, fm: [2, 0.6] })]) },
  coconut: { volume: 0.7, layers: [sine(420, 210, 0.16, 1, { bend: 2, fm: [1.6, 1.2], fade: 5 }), noise(2600, 700, 0.06, 0.9, { width: 2.4 }), ...[0.07, 0.13, 0.2].map((at) => sine(760 - at * 1200, 380, 0.09, 0.5, { at, fm: [1.7, 1], fade: 5 })), noise(5200, 1600, 0.35, 0.28, { at: 0.05, fade: 4 })] },
  tail: { volume: 0.75, layers: [noise(300, 1500, 0.22, 0.7, { attack: 0.08, width: 1.6, fade: 2 }), sine(150, 46, 0.32, 1.1, { at: 0.1, bend: 2.2, drive: 0.3 }), noise(1700, 380, 0.14, 0.8, { at: 0.1, width: 2 })] },
  yawn: { volume: 0.6, layers: [sine(110, 210, 0.7, 0.6, { bend: 0.7, attack: 0.2, wobble: [4.5, 0.05] }), tone('saw', 105, 64, 1.1, 0.5, { at: 0.55, bend: 1.4, attack: 0.08, low: 700, wobble: [7, 0.05], fade: 1.6 }), noise(5200, 3400, 1.2, 0.4, { at: 0.6, attack: 0.1, width: 0.9, fade: 1.8 })] },
  boing: { volume: 0.55, layers: [sine(160, 620, 0.5, 0.9, { bend: 0.5, wobble: [13, 0.12], fade: 2 }), tone('square', 160, 620, 0.45, 0.14, { bend: 0.5, wobble: [13, 0.12], low: 2400, fade: 2 })] },
  bubbles: { volume: 0.4, layers: [0, 0.07, 0.13, 0.22, 0.29, 0.38, 0.5, 0.58].map((at, i) => sine(520 + ((i * 197) % 460), 980 + ((i * 263) % 700), 0.07, 0.55, { at, bend: 0.6, attack: 0.01 })).concat(noise(3200, 5200, 0.8, 0.35, { attack: 0.15, width: 1.2, fade: 1.6 })) },
  snowman: { volume: 0.7, layers: [noise(2400, 420, 0.2, 1, { width: 2.2, fade: 2.6 }), sine(260, 80, 0.16, 0.9, { bend: 2 }), noise(5600, 3200, 0.12, 0.35, { at: 0.03, width: 1.2 }), ...[0.16, 0.27].map((at) => sine(1350, 1240, 0.1, 0.3, { at, fm: [2.3, 1], fade: 6 }))] },
  firework: { volume: 0.6, echo: 0.14, layers: [sine(900, 2300, 0.26, 0.28, { attack: 0.03, fade: 0.8, bend: 0.8 }), ...boom(0.27, 0.6), ...[0.4, 0.46, 0.53, 0.6, 0.68, 0.77].map((at, i) => noise(5200 + (i % 3) * 900, 3800, 0.045, 0.32, { at, width: 0.9 })), ...[C6, E6, G6].flatMap((hz, i) => bell(hz, 0.3 + i * 0.05, 0.5, 0.22))] },
  bounce: { volume: 0.45, layers: [sine(300, 110, 0.14, 1, { bend: 1.6 }), noise(900, 400, 0.05, 0.4), sine(420, 210, 0.1, 0.3, { at: 0.02, fm: [1.5, 0.5] })] },
  land: { volume: 0.7, layers: [sine(150, 38, 0.26, 1.1, { bend: 2.2, drive: 0.3 }), noise(700, 160, 0.16, 0.8, { width: 2 }), ...[0.05, 0.12].map((at) => noise(2300, 1500, 0.05, 0.25, { at, width: 0.7 })), sine(260, 220, 0.18, 0.2, { at: 0.03, fm: [1.9, 0.8] })] },
  bump: { volume: 0.4, layers: [sine(190, 80, 0.1, 1, { bend: 2 }), noise(1700, 600, 0.06, 0.7, { width: 2 })] },
  splash: { volume: 0.5, layers: [noise(1200, 3200, 0.12, 0.8, { width: 2 }), noise(2800, 700, 0.55, 0.6, { at: 0.06, width: 1.6, attack: 0.02 }), ...[0.12, 0.19, 0.29].map((at, i) => sine(500 + i * 130, 900 + i * 170, 0.06, 0.4, { at, bend: 0.7 }))] },

  // The race and the menu
  beep: { volume: 0.4, layers: [...bell(440, 0, 0.32, 0.7), tone('square', 440, 440, 0.12, 0.2, { low: 2200, fade: 1 })] },
  go: { volume: 0.55, layers: [...brass(A5, 0, 0.7, 0.4), ...brass(C5, 0, 0.7, 0.3), noise(2000, 6000, 0.3, 0.2)] },
  alarm: { volume: 0.3, layers: [tone('square', 1250, 1180, 0.08, 0.6, { low: 4200, fade: 0.8 })] },
  lap: { volume: 0.4, layers: [...bell(G5, 0, 0.25), ...bell(C6, 0.1, 0.5)] },
  win: { volume: 0.6, layers: [...brass(C5, 0, 0.16), ...brass(C5, 0.17, 0.1), ...brass(C5, 0.28, 0.1), ...brass(G5, 0.4, 0.28), ...brass(E5, 0.7, 0.18), ...brass(G5, 0.9, 0.9), ...brass(C6, 0.9, 1.1), ...brass(E6, 0.9, 1.1, 0.3), sine(130, 65, 0.5, 0.8, { at: 0.9, bend: 2 }), noise(7000, 5000, 1, 0.25, { at: 0.9, width: 2 })] },
  finish: { volume: 0.5, layers: [...brass(G5, 0, 0.16), ...brass(E5, 0.18, 0.16), ...brass(C5, 0.36, 0.7), ...bell(C6, 0.36, 0.8, 0.3)] },
  arrive: { volume: 0.25, layers: bell(A5, 0, 0.2) },
  tap: { volume: 0.28, layers: [sine(640, 420, 0.06, 0.9, { bend: 2 }), noise(3000, 1800, 0.02, 0.5)] },
  choose: { volume: 0.3, layers: [sine(420, 380, 0.05, 0.8), sine(740, 700, 0.09, 0.7, { at: 0.04 }), noise(3500, 2500, 0.02, 0.3)] },
  buy: { volume: 0.5, layers: [noise(5200, 3000, 0.06, 0.5), ...bell(1760, 0.05, 0.25, 0.5), ...bell(2349, 0.13, 0.7, 0.6), ...[0.02, 0.07, 0.1].map((at) => sine(2600, 2500, 0.07, 0.25, { at, fm: [1.9, 0.9] }))] },
  no: { volume: 0.35, layers: [tone('square', 220, 200, 0.1, 0.5, { low: 1200, fade: 1 }), tone('square', 165, 150, 0.17, 0.5, { at: 0.11, low: 1000, fade: 1.6 })] },
  squeak: { volume: 0.5, layers: [0, 0.16].flatMap((at) => [sine(620, 1180, 0.11, 0.9, { at, bend: 0.6, fm: [2, 0.7], fade: 2.5 }), tone('square', 610, 1150, 0.1, 0.16, { at, bend: 0.6, low: 2600 })]) },
  caught: { volume: 0.65, echo: 0.07, layers: [...[C5, E5, G5, C6].flatMap((hz, i) => brass(hz, i * 0.09, i === 3 ? 0.7 : 0.14, 0.4)), ...[C6, E6, G6, 2093, 2637].flatMap((hz, i) => bell(hz, 0.3 + i * 0.07, 0.7, 0.4))] },
  put: { volume: 0.5, layers: [sine(210, 90, 0.1, 1, { bend: 2 }), noise(1300, 500, 0.07, 0.8, { width: 1.6 }), noise(2600, 2000, 0.03, 0.3, { at: 0.05 })] },
};
