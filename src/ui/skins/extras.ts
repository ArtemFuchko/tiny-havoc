import { DK, E, GO, GY, K, L, P, PK, R, RD, S, ST, W, YE, type Part } from '../../garage/pen';
import type { Shape } from './index';

// What sticks out of a part: bolts, spikes, a bow, rope. `under` is drawn before the part, `over` on top of it.
interface Extra { under: readonly Part[]; over: readonly Part[] }

const bolt = (x: number, y: number, r = 4.6, color = GY): Part[] => [[color, E(x, y, r)], [K, L(x - r * 0.5, y + r * 0.3, x + r * 0.5, y - r * 0.3), 1.8]];
/** Where small things sit on every shape. */
const corners = (shape: Shape, w: number, h: number): [number, number][] =>
  shape === 'arrow' ? [[88, 37], [88, 63], [52, 20], [52, 80]] : shape === 'round' ? [[22, 22], [78, 22], [22, 78], [78, 78]] : [[h * 0.24, h * 0.24], [w - h * 0.24, h * 0.24], [h * 0.24, h * 0.76], [w - h * 0.24, h * 0.76]];

export const EXTRAS: Record<string, (shape: Shape, w: number, h: number) => Extra> = {
  Tank: (shape, w, h) => ({
    under: shape === 'arrow' ? [[ST, P(20, 38, 34, 24, 13, 15)] as const, [ST, P(20, 66, 34, 80, 12, 92)] as const, [ST, P(74, 34, 88, 34, 81, 12)] as const, [ST, P(74, 74, 88, 74, 81, 96)] as const]
      : shape === 'round' ? [0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const [s, k] = [Math.sin(a / 57.3), -Math.cos(a / 57.3)]; return [ST, P(50 + s * 38 + k * 9, 50 + k * 38 - s * 9, 50 + s * 55, 50 + k * 55, 50 + s * 38 - k * 9, 50 + k * 38 + s * 9)] as const; })
        : [0.2, 0.4, 0.6, 0.8].map((k) => [ST, P(w * k - 8, 10, w * k + 8, 10, w * k, -8)] as const),
    over: corners(shape, w, h).flatMap(([x, y]) => bolt(x, y, 4.6, '#b9b2bd')),
  }),
  Pirate: (shape, w, h) => ({
    under: [],
    over: shape === 'round' ? [[GO, `${E(50, 50, 41)}`, 7], [K, E(50, 50, 36.5), 2], [K, E(50, 50, 45), 3.4], ...[0, 90, 180, 270].flatMap((a) => bolt(50 + Math.sin(a / 57.3) * 41, 50 - Math.cos(a / 57.3) * 41, 4, YE))]
      : shape === 'arrow' ? [[GO, L(78, 26, 78, 74), 8], [K, L(73.4, 28, 73.4, 72), 2], [K, L(82.6, 28, 82.6, 72), 2], ...bolt(78, 38, 3, YE), ...bolt(78, 62, 3, YE)]
        : [h * 0.36, w - h * 0.36].flatMap((x) => [[GO, L(x, 7, x, h - 7), 10] as const, [K, L(x - 6, 7, x - 6, h - 7), 2] as const, [K, L(x + 6, 7, x + 6, h - 7), 2] as const]),
  }),
  Cute: (shape, w) => {
    const [x, y, s] = shape === 'arrow' ? [84, 24, 0.8] : shape === 'round' ? [80, 14, 0.9] : [w - 22, 6, 1];
    const wing = (d: number): Part => [PK, `M${x} ${y}Q${x + d * 14 * s} ${y - 17 * s} ${x + d * 21 * s} ${y - 8 * s}Q${x + d * 23 * s} ${y + 4 * s} ${x + d * 17 * s} ${y + 12 * s}Q${x + d * 9 * s} ${y + 11 * s} ${x} ${y}Z`];
    return { under: [], over: [wing(-1), wing(1), ['#e0408c', E(x, y, 5.4 * s, 6.4 * s)]] };
  },
  Drifter: (shape) => ({
    under: [],
    over: shape === 'round' ? [[K, E(50, 50, 40), 13], [DK, E(50, 50, 40), 2.4], ['#17bda6', E(50, 50, 33), 4], [K, E(50, 50, 30.6), 2], [W, 'M18 30A38 38 0 0 1 34 15', 3]] : shape === 'arrow' ? [[RD, L(90, 34, 90, 66), 5]] : [],
  }),
  Military: (shape, w, h) => ({ under: [], over: [...corners(shape, w, h).slice(0, shape === 'arrow' ? 2 : 4).flatMap(([x, y]) => bolt(x, y, 3.6, '#c9c29a')), ...(shape === 'arrow' ? [[W, S(76, 50, 8, 3.4, 5), 0] as const] : [])] }),
  Rebel: (shape, w, h) => ({ under: [], over: shape === 'arrow' ? [...bolt(88, 36, 3.6), ...bolt(88, 64, 3.6)] : corners(shape, w, h).slice(0, 2).flatMap(([x, y]) => bolt(x - (x > w / 2 ? -5 : 5), y - 6, 3.6)) }),
  Speedster: (shape, w, h) => ({ under: [], over: shape === 'bar' ? [[W, R(w - h * 0.62, h * 0.2, 0.1, h * 0.5), 0.1]] : [] }),
  Nightrider: () => ({ under: [], over: [] }),
};
