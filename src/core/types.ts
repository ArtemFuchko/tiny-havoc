export type Weapon = 'BLASTER' | 'ROCKET' | 'MINE' | 'OIL';
export type PickupKind = Exclude<Weapon, 'BLASTER'>;

export interface Point { x: number; y: number }

export interface Car extends Point {
  color: string;
  a: number; // heading in radians, 0 points to +x
  r: number;
  s: number; // draw scale
  hp: number;
  cd: number; // fire cooldown, seconds
  v: number; // speed along heading
  dead?: boolean;
}

export interface Bullet extends Point { vx: number; vy: number; life: number; enemy: boolean }
export interface Pickup extends Point { kind: PickupKind; life: number }
export interface Particle extends Point { vx: number; vy: number; life: number; color: string }
