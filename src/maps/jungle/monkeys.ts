import * as THREE from 'three';
import { camera } from '../../core/renderer';
import { state } from '../../core/state';
import { grabs } from '../../modes/monkeys';
import { put, spot, type Props } from '../kit';
import { plan, pointAt } from '../track';
import { add, onTick, within } from '../world';
import { ASIDE, monkeyAt } from './tricks';

// The toll of the jungle: a tree holds a branch over the road, and a monkey swings on a liana below it. After a theft it throws the crate with its whole arm and laughs.
const TREE = 5.7;
const BRANCH = 15.2; // metres over the road
const SIZE = 2.7;
const HANGS = 10.1; // the hand it hangs by
const SHOULDER = [0.02, -1.33, 0.36] as const; // of the other arm, in the file of the monkey
const SEEN = 520;

export function buildMonkeys(props: Props): void {
  plan.tolls?.forEach((toll, i) => {
    const { x, y, z, tx, tz } = pointAt(toll.at);
    const heading = Math.atan2(-tz, tx);
    const home = add(new THREE.Group());
    home.position.set(x, y, z);
    home.rotation.y = heading;
    within(home, () => put(props, 'toll_tree', [spot(0, -0.3, 0, TREE, toll.side > 0 ? 180 : 0)]));
    const liana = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 1, 8).translate(0, -0.5, 0), new THREE.MeshStandardMaterial({ color: '#5aa83a', roughness: 0.8 }));
    liana.castShadow = true;
    const [monkey, arm] = [new THREE.Group(), new THREE.Group()];
    within(monkey, () => put(props, 'monkey', [spot(0, 0, 0, 1)]));
    within(arm, () => put(props, 'monkey_arm', [spot(0, 0, 0, 1)]));
    arm.position.set(...SHOULDER);
    monkey.add(arm);
    monkey.scale.setScalar(SIZE);
    home.add(liana, monkey);
    onTick((_, time) => {
      home.visible = home.position.distanceTo(camera.position) < SEEN;
      if (!home.visible) return;
      const since = grabs[i] ?? 99;
      const at = monkeyAt(toll, state.running ? state.elapsed : time);
      const side = at - toll.side * ASIDE;
      const lean = Math.atan2(side, BRANCH - HANGS);
      liana.position.set(0, BRANCH, toll.side * ASIDE);
      liana.rotation.x = lean;
      const long = Math.hypot(side, BRANCH - HANGS);
      liana.scale.set(1, long + 0.3, 1);
      monkey.position.set(0, HANGS + Math.abs(lean) * 0.6, at);
      // It looks at whoever comes, and shakes with laughter after a theft.
      const laughs = since < 1.6 ? Math.sin(since * 30) * 0.07 * (1 - since / 1.6) : 0;
      monkey.rotation.set(lean * 0.55, Math.PI, laughs, 'YXZ');
      const throws = since < 0.5 ? Math.sin((since / 0.5) * Math.PI) * 2.7 : 0;
      arm.rotation.set(Math.sin(time * 4.1 + i) * 0.18, 0, -0.25 + Math.sin(time * 3.3 + i) * 0.22 + throws);
    });
  });
}
