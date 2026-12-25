import type { Racer } from '../core/types';
import { activeHazards, gapTo } from './hazards';
import { flying } from './projectiles';

export interface Threat { x: number; z: number; distance: number }

/** The most urgent thing that is about to hit this car, or null. */
export function threatTo(car: Racer): Threat | null {
  let worst: Threat | null = null;
  const consider = (x: number, z: number, distance: number): void => {
    if (!worst || distance < worst.distance) worst = { x, z, distance };
  };
  for (const shot of flying()) {
    if (shot.owner === car || shot.kind === 'mine') continue;
    const distance = Math.hypot(shot.x - car.x, shot.z - car.z);
    if (shot.target === car) consider(shot.x, shot.z, distance);
    if (shot.target || distance > 60) continue;
    // Straight shots count only when they really fly at the car.
    const closing = ((car.x - shot.x) * (shot.vx - car.vx) + (car.z - shot.z) * (shot.vz - car.vz)) / (distance * Math.hypot(shot.vx - car.vx, shot.vz - car.vz) || 1);
    if (closing > 0.96) consider(shot.x, shot.z, distance);
  }
  for (const h of activeHazards()) {
    if (h.kind !== 'strike' || h.owner === car) continue;
    const ahead = gapTo(h, car) - car.speed * h.life;
    if (h.hunting > 0 ? h.target === car : Math.abs(ahead) < h.along + 4 && Math.abs(car.offset - h.offset) < h.across + 2) consider(h.x, h.z, h.life * 30);
  }
  return worst;
}
