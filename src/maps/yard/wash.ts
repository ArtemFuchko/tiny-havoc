import * as THREE from 'three';
import { sound } from '../../audio/sounds';
import { splash, wet } from '../../core/wet';
import { state } from '../../core/state';
import type { Racer } from '../../core/types';
import { put, type Props } from '../kit';
import { lap } from '../rings';
import { addRoof } from '../roofs';
import { plan, pointAt, routeInfo } from '../track';
import { onTick } from '../world';
import { buildBubbles } from './bubbles';

// The car wash: a long hall over a way, brushes that turn on both sides and under the roof, foam on the glass, and clean cars that leave a trail of bubbles.
const SIZE = 4; // the models are four times smaller
const PIECE = 12; // metres of the hall
const PIECES = 10;
const STANDS = 9.4; // metres from the middle of the way to the middle of a brush
const HANGS = 9.3; // metres over the way, the middle of a brush under the roof
const SHINY = 4; // seconds that a car leaves bubbles behind

/** Things that turn, all of a kind in one draw call. */
function buildBrushes(props: Props, name: 'wash_brush' | 'wash_roll', places: readonly THREE.Matrix4[], axis: THREE.Vector3): void {
  const meshes = put(props, name, places.map(() => new THREE.Matrix4())).map((mesh) => {
    const own = new THREE.Matrix4();
    mesh.getMatrixAt(0, own);
    mesh.frustumCulled = false;
    return { mesh, own };
  });
  const [turn, matrix] = [new THREE.Matrix4(), new THREE.Matrix4()];
  onTick((_, time) => places.forEach((place, i) => {
    turn.makeRotationAxis(axis, time * 7 * (i % 2 ? 1 : -1) + i);
    for (const { mesh, own } of meshes) {
      mesh.setMatrixAt(i, matrix.copy(place).multiply(turn).multiply(own));
      mesh.instanceMatrix.needsUpdate = true;
    }
  }));
}

export function buildWash(props: Props): void {
  plan.shortcuts.forEach(({ kind }, i) => {
    if (kind !== 'wash') return;
    const route = i + 1;
    const { own, scale } = routeInfo(route);
    const from = (own.from + own.to) / 2 - (PIECE * PIECES * scale) / 2;
    const to = from + PIECE * PIECES * scale;
    const place = (metres: number, aside = 0, up = 0): THREE.Matrix4 => {
      const { x, y, z, tx, tz } = pointAt(metres, route);
      return new THREE.Matrix4().makeRotationY(Math.atan2(-tz, tx)).setPosition(x - tz * aside, y + up, z + tx * aside).scale(new THREE.Vector3(SIZE, SIZE, SIZE));
    };
    const at = (piece: number): number => from + piece * PIECE * scale;
    put(props, 'wash_hall', Array.from({ length: PIECES }, (_, k) => place(at(k + 0.5))));
    put(props, 'wash_front', [place(from).multiply(new THREE.Matrix4().makeRotationY(Math.PI)), place(to)]);
    buildBrushes(props, 'wash_brush', Array.from({ length: PIECES - 1 }, (_, k) => k + 1).flatMap((k) => [-1, 1].map((side) => place(at(k), side * STANDS))), new THREE.Vector3(0, 1, 0));
    buildBrushes(props, 'wash_roll', Array.from({ length: PIECES }, (_, k) => place(at(k + 0.5), 0, HANGS)), new THREE.Vector3(0, 0, 1));
    addRoof({ route, from, to, half: 13, spring: 5.4, top: 7.8 });

    const foam = buildBubbles();
    const clean = new Map<Racer, number>();
    let next = 0;
    let bell = 0;
    onTick((dt) => {
      for (const car of state.racers) {
        const inside = car.route === route && lap(car.progress) > from && lap(car.progress) < to && state.running;
        const was = clean.get(car) ?? 0;
        if (inside) clean.set(car, SHINY);
        else if (was > 0) clean.set(car, was - dt);
        if (inside || was > 0) foam.blow(car, inside ? 26 : 11, dt);
        if (!car.isPlayer) continue;
        if (!inside) {
          if (was === SHINY) Object.assign(wet, { wash: 1, drops: wet.drops.filter(({ kind: dirt }) => dirt === 'water') }); // out in the open the water takes everything along
          continue;
        }
        if (was <= 0) sound('splash');
        [next, bell] = [next - dt, bell - dt];
        if (next <= 0) {
          next = 0.16;
          splash('snow', 1, 0.36);
        }
        if (bell <= 0) {
          bell = 0.7;
          sound('bubbles');
        }
      }
    });
    const { x, y, z } = pointAt((from + to) / 2, route);
    foam.fill(new THREE.Vector3(x, y, z), 46);
  });
}
