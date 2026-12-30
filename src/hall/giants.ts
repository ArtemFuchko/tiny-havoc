import * as THREE from 'three';
import type { WorldId } from '../career/worlds';
import { put, spot, type Props } from '../maps/kit';
import { snowHost } from '../maps/winter/bowling';
import { within } from '../maps/world';
import { HINGE, TIPPED } from '../maps/yard/load';

// Somebody large from a track of this world stands beside the statues. He breathes, and he is glad about every new one.
/** `glad`, 0 to 1: a new statue has just been uncovered, or somebody has tapped on him. */
export interface Giant { root: THREE.Group; act: (time: number, glad: number) => void }

function truck(props: Props): Giant {
  const [root, bed] = [new THREE.Group(), new THREE.Group()];
  bed.position.set(HINGE.x, HINGE.y, 0);
  within(root, () => put(props, 'dump_truck', [spot(0, 0, 0, 1)]));
  within(bed, () => [put(props, 'dump_bed', [spot(0, 0, 0, 1)]), put(props, 'dump_load', [spot(0, 0, 0, 1)])]);
  root.add(bed);
  return {
    root,
    act(time, glad) {
      bed.rotation.z = TIPPED * 0.55 * glad;
      const shiver = Math.sin(time * 27) * 0.004; // its engine runs
      root.scale.set(1.8, 1.8 * (1 + shiver), 1.8);
    },
  };
}

const HEAD = { size: 1.3, at: [1.7, 2.35, 0] } as const; // on top of her coils, see `art/props/halls`
function snake(props: Props): Giant {
  const [root, head, lids, eyes] = [new THREE.Group(), new THREE.Group(), new THREE.Group(), new THREE.Group()];
  within(root, () => put(props, 'hj_coils', [spot(0, 0, 0, 1)]));
  within(head, () => put(props, 'snake_head', [spot(0, 0, 0, 1)]));
  within(lids, () => put(props, 'snake_lids', [spot(0, 0, 0, 1)]));
  within(eyes, () => put(props, 'snake_eyes', [spot(0, 0, 0, 1)]));
  head.add(lids, eyes);
  head.scale.setScalar(HEAD.size);
  root.add(head);
  return {
    root,
    act(time, glad) {
      eyes.visible = glad > 0.05 && time % 2.3 > 0.13; // awake she blinks
      lids.visible = !eyes.visible;
      head.position.set(HEAD.at[0], HEAD.at[1] + Math.sin(time * 1.4) * 0.05 + glad * (0.45 + Math.sin(time * 5) * 0.12), HEAD.at[2]);
      head.rotation.set(Math.sin(time * 5) * 0.12 * glad, 0, 0.06 * glad);
      root.scale.set(1.2, 1.2 * (1 + Math.sin(time * 1.4) * 0.012), 1.2);
    },
  };
}

export const giantOf = (id: WorldId, props: Props): Giant => (id === 'winter' ? snowHost(props, 1.02) : id === 'yard' ? truck(props) : snake(props));
