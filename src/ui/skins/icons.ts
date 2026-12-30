import { DK, E, NV, OR, P, R, W, YE, draw, type Part } from '../../garage/pen';
import type { ModeId } from '../../core/types';
import type { ActionId, SuperId } from '../../vehicles/specs';

// Pictures for the buttons. The toys are modelled and photographed by art/icons, only the two layouts are drawn here.
type ToyId = ActionId | SuperId | 'brake' | 'pause' | 'sound' | 'mute' | 'shield' | 'gear' | 'info' | 'camera' | 'coin' | 'box' | 'boxopen' | 'tasks' | 'land' | `cup${0 | 1 | 2 | 3 | 4 | 5 | 6}`
  | `medal_${'cup' | 'target' | 'crate' | 'clock' | 'none'}` | `mode_${ModeId}` | 'nut' | 'nut_none' | 'trophy_winter' | 'trophy_yard' | 'trophy_jungle' | 'trophy_town' | 'golden_penguin' | 'golden_print' | 'golden_raccoon' | 'golden_paw' | 'golden_sloth' | 'golden_claw' | 'brush' | `draw_${string}`;
export type IconId = ToyId | 'split' | 'left';

const toys = import.meta.glob<string>('../../assets/icons/*.webp', { query: '?url', import: 'default', eager: true });

/** A phone that lies on its side: two arrows and two buttons. */
const phone = (one: string, two: string, x1: number, x2: number): readonly Part[] =>
  [[DK, R(2, 22, 96, 56, 10)], [NV, R(8, 28, 84, 44, 4), 0], [W, one, 0], [W, two, 0], [OR, E(x1, 59, 7.5), 0], [YE, E(x2, 59, 7.5), 0]];
const LAYOUTS: Partial<Record<IconId, readonly Part[]>> = {
  split: phone(P(11, 59, 25, 47, 25, 71), P(89, 59, 75, 47, 75, 71), 37, 63),
  left: phone(P(11, 59, 25, 47, 25, 71), P(46, 59, 32, 47, 32, 71), 65, 82),
};

function drawn(parts: readonly Part[]): string {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 192;
  const c = canvas.getContext('2d') as CanvasRenderingContext2D;
  c.translate(9, 9);
  c.scale(1.74, 1.74);
  draw(c, parts);
  return canvas.toDataURL();
}

/** The picture as an address for `src` or CSS. */
export function iconUrl(id: IconId): string {
  const layout = LAYOUTS[id];
  return layout ? drawn(layout) : (toys[`../../assets/icons/${id}.webp`] ?? '');
}
export const iconImage = (id: IconId): string => `<img src="${iconUrl(id)}" alt="">`;
