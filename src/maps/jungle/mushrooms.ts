import * as THREE from 'three';
import { dust } from '../../core/fx';
import { camera } from '../../core/renderer';
import { state } from '../../core/state';
import { thrown } from '../../modes/hops';
import type { Props } from '../kit';
import { movers } from '../movers';
import { layArrows } from '../open/lanes';
import { plan, pointAt } from '../track';
import { onTick } from '../world';
import { ASIDE, CAPS, TRUNK } from './tricks';

// Giant mushrooms on one half of the road: a cap gives in under a car, springs back and swings for a while.
const [RADIUS, TOP] = [1.45, 0.46]; // of the cap in its file
const THICK = 1.3; // higher than in its file
const STEM = { high: 1.6, wide: 5.2 };
const SEEN = 620; // metres
const GIVES = 0.62; // share of its height a cap loses at first
const CALM = 1.5; // seconds until it stands still

export function buildMushrooms(props: Props): void {
  const all = (plan.hops ?? []).flatMap(({ at, side }, row) => CAPS.map(({ far, high, wide }, i) => {
    const p = pointAt(at + far);
    const size = wide / RADIUS;
    const place = new THREE.Vector3(p.x - p.tz * side * ASIDE, p.y + p.bank * side * ASIDE, p.z + p.tx * side * ASIDE);
    return { row, i, place, size, rim: high - TOP * size * THICK, turn: at + i * 2.1, hit: -99 };
  }));
  if (!all.length) return;
  const [caps, stems] = [movers(props, 'shroom_cap', all.length), movers(props, 'shroom_stem', all.length)];
  const [matrix, at, turn, size] = [new THREE.Matrix4(), new THREE.Vector3(), new THREE.Quaternion(), new THREE.Vector3()];
  const angle = new THREE.Euler();
  onTick((_, time) => {
    all.forEach((it, n) => {
      const hit = thrown.caps[it.row]?.[it.i] ?? -99;
      const since = Math.max(0, state.elapsed - hit);
      if (hit !== it.hit && hit > 0) for (let k = 0; k < 12; k++) dust(it.place.x + Math.sin(k * 0.52) * it.size * 1.3, it.place.y + it.rim + 0.4, it.place.z + Math.cos(k * 0.52) * it.size * 1.3);
      it.hit = hit;
      const swing = since < CALM ? Math.cos(since * 17) * (1 - since / CALM) ** 2 : 0;
      const [flat, sway] = [1 - GIVES * swing, Math.sin(time * 1.3 + n) * 0.02];
      turn.setFromEuler(angle.set(sway + swing * 0.05, it.turn, sway * 0.7));
      caps.set(n, matrix.compose(at.copy(it.place).setY(it.place.y + it.rim - Math.max(0, swing) * 0.8), turn, size.set(it.size * (1 + swing * 0.16), it.size * THICK * Math.max(0.2, flat), it.size * (1 + swing * 0.16))));
      const tall = Math.max(0.2, (it.rim + 0.35) / STEM.high);
      stems.set(n, matrix.compose(it.place, turn.setFromEuler(angle.set(0, it.turn, 0)), size.set(STEM.wide * (1 + swing * 0.1), tall * (1 - Math.max(0, swing) * 0.1), STEM.wide * (1 + swing * 0.1))));
    });
    const near = all.some(({ place }) => place.distanceTo(camera.position) < SEEN);
    caps.show(near);
    stems.show(near);
  });
}

/** Arrows on the road say that there is something for whoever is on this side. */
export function buildSigns(color: string): void {
  const before = (at: number, side: number): { metres: number; offset: number }[] => [0, 1, 2, 3].map((k) => ({ metres: at - 66 + k * 13, offset: side * ASIDE }));
  layArrows([...(plan.hops ?? []).flatMap(({ at, side }) => before(at, side)), ...(plan.sneezes ?? []).flatMap(({ at, side }) => before(at - TRUNK.long + 6, side))], color);
}
