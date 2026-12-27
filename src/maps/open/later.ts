import { damp } from '../../core/math';
import { blendMood } from '../../core/renderer';
import type { Air } from '../airs';
import { avalanche } from '../slide';
import { buildHeaven } from './heaven';

/** Another hour comes slowly after the heap has come down. What it returns has to be called every frame and tells how far it is, 0 to 1. */
export function buildLater({ mood, later }: Air): (dt: number) => number {
  const sky = later && buildHeaven(later.heaven);
  let light = 0;
  return (dt) => {
    if (!later || !sky) return 0;
    light = avalanche.since < 0 ? 0 : light + (1 - light) * damp(0.35, dt);
    sky(light);
    blendMood(mood, later.mood, light);
    return light;
  };
}
