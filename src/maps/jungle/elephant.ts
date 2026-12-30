import * as THREE from 'three';
import { explode, firework, tyreSmoke } from '../../core/fx';
import { damp } from '../../core/math';
import { camera } from '../../core/renderer';
import { state } from '../../core/state';
import { thrown } from '../../modes/hops';
import { put, spot, type Props } from '../kit';
import { TRACK_LENGTH, plan, pointAt } from '../track';
import { add, onTick, within } from '../world';
import { ASIDE, TRUNK } from './tricks';

// The elephant that sleeps beside the road: it breathes, takes a deep breath when somebody comes near its trunk, and sneezes.
const SIZE = 8; // the models are so much smaller
const HEAD = { x: -9.62, y: 1.12, z: -3.36, turn: 62 }; // where its neck is, from the end of the trunk; the trunk begins at its face
const BODY = { x: -10.65, y: 0, z: -4.25, turn: 38 };
const HEARS = 230; // metres before the trunk from which on it breathes in
const SHAKES = 1.3; // seconds
const SEEN = 620;

export function buildElephants(props: Props): void {
  plan.sneezes?.forEach(({ at, side }, i) => {
    const p = pointAt(at);
    const home = add(new THREE.Group());
    home.position.set(p.x - p.tz * side * ASIDE, p.y, p.z + p.tx * side * ASIDE);
    home.rotation.y = Math.atan2(-p.tz, p.tx);
    home.scale.set(SIZE, SIZE, SIZE * -side); // it lies on the left in its file
    const [body, head] = [new THREE.Group(), new THREE.Group()];
    within(home, () => put(props, 'elephant_trunk', [spot(0, 0, 0, 1)]));
    within(body, () => put(props, 'elephant_body', [spot(0, 0, 0, 1)]));
    within(head, () => put(props, 'elephant_head', [spot(0, 0, 0, 1)]));
    body.position.set(BODY.x, BODY.y, BODY.z);
    body.rotation.y = (-BODY.turn * Math.PI) / 180;
    head.position.set(HEAD.x, HEAD.y, HEAD.z);
    home.add(body, head);
    let [full, last] = [0, -99];
    const mouth = new THREE.Vector3(home.position.x + p.tx * 3, home.position.y + TRUNK.high - 1.4, home.position.z + p.tz * 3);
    onTick((dt, time) => {
      home.visible = home.position.distanceTo(camera.position) < SEEN;
      if (!home.visible) return;
      const hit = thrown.sneezes[i] ?? -99;
      const since = Math.max(0, state.elapsed - hit);
      const comes = state.running && state.racers.some((car) => {
        const far = (((at - car.progress) % TRACK_LENGTH) + TRACK_LENGTH) % TRACK_LENGTH;
        return !car.route && far < HEARS && Math.abs(car.offset - side * ASIDE) < TRUNK.half + 3;
      });
      full += ((comes && since > 0.5 ? 1 : 0) - full) * damp(since < 0.5 ? 14 : 2.6, dt);
      if (hit !== last && hit > 0) {
        explode(mouth, '#d8f4ff', 1.6);
        firework(mouth, '#7ad03e', 0.9);
        for (let k = 0; k < 22; k++) tyreSmoke(mouth.x + p.tx * k * 1.1 + (Math.random() - 0.5) * 6, mouth.y + (Math.random() - 0.3) * 5, mouth.z + p.tz * k * 1.1 + (Math.random() - 0.5) * 6);
      }
      last = hit;
      const breath = Math.sin(time * 1.5) * 0.012;
      const shake = since < SHAKES ? Math.sin(since * 26) * (1 - since / SHAKES) ** 2 : 0;
      body.scale.set(1 + breath, 1 + breath * 2 + full * 0.10, 1 + breath * 2 + full * 0.10);
      head.scale.setScalar(1 + full * 0.14);
      // Its head goes back while it breathes in, and forward with the sneeze.
      head.rotation.set(shake * 0.10, (-HEAD.turn * Math.PI) / 180, full * 0.16 - Math.abs(shake) * 0.22 + breath * 2, 'YXZ');
      body.rotation.z = shake * 0.03;
    });
  });
}
