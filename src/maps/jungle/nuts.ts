import * as THREE from 'three';
import { dust, sparkle } from '../../core/fx';
import { pace } from '../../core/pace';
import { camera } from '../../core/renderer';
import { state } from '../../core/state';
import { cracks, nutKey } from '../../modes/nuts';
import { put, spot, type Props } from '../kit';
import { movers } from '../movers';
import { addRoof } from '../roofs';
import { plan, pointAt } from '../track';
import { onTick } from '../world';
import { NUT, nutAt, nutsIn } from './tricks';

// Coconuts that roll along the road with their eyes wide open, the halves of those that have burst, and a gate made of the largest one there is.
const SEEN = 560;
const GATE = 6.1; // the gate is so much smaller in its file
const FLIES = { time: 1.1, up: 9, fall: 22, aside: 5, along: 0.55 };

export function buildNuts(props: Props): void {
  const all = (plan.coconuts ?? []).flatMap((part, p) => Array.from({ length: nutsIn(part) }, (_, i) => ({ part, i, key: nutKey(p, i), burst: false })));
  if (!all.length) return;
  const [nuts, halves] = [movers(props, 'nut', all.length), movers(props, 'nut_half', all.length * 2)];
  const [matrix, at, turn, roll, size] = [new THREE.Matrix4(), new THREE.Vector3(), new THREE.Quaternion(), new THREE.Quaternion(), new THREE.Vector3()];
  const [up, across] = [new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];
  const angle = new THREE.Euler();
  const placeOf = (metres: number, offset: number): THREE.Vector3 => {
    const p = pointAt(metres);
    return at.set(p.x - p.tz * offset, p.y, p.z + p.tx * offset);
  };
  onTick((_, time) => {
    const now = state.running ? state.elapsed : time;
    let near = false;
    all.forEach((it, n) => {
      const { metres, offset } = nutAt(it.part, it.i, now, pace.now);
      const crack = cracks.get(it.key);
      const far = placeOf(metres, offset).distanceTo(camera.position);
      near ||= far < SEEN;
      if (crack || far > SEEN) nuts.hide(n);
      else {
        const next = nutAt(it.part, it.i, now + 0.05, pace.now);
        const [ahead, aside] = [(next.metres - metres) / 0.05, (next.offset - offset) / 0.05];
        const { tx, tz } = pointAt(metres);
        turn.setFromAxisAngle(up, Math.atan2(-tz, tx) - Math.atan2(aside, Math.max(1, ahead)));
        roll.setFromAxisAngle(across, -metres / NUT.size - it.i);
        nuts.set(n, matrix.compose(at.setY(at.y + NUT.size * 0.97 + Math.abs(Math.sin(metres * 0.09 + it.i)) * 0.35), turn.multiply(roll), size.setScalar(NUT.size)));
        if (Math.random() < 0.05 && far < 160) dust(at.x, at.y - NUT.size, at.z);
      }
      const t = crack?.since ?? 99;
      if (crack && !it.burst) {
        placeOf(crack.metres, crack.offset);
        sparkle({ x: at.x, y: at.y + 2, z: at.z }, '#fffaf0');
        for (let k = 0; k < 10; k++) dust(at.x + Math.sin(k) * 3, at.y + 1 + (k % 3), at.z + Math.cos(k) * 3);
      }
      it.burst = !!crack;
      for (const s of [-1, 1]) {
        const h = n * 2 + (s > 0 ? 1 : 0);
        if (!crack || t > (crack.shot ? 3.4 : FLIES.time * 1.6)) {
          halves.hide(h);
          continue;
        }
        // Halves of a coconut that was shot rock on the road, those of one that a car has run into fly away.
        const k = Math.min(1, t / 0.35);
        const aside = crack.shot ? 3 * k : FLIES.aside * t * 1.6 + 2;
        const high = crack.shot ? Math.sin(k * Math.PI) * 3 + NUT.size * 0.9 : NUT.size + FLIES.up * t - (FLIES.fall * t * t) / 2;
        placeOf(crack.metres + (crack.shot ? 0 : t * 34), crack.offset + s * aside);
        const { tx, tz } = pointAt(crack.metres);
        turn.setFromEuler(angle.set(crack.shot ? s * (1 - k) * 2 + Math.sin(t * 6) * 0.14 : s * t * 7, Math.atan2(-tz, tx), crack.shot ? Math.cos(t * 5) * 0.12 : t * 5));
        const shrinks = crack.shot ? Math.min(1, (3.4 - t) * 3) : 1;
        halves.set(h, matrix.compose(at.setY(at.y + high * (crack.shot ? shrinks : 1)), turn, size.setScalar(NUT.size * 0.95 * shrinks)));
      }
    });
    nuts.show(near);
    halves.show(near);
  });
}

/** Before every place where coconuts roll the road goes through one. */
export const gates = (): number[] => (plan.coconuts ?? []).map(({ from }) => from - 26);
export function buildGates(props: Props): void {
  for (const metres of gates()) {
    const { x, y, z, tx, tz } = pointAt(metres);
    put(props, 'nutgate', [spot(x, y - 0.4, z, GATE, (Math.atan2(-tz, tx) * 180) / Math.PI)]);
    addRoof({ route: 0, from: metres - 19, to: metres + 19, half: 24, spring: 0.5, top: 25 });
  }
}
