import { sound } from '../audio/sounds';
import { shakeCamera } from '../core/camera';
import { clamp } from '../core/math';
import { standings, state } from '../core/state';
import { avalanche } from '../maps/slide';
import { LAPS, plan, pointAt } from '../maps/track';

// When the avalanche of the cup comes down, or the giant snake wakes up: at the end of the first lap, right in front of the leader, so everybody sees it.
const WARNS = 310; // metres before the heap
const FEELS = 420; // metres at which the camera shakes

export function resetAvalanche(): void {
  avalanche.since = -1;
}

export function updateAvalanche(dt: number): void {
  const { slide, wakes } = plan;
  const place = slide ? slide.at - WARNS : wakes;
  if (place === undefined || LAPS < 2) return;
  if (avalanche.since >= 0) {
    avalanche.since += dt;
    return;
  }
  const first = Math.max(...standings().map(({ progress }) => progress));
  if (first < place) return;
  avalanche.since = 0;
  const at = pointAt(place + (slide ? WARNS : 60));
  sound('rumble', at);
  const { player } = state;
  if (player) shakeCamera(1.6 * clamp(1 - Math.hypot(player.x - at.x, player.z - at.z) / FEELS / 2, 0.2, 1));
}
