import { BL, BR, DK, E, GO, GR, GY, H, K, L, OR, P, PK, R, RD, S, SK, ST, W, YE, both, draw, type Part } from '../../garage/pen';
import type { ActionId, SuperId } from '../../vehicles/specs';

// Pictures for the buttons, drawn like the stickers.
const fire = (x: number, y: number, s: number): Part[] => [
  [RD, `M${x} ${y - 26 * s}Q${x + 20 * s} ${y - 6 * s} ${x + 16 * s} ${y + 8 * s}Q${x + 10 * s} ${y + 20 * s} ${x} ${y + 20 * s}Q${x - 10 * s} ${y + 20 * s} ${x - 16 * s} ${y + 8 * s}Q${x - 18 * s} ${y - 6 * s} ${x - 7 * s} ${y - 12 * s}Q${x - 6 * s} ${y - 20 * s} ${x} ${y - 26 * s}Z`],
  [YE, `M${x} ${y - 8 * s}Q${x + 9 * s} ${y + 2 * s} ${x + 7 * s} ${y + 10 * s}Q${x} ${y + 18 * s} ${x - 7 * s} ${y + 10 * s}Q${x - 9 * s} ${y + 2 * s} ${x} ${y - 8 * s}Z`, 0],
];
const tyre = (x: number, y: number, r: number): Part[] => [[K, E(x, y, r)], [DK, E(x, y, r * 0.76), 2.4], [ST, E(x, y, r * 0.5)], [K, S(x, y, r * 0.4, r * 0.18, 5), 0]];
const ball = (x: number, y: number, r: number): Part[] => [[DK, E(x, y, r)], [GY, E(x - r * 0.3, y - r * 0.34, r * 0.3, r * 0.22, -40), 0]];

const ICONS: Record<ActionId | SuperId | 'brake' | 'pause' | 'sound' | 'mute' | 'cars' | 'maps' | 'paint' | 'stickers' | 'shield', readonly Part[]> = {
  turbo: [...fire(28, 70, 1), ...fire(72, 70, 1), ...fire(50, 78, 1.1), [ST, P(16, 46, 36, 46, 40, 12, 12, 12)], [ST, P(64, 46, 84, 46, 88, 12, 60, 12)], [DK, L(14, 24, 38, 24), 4], [DK, L(62, 24, 86, 24), 4]],
  plasma: [['#8b45e0', 'M4 50Q28 24 60 28L96 50L60 72Q28 76 4 50Z'], ['#ff9dff', 'M24 50Q40 36 62 40L82 50L62 60Q40 64 24 50Z', 0], [W, E(64, 50, 9, 6), 0], [YE, S(20, 18, 11, 4, 4), 0], [YE, S(22, 84, 9, 3, 4), 0]],
  spikes: [24, 50, 76].flatMap((x, i) => [[ST, P(x - 11, 84, x, i === 1 ? 4 : 18, x + 11, 84)] as const, ['#8d93a3', P(x, i === 1 ? 4 : 18, x + 11, 84, x, 84), 0] as const, [RD, R(x - 13, 80, 26, 13, 3)] as const]),
  tyre: [...fire(24, 40, 1.2), ...fire(50, 28, 1.2), ...fire(76, 40, 1.2), ...tyre(50, 62, 33)],
  heart: [[PK, H(54, 54, 40)], ['#ffc4dd', E(37, 38, 8, 5, -40), 0], [W, L(2, 34, 14, 40), 5], [W, L(2, 54, 12, 56), 5], [W, L(6, 74, 18, 70), 5]],
  ball: [...ball(56, 52, 36), [W, L(2, 34, 14, 36), 5], [W, L(0, 52, 11, 52), 5], [W, L(2, 70, 14, 68), 5]],
  rocket: [[OR, P(6, 94, 12, 66, 22, 76, 34, 88), 0], [RD, P(12, 58, 34, 50, 48, 64, 42, 88, 32, 74, 24, 68)], [GR, 'M22 64L62 20Q78 6 96 4Q94 22 80 38L36 78Z'], [RD, 'M62 20Q78 6 96 4Q94 22 80 38Z'], [W, E(52, 48, 8)]],
  mine: [...[0, 60, 120, 180, 240, 300].map((a) => [GY, L(50, 52, 50 + Math.sin(a / 57.3) * 42, 52 - Math.cos(a / 57.3) * 42), -8] as const), [DK, E(50, 52, 31)], [RD, E(50, 52, 13)], [W, E(45, 47, 4), 0], [GY, E(32, 38, 6, 4, -40), 0]],
  oil: [['#2a2632', 'M50 4Q84 48 84 66Q82 96 50 96Q18 96 16 66Q16 48 50 4Z'], ['#7d6cff', 'M28 62Q30 84 50 86', 6], ['#59d8ff', 'M38 66Q40 76 50 77', 4]],
  swap: [[SK, P(4, 34, 58, 34, 58, 12, 96, 44, 58, 60, 58, 50, 4, 50), 0], [BL, P(6, 20, 60, 20, 60, 4, 96, 32, 60, 60, 60, 44, 6, 44)], [PK, P(94, 56, 40, 56, 40, 40, 4, 68, 40, 96, 40, 80, 94, 80)]],
  harpoon: [['#f2c88e', 'M6 62Q18 42 32 62T58 70', 4], [ST, L(10, 92, 70, 30), -7], [ST, 'M98 2L88 38L77 30L80 44L62 50L68 32L54 24Z'], [RD, L(22, 80, 34, 68), 9]],
  carousel: [...[0, 72, 144, 216, 288].flatMap((a) => tyre(50 + Math.sin(a / 57.3) * 33, 51 - Math.cos(a / 57.3) * 33, 16)), [OR, S(50, 51, 20, 11, 8)], [YE, S(50, 51, 10, 5, 8), 0]],
  hearts: [['#e0408c', 'M46 92C-20 50 6 0 46 24L36 42L52 54L40 72Z'], [PK, 'M54 92C120 50 94 0 58 22L50 40L64 52L52 70Z'], ['#ffc4dd', E(24, 32, 7, 5, -40), 0]],
  broadside: [...ball(20, 34, 14), ...ball(50, 18, 15), ...ball(80, 34, 14), [BR, P(24, 62, 76, 62, 88, 92, 12, 92)], [DK, P(38, 40, 62, 40, 68, 80, 32, 80)], [GO, L(36, 52, 64, 52), 5], [K, E(50, 42, 11, 5), 0]],
  airstrike: [[RD, E(50, 50, 38), -8], ...[0, 90, 180, 270].map((a) => [RD, L(50 + Math.sin(a / 57.3) * 24, 50 - Math.cos(a / 57.3) * 24, 50 + Math.sin(a / 57.3) * 46, 50 - Math.cos(a / 57.3) * 46), -7] as const), [YE, S(50, 50, 19, 9, 8)], [RD, E(50, 50, 5), 0]],
  ram: [[YE, P(2, 28, 22, 36, 6, 50, 22, 64, 2, 72), 0], [ST, P(30, 10, 62, 10, 98, 50, 62, 90, 30, 90, 46, 50)], ['#8d93a3', P(46, 50, 98, 50, 62, 90, 30, 90), 0], [RD, P(20, 22, 32, 22, 44, 50, 32, 78, 20, 78, 32, 50)], ...[20, 50, 80].map((y) => [K, E(58, y, 3), 0] as const)],
  brake: [[RD, P(32, 8, 68, 8, 92, 32, 92, 68, 68, 92, 32, 92, 8, 68, 8, 32)], [W, R(28, 28, 44, 44, 5)]],
  pause: both([YE, R(20, 12, 23, 76, 5)]),
  sound: [[W, 'M6 36H26L52 12V88L26 64H6Z'], [W, 'M66 34Q78 50 66 66M78 20Q100 50 78 80', -7]],
  mute: [[W, 'M6 36H26L52 12V88L26 64H6Z'], [RD, L(66, 36, 94, 64), -8], [RD, L(94, 36, 66, 64), -8]],
  cars: [[RD, 'M6 62Q8 44 26 42L38 24H66Q74 26 80 42Q94 44 96 62V74H6Z'], [SK, P(42, 30, 52, 30, 52, 42, 34, 42), 0], [SK, P(57, 30, 65, 30, 72, 42, 57, 42), 0], ...tyre(28, 74, 14), ...tyre(74, 74, 14)],
  maps: [['#f2c88e', 'M6 20L34 10L66 20L94 10V80L66 90L34 80L6 90Z'], [GR, 'M12 30Q28 20 30 40Q26 54 12 48Z', 0], [K, 'M34 10V80M66 20V90', 2.4], [RD, 'M50 74Q32 48 34 38Q36 24 50 24Q64 24 66 38Q68 48 50 74Z'], [W, E(50, 39, 6), 0]],
  paint: [[ST, 'M12 38H72V84Q72 92 64 92H20Q12 92 12 84Z'], [BL, 'M12 38Q42 28 72 38V58Q66 66 60 58Q54 50 48 60V70Q42 78 36 70V58Q28 50 22 58Q12 62 12 52Z'], [BR, L(58, 44, 88, 10), -8], [YE, 'M46 44L62 30L70 42L56 54Q44 60 40 56Z']],
  stickers: [[W, 'M10 14H66L90 38V90H10Z'], ['#c6ccd9', P(66, 14, 90, 38, 66, 38)], [YE, S(46, 58, 27, 11, 5)]],
  shield: [[BL, 'M50 4Q70 16 92 16Q94 72 50 96Q6 72 8 16Q30 16 50 4Z'], [SK, 'M50 14Q34 24 18 25Q20 64 50 84Z', 0]],
};
export type IconId = keyof typeof ICONS;

const ready = new Map<IconId, string>();
/** The picture as an address for `src` or CSS. */
export function iconUrl(id: IconId): string {
  const known = ready.get(id);
  if (known) return known;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 192;
  const c = canvas.getContext('2d') as CanvasRenderingContext2D;
  c.translate(9, 9);
  c.scale(1.74, 1.74);
  draw(c, ICONS[id]);
  const url = canvas.toDataURL();
  ready.set(id, url);
  return url;
}
export const iconImage = (id: IconId): string => `<img src="${iconUrl(id)}" alt="">`;
export const icons = Object.keys(ICONS) as IconId[];
