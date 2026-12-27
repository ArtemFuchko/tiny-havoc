import * as THREE from 'three';
import { camera } from '../../core/renderer';
import { put, spot, type Props } from '../kit';
import { LEAP } from '../forks';
import { landAt } from '../open/land';
import { lakeAt } from '../open/lakes';
import { underSpiral } from '../open/roads';
import { seeded } from '../textures';
import { TRACK_LENGTH, plan, pointAt, routeInfo } from '../track';
import { add, onTick, within } from '../world';

// Oil country: pumps that nod like birds, and the torn ends of a bridge without a middle.
const SIZE = 3.4;
const AXLE = 3.05; // height of the bearing in the model
const EVERY = 150; // metres of road
const SEEN = 330;

export function buildPumps(props: Props): void {
  const random = seeded(2027);
  const birds: { beam: THREE.Group; home: THREE.Group; at: number; fast: number }[] = [];
  for (let metres = 90; metres < TRACK_LENGTH; metres += EVERY) {
    const side = random() < 0.5 ? -1 : 1;
    const { x, z, tx, tz } = pointAt(metres + random() * 60);
    const aside = side * (40 + random() * 26);
    const [px, pz] = [x - tz * aside, z + tx * aside];
    const { y, far } = landAt(px, pz);
    if (far < 34 || lakeAt(px, pz).deep || underSpiral(px, pz, 16, 9)) continue;
    const home = add(new THREE.Group());
    home.position.set(px, y - 0.3, pz);
    home.rotation.y = Math.atan2(-tz, tx) + (side > 0 ? 1 : -1) * (0.4 + random() * 0.9);
    const beam = new THREE.Group();
    beam.position.set(0, AXLE * SIZE, 0);
    home.add(beam);
    within(home, () => put(props, 'pump_base', [spot(0, 0, 0, SIZE)]));
    within(beam, () => put(props, 'pump_beam', [spot(0, 0, 0, SIZE)]));
    birds.push({ beam, home, at: random() * 6, fast: 1.1 + random() * 0.6 });
  }
  onTick((_, time) => {
    for (const { beam, home, at, fast } of birds) {
      home.visible = home.position.distanceTo(camera.position) < SEEN;
      beam.rotation.z = Math.sin(time * fast + at) * 0.3;
    }
  });
}

const DECK = 3.5; // the ends of the bridge are so much smaller in their file
export function buildLeaps(props: Props): void {
  plan.shortcuts.forEach(({ gap }, i) => {
    if (!gap) return;
    const { own, scale } = routeInfo(i + 1);
    const middle = (own.from + own.to) / 2;
    put(props, 'leap_end', [-1, 1].map((end) => {
      const { x, y, z, tx, tz } = pointAt(middle + end * (gap / 2 + 0.4) * scale, i + 1);
      const lean = end < 0 ? (Math.atan((2 * LEAP.lift) / LEAP.ramp) * 180) / Math.PI : 0;
      return spot(x, y + 0.1, z, DECK, (Math.atan2(-tz, tx) * 180) / Math.PI + (end > 0 ? 180 : 0), lean);
    }));
  });
}
