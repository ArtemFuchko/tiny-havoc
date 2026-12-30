import { damp } from './math';

// What sticks to the glass between the player and the race: lumps of snow and mud, oil, water, ice. Pure data: every lump is a crowd of drops that hold on, let go, run down and leave a trail.
// `pane` draws it. The race never reads it.
export type Splash = 'snow' | 'mud' | 'oil';
type Kind = Splash | 'water';
export const KINDS: readonly Kind[] = ['snow', 'mud', 'oil', 'water']; // a channel of the picture for each

/** Places and sizes are shares of the height of the screen, y goes up. */
export interface Drop { kind: Kind; x: number; y: number; r: number; vx: number; vy: number; hold: number; way: number; trail: boolean }
export const wet = {
  drops: [] as Drop[],
  wash: 0, // a sheet of water runs over the whole glass: 1 at first, then it runs out
  rain: 0, // how hard it rains onto the glass, 0 to 1
  frost: 0, // 1 at the moment of a fall into cold water; ice grows from the edges, stays and melts until it is 0
};

/** `fall` and `ease`: how fast a drop runs and how soon it gets there; `hold`: seconds before it lets go; `dry`: share of its size that it loses in a second; `trail`: size of what it leaves behind. */
const NATURE: Record<Kind, { fall: number; ease: number; hold: number; dry: number; trail: number }> = {
  snow: { fall: 0.1, ease: 1.6, hold: 1, dry: 0.62, trail: 0 },
  mud: { fall: 0.17, ease: 2.2, hold: 0.8, dry: 0.42, trail: 0.6 },
  oil: { fall: 0.3, ease: 2.4, hold: 0.4, dry: 0.36, trail: 0.66 },
  water: { fall: 0.95, ease: 5, hold: 0.25, dry: 0.3, trail: 0.5 },
};
export const MOST = 420; // drops at once
const LANDING = 15; // how fast a lump spreads when it hits the glass
const SMALL = 0.004;
const THIN = 0.006; // every drop gets this much smaller in a second, so small ones go first
const WIND = { x: 0.34, y: 0.2 }; // at top speed the air pushes everything away from the middle of the road
const WASH_TIME = 1.1;
const FROST_TIME = 3;
const MELTING = 0.4; // of the frost, from here on it drips
const NARROW = 0.24; // lumps land this close to the left and the right edge, so the road stays free

const random = (from: number, to: number): number => from + (to - from) * Math.random();
let wide = 1.78; // of the screen, for its height

function add(kind: Kind, x: number, y: number, r: number, vx = 0, vy = 0, hold = random(0.2, 1) * NATURE[kind].hold): void {
  if (wet.drops.length >= MOST) wet.drops.splice(Math.max(0, wet.drops.findIndex(({ trail }) => trail)), 1);
  wet.drops.push({ kind, x, y, r, vx, vy, hold, way: r, trail: false });
}

/** One lump: thick in the middle, with arms that end in drops, and small drops that fly further. */
function land(kind: Splash, size: number): void {
  const aside = random(-0.02, NARROW) * wide;
  const [x, y] = [Math.random() < 0.5 ? aside : wide - aside, random(0.45, 0.92)];
  const lean = random(0, Math.PI * 2);
  const fly = (angle: number, out: number, r: number, hold?: number): void => {
    const far = out * size * (1 + 0.4 * Math.cos(angle - lean)) * LANDING; // longer to one side: it came flying from somewhere
    add(kind, x, y, r * size, Math.cos(angle) * far, Math.sin(angle) * far, hold);
  };
  for (let i = 0; i < 4; i++) fly(lean + i * 1.6, random(0.01, 0.055), random(0.07, 0.1));
  const arms = 8;
  for (let i = 0; i < arms; i++) {
    const angle = lean + ((i + random(-0.3, 0.3)) / arms) * Math.PI * 2;
    const long = random(0.14, 0.36);
    const hold = random(0.25, 1) * NATURE[kind].hold; // an arm lets go as a whole
    for (let k = 1; k <= 4; k++) fly(angle + random(-0.05, 0.05), (long * (k + 0.6)) / 4.6, [0.058, 0.04, 0.03, 0.036][k - 1] as number * random(0.85, 1.15), hold);
  }
  for (let i = 0; i < (kind === 'snow' ? 20 : 12); i++) fly(random(0, Math.PI * 2), random(0.26, 0.5), random(0.01, 0.026));
}

/** Something wet hits the glass; `size` 1 is a big lump. */
export function splash(kind: Splash, count: number, size: number): void {
  for (let i = 0; i < count; i++) land(kind, size * random(0.75, 1.2));
}

/** A fall into cold water: it runs off the glass, and what is left freezes. */
export function freeze(): void {
  [wet.wash, wet.frost] = [1, 1];
  for (let i = 0; i < 46; i++) {
    const side = Math.random() < 0.78;
    const aside = random(0, NARROW * 1.4) * wide;
    add('water', side ? (i % 2 ? aside : wide - aside) : random(0, wide), side ? random(0.1, 1) : random(0.8, 1), random(0.008, 0.03));
  }
}

/** A fall into a warm swamp: a sheet of water, and mud that runs down. */
export function soak(): void {
  wet.wash = 1;
  splash('mud', 4, 1);
}

/** Water that comes off the melting ice. */
function drip(dt: number): void {
  if (wet.frost <= 0 || wet.frost > MELTING || Math.random() > dt * 30) return;
  const aside = random(0, 0.13) * wide;
  if (Math.random() < 0.5) add('water', random(0, wide), random(0.95, 1), random(0.008, 0.017));
  else add('water', Math.random() < 0.5 ? aside : wide - aside, random(0.25, 0.95), random(0.007, 0.016));
}

/** Drops of rain at the edges of the glass; the road stays free. */
function shower(dt: number): void {
  if (Math.random() > dt * 26 * wet.rain) return;
  const aside = random(0, NARROW * 1.15) * wide;
  const above = Math.random() < 0.3;
  add('water', above ? random(0, wide) : Math.random() < 0.5 ? aside : wide - aside, above ? random(0.88, 1) : random(0.2, 1), random(0.008, 0.02));
}

function run(drop: Drop, dt: number, wind: number): void {
  const { fall, ease, dry, trail } = NATURE[drop.kind];
  drop.r -= (drop.r * dry + THIN) * (drop.trail ? 2.4 : drop.kind === 'snow' ? 1 + wind * 0.5 : 1) * dt;
  if (drop.trail) return;
  if (drop.hold > 0) {
    drop.hold -= dt;
    drop.vx *= 1 - damp(LANDING, dt);
    drop.vy *= 1 - damp(LANDING, dt);
  } else {
    const heavy = Math.min(1.5, drop.r / 0.045);
    const k = damp(ease, dt);
    drop.vx += ((drop.x - wide / 2) * WIND.x * wind * heavy - drop.vx) * k;
    drop.vy += ((drop.y - 0.6) * WIND.y * wind - fall * heavy - drop.vy) * k;
    if (drop.kind === 'water' && Math.random() < dt * 1.5) drop.hold = random(0, 0.16); // it stops, gathers and runs on
    if (drop.kind === 'snow' && drop.r < 0.024 && Math.random() < dt * 1.6) Object.assign(drop, { kind: 'water', r: drop.r * 0.8 }); // it has melted
  }
  drop.x += drop.vx * dt;
  drop.y += drop.vy * dt;
  drop.way -= Math.hypot(drop.vx, drop.vy) * dt;
  if (!trail || drop.way > 0 || drop.hold > 0) return;
  drop.way = drop.r * 0.55;
  if (wet.drops.length < MOST) wet.drops.push({ ...drop, r: drop.r * trail * random(0.8, 1.05), vx: 0, vy: 0, trail: true });
  drop.r *= 0.988; // the trail is made of it
}

/** `wind` is 1 at top speed, `aspect` the width of the screen for its height. */
export function updateWet(dt: number, wind: number, aspect: number): void {
  wide = aspect;
  wet.wash = Math.max(0, wet.wash - dt / WASH_TIME);
  wet.frost = Math.max(0, wet.frost - dt / FROST_TIME);
  drip(dt);
  shower(dt);
  for (const drop of [...wet.drops]) run(drop, dt, wind);
  wet.drops = wet.drops.filter(({ x, y, r }) => r > SMALL && y > -0.1 && y < 1.2 && x > -0.2 && x < wide + 0.2);
}

export function dryGlass(): void {
  Object.assign(wet, { drops: [], wash: 0, rain: 0, frost: 0 });
}
