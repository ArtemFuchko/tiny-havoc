import * as THREE from 'three';
import { sound } from '../../audio/sounds';
import { splash } from '../../core/screen';
import { state } from '../../core/state';
import type { Racer } from '../../core/types';
import { put, type Props } from '../kit';
import { addRoof } from '../roofs';
import { plan, pointAt } from '../track';
import { add, onTick } from '../world';

// The giant present of Gift Run stands over a pond: whoever takes the jump flies in through the paper and out on the other side.
const SIZE = 4; // the model is four times smaller
const LONG = 26; // metres between its two fronts
const WIDE = 10.4; // from its middle to the sides, inside
const COLORS = ['#ff3b46', '#ffc42a', '#ffffff', '#3fb8ff', '#ff7ad0', '#4ae06a'];
const PAPERS = 260;
const EACH = 46; // pieces that fly when somebody bursts through

interface Paper { at: THREE.Vector3; way: THREE.Vector3; spin: THREE.Euler; age: number }

/** Pieces of paper and confetti that flutter to the ground. */
function buildPapers(): (at: THREE.Vector3, along: THREE.Vector3, fast: number) => void {
  const mesh = add(new THREE.InstancedMesh(new THREE.PlaneGeometry(0.62, 0.44), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), PAPERS));
  mesh.frustumCulled = false;
  const papers = Array.from({ length: PAPERS }, (_, i): Paper => {
    mesh.setColorAt(i, new THREE.Color(COLORS[i % COLORS.length]));
    return { at: new THREE.Vector3(0, -999, 0), way: new THREE.Vector3(), spin: new THREE.Euler(), age: 9 };
  });
  const [matrix, turn, one] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)];
  let next = 0;
  onTick((dt) => {
    papers.forEach((p, i) => {
      if (p.age > 3.2) {
        if (p.age < 9) p.at.y = -999;
        p.age = 9;
      } else {
        p.age += dt;
        p.way.multiplyScalar(1 - 1.7 * dt);
        p.way.y -= 11 * dt;
        p.at.addScaledVector(p.way, dt);
        p.at.x += Math.sin(p.age * 7 + i) * 2 * dt;
        p.spin.set(p.age * (4 + (i % 5)), p.age * (3 + (i % 3)), i);
      }
      mesh.setMatrixAt(i, matrix.compose(p.at, turn.setFromEuler(p.spin), one));
    });
    mesh.instanceMatrix.needsUpdate = true;
  });
  return (at, along, fast) => {
    for (let k = 0; k < EACH; k++) {
      const p = papers[next++ % PAPERS] as Paper;
      p.age = 0;
      p.at.copy(at).add(new THREE.Vector3((Math.random() - 0.5) * 5, Math.random() * 4 - 1, (Math.random() - 0.5) * 5));
      p.way.copy(along).multiplyScalar(fast * (0.25 + Math.random() * 0.75)).add(new THREE.Vector3((Math.random() - 0.5) * 22, 3 + Math.random() * 13, (Math.random() - 0.5) * 22));
    }
  };
}

/** Rows of bulbs under the ceiling. */
function buildLights(place: (along: number, aside: number, up: number) => THREE.Vector3, bulbs: readonly string[]): void {
  const spots: THREE.Vector3[] = [];
  for (let i = 0; i < 11; i++) for (const side of [-1, 1]) for (const up of [13.5, 16.4]) spots.push(place(-11.5 + i * 2.3, side * (WIDE - 0.7), up - 0.8 * Math.abs(Math.sin(i * 1.05))));
  const lamps = add(new THREE.InstancedMesh(new THREE.SphereGeometry(0.4, 10, 8), new THREE.MeshBasicMaterial({ fog: false }), spots.length));
  spots.forEach((at, i) => {
    lamps.setMatrixAt(i, new THREE.Matrix4().setPosition(at));
    lamps.setColorAt(i, new THREE.Color(bulbs[i % bulbs.length]));
  });
  lamps.computeBoundingSphere();
}

export function buildPresent(props: Props, bulbs: readonly string[]): void {
  const jump = plan.jumps.find(({ gift }) => gift);
  if (!jump) return;
  const middle = jump.at + jump.gap / 2;
  const { x, y, z, tx, tz } = pointAt(middle);
  const turn = (Math.atan2(-tz, tx) * 180) / Math.PI;
  const place = (along: number, aside: number, up: number): THREE.Vector3 => new THREE.Vector3(x + tx * along - tz * aside, y + up, z + tz * along + tx * aside);
  put(props, 'bigbox', [{ x, y, z, size: SIZE, turn }]);
  buildLights(place, bulbs);
  const burst = buildPapers();
  addRoof({ route: 0, from: middle - LONG / 2, to: middle + LONG / 2, half: WIDE, spring: 8, top: 13.4 });
  const skins = [-1, 1].map((end) => {
    const at = place((end * LONG) / 2, 0, 0);
    return { metres: middle + (end * LONG) / 2, whole: put(props, 'bigskin', [{ x: at.x, y: at.y, z: at.z, size: SIZE, turn }]) };
  });
  const before = new Map<Racer, number>();
  onTick(() => {
    if (state.countdown > 0 || !state.running) for (const { whole } of skins) for (const mesh of whole) mesh.visible = true;
    for (const car of state.racers) {
      const was = before.get(car) ?? car.progress;
      before.set(car, car.progress);
      for (const { metres, whole } of skins) {
        if (was >= metres || car.progress < metres || car.progress - was > 30 || Math.abs(car.offset) > WIDE) continue;
        for (const mesh of whole) mesh.visible = false;
        burst(new THREE.Vector3(car.x, car.y + 2, car.z), new THREE.Vector3(tx, 0, tz), car.speed);
        sound('rip', car);
        if (car.isPlayer) splash('snow', 1, 0.4);
      }
    }
  });
}
