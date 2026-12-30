import type { WorldId } from '../career/worlds';
import type { IconId } from '../ui/skins/icons';
import type { PropName } from '../maps/kit';

// The golden animals, one for every world that has one, and what each is built of. Places on the body in metres, the same as `PLACES` in `art/props/penguin`, `art/props/raccoon` and `art/props/sloth` (their y is -z here).
export type Animal = 'penguin' | 'raccoon' | 'sloth';
interface At { x: number; y: number; z: number }
export interface Build {
  neck: number; // where the head sits
  turns: number; // height the head turns around, inside of it
  face: { head: PropName; bold: PropName; happy: PropName };
  arm: { piece: PropName; at: At; hangs: number }; // how far it stands away from the body at rest
  leg: { piece: PropName; at: At; spread: number; swings: number }; // toes outwards; radians it swings when he runs
  flag: { piece: PropName; at: At }; // flies behind him
  tail?: { piece: PropName; at: At };
  tool?: { piece: PropName; at: At }; // in the right hand while he waves, measured from the shoulder
  tyre?: { piece: PropName; radius: number }; // he runs on it
  leaf?: { piece: PropName; high: number }; // he lies on it, so far over the road
  print: { gold: PropName; rim: PropName };
}
export const BUILDS: Readonly<Record<Animal, Build>> = {
  penguin: {
    neck: 1.46, turns: 1.72,
    face: { head: 'penguin_head', bold: 'penguin_eyes', happy: 'penguin_laugh' },
    arm: { piece: 'penguin_wing', at: { x: -0.02, y: 1.33, z: 0.6 }, hangs: 0.36 },
    leg: { piece: 'penguin_foot', at: { x: 0.06, y: 0.13, z: 0.37 }, spread: 0.24, swings: 0 },
    flag: { piece: 'penguin_scarf', at: { x: -0.42, y: 1.44, z: -0.46 } },
    print: { gold: 'penguin_print', rim: 'penguin_snow' },
  },
  raccoon: {
    neck: 1.36, turns: 1.62,
    face: { head: 'raccoon_head', bold: 'raccoon_eyes', happy: 'raccoon_laugh' },
    arm: { piece: 'raccoon_arm', at: { x: 0, y: 1.2, z: 0.4 }, hangs: 0.2 },
    leg: { piece: 'raccoon_leg', at: { x: 0.02, y: 0.36, z: 0.27 }, spread: 0.16, swings: 0.85 },
    flag: { piece: 'raccoon_ends', at: { x: -0.4, y: 1.36, z: 0 } },
    tail: { piece: 'raccoon_tail', at: { x: -0.42, y: 0.55, z: 0 } },
    tool: { piece: 'raccoon_wrench', at: { x: 0.1, y: -0.58, z: -0.26 } },
    tyre: { piece: 'raccoon_tyre', radius: 0.8 },
    print: { gold: 'raccoon_paw', rim: 'raccoon_oil' },
  },
  sloth: {
    neck: 1.38, turns: 1.62,
    face: { head: 'sloth_head', bold: 'sloth_eyes', happy: 'sloth_laugh' },
    arm: { piece: 'sloth_arm', at: { x: 0, y: 1.2, z: 0.42 }, hangs: 0.14 },
    leg: { piece: 'sloth_leg', at: { x: 0.04, y: 0.34, z: 0.28 }, spread: 0.2, swings: 0.5 },
    flag: { piece: 'sloth_ends', at: { x: -0.42, y: 1.36, z: 0 } },
    leaf: { piece: 'sloth_leaf', high: 0.2 },
    print: { gold: 'sloth_print', rim: 'sloth_moss' },
  },
};
/** What people see of him outside of a race. */
export const LOOKS: Readonly<Record<Animal, { icon: IconId; print: IconId }>> = {
  penguin: { icon: 'golden_penguin', print: 'golden_print' },
  raccoon: { icon: 'golden_raccoon', print: 'golden_paw' },
  sloth: { icon: 'golden_sloth', print: 'golden_claw' },
};
const LIVES: Readonly<Record<WorldId, Animal>> = { winter: 'penguin', yard: 'raccoon', jungle: 'sloth' };
export const animalOf = (world: WorldId): Animal => LIVES[world];
