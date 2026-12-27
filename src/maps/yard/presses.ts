import * as THREE from 'three';
import { sound } from '../../audio/sounds';
import { dust } from '../../core/fx';
import { state } from '../../core/state';
import { ground } from '../ground';
import { put, spot, type Props } from '../kit';
import { PRESS, plateAt, warnAt } from '../press';
import { plan, pointAt } from '../track';
import { add, onTick, within } from '../world';

// What one sees of the scrap press: a frame over the road, two plates that tremble, fall and are pulled up again, and the place under each of them.
const SIZE = 5; // the models are five times smaller
const MARGIN = 0.9; // metres of warning stripes around the place

/** Steel in the road with stripes around it; it glows before the blow. */
function buildPlace(home: THREE.Group, side: number): THREE.MeshBasicMaterial {
  const [long, wide] = [PRESS.long * 2, PRESS.half * 2];
  const flat = (l: number, w: number, up: number, paint: THREE.Material, tile: number): void => {
    const shape = new THREE.PlaneGeometry(l, w).rotateX(-Math.PI / 2);
    const uv = shape.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * l) / tile, (uv.getY(i) * w) / tile);
    const mesh = new THREE.Mesh(shape, paint);
    mesh.position.set(0, up, side * PRESS.aside);
    mesh.receiveShadow = true;
    home.add(mesh);
  };
  flat(long + MARGIN * 2, wide + MARGIN * 2, 0.05, ground('y_hazard', { roughness: 0.6, relief: 0.6 }), 5);
  flat(long, wide, 0.075, ground('y_plate', { roughness: 0.45, metalness: 0.3, shine: 0.5 }), 6);
  const glow = new THREE.MeshBasicMaterial({ color: '#ff3a1c', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  flat(long, wide, 0.1, glow, 1);
  return glow;
}

export function buildPresses(props: Props): void {
  for (const { at } of plan.presses ?? []) {
    const { x, y, z, tx, tz } = pointAt(at);
    const home = add(new THREE.Group());
    home.position.set(x, y, z);
    home.rotation.y = Math.atan2(-tz, tx);
    within(home, () => put(props, 'press_frame', [spot(0, -0.2, 0, SIZE)]));
    const plates = [-1, 1].map((side) => {
      const plate = new THREE.Group();
      plate.position.set(0, PRESS.high, side * PRESS.aside);
      home.add(plate);
      within(plate, () => put(props, 'press_plate', [spot(0, 0, 0, SIZE)]));
      const middle = { x: x - tz * side * PRESS.aside, z: z + tx * side * PRESS.aside };
      return { side, plate, glow: buildPlace(home, side), middle, high: 1 };
    });
    onTick((_, time) => {
      for (const it of plates) {
        const [high, warn] = [plateAt(it.side, state.elapsed), warnAt(it.side, state.elapsed)];
        it.plate.position.y = 0.1 + high * PRESS.high + (warn > 0 ? Math.sin(time * 71) * 0.16 * warn : 0);
        it.glow.opacity = warn * (0.45 + 0.3 * Math.sin(time * 30));
        if (high === 0 && it.high > 0 && state.running) {
          sound('press', it.middle);
          for (let i = 0; i < 14; i++) {
            const a = (i / 14) * Math.PI * 2;
            const [ahead, aside] = [Math.cos(a) * PRESS.long, Math.sin(a) * PRESS.half];
            dust(it.middle.x + tx * ahead - tz * aside, y + 0.3, it.middle.z + tz * ahead + tx * aside);
          }
        }
        it.high = high;
      }
    });
  }
}
