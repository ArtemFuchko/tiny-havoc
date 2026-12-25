import * as THREE from 'three';
import { put, spot, type PropName, type Props } from '../maps/kit';
import { contactTexture } from '../maps/textures';
import { add } from '../maps/world';
import { fillTank } from './aquarium';
import type { RepairId } from './repairs';
import { BACK, LEFT, floors, lampLight, neonLight, oldName, walls } from './room';

// What stands where, before and after every repair. Things from art/props look along +x with their back at 0: `left` puts them at the left wall, `back` at the wall beside the car.
type SetName = 'homeold' | 'homenew' | 'homesoft' | 'aquarium';
type Work = (props: Props) => void;
interface Corner { before?: Work; beforeSet?: SetName; after: Work; afterSet?: SetName; float?: number }

const left = (name: PropName, z: number, y = 0): Work => (props) => void put(props, name, [spot(LEFT + 0.05, y, z, 1)]);
const back = (name: PropName, x: number, y = 0): Work => (props) => void put(props, name, [spot(x, y, BACK + 0.05, 1, -90)]);
const all = (...works: Work[]): Work => (props) => works.forEach((work) => work(props));

const LAMPS = [[-4, 3.4], [6, -5], [-4, -2.6]] as const;

/** Dark wet patch on the floor. */
function puddle(x: number, z: number, w: number, d: number, color: string): void {
  const mesh = add(new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: contactTexture(), color, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })));
  mesh.position.set(x, 0.02, z);
}

/** Rain that falls through the roof into the bucket. */
function drip(x: number, z: number): void {
  const drop = add(new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8).scale(1, 1.7, 1), new THREE.MeshBasicMaterial({ color: '#bfe4ff', transparent: true, opacity: 0.85 })));
  const [top, rim] = [8, 0.5];
  drop.userData.tick = (time: number): void => {
    const t = time % 1.7;
    const y = top - 11 * t * t;
    drop.visible = y > rim;
    drop.position.set(x, y, z);
  };
}

export const CORNERS: Record<RepairId, Corner> = {
  junk: { before: (props) => void put(props, 'junk', [spot(-6.7, 0, -7.6, 1, -20)]), beforeSet: 'homeold', after: (props) => void put(props, 'homebin', [spot(-7.6, 0, -8.5, 1, -35)]), afterSet: 'homenew' },
  roof: {
    before: (props) => {
      put(props, 'oldbeam', [spot(4.4, 0, -6.6, 1, 8)]);
      puddle(5.4, -5.4, 5.4, 3.6, '#9ab8d8');
      drip(6.5, -7.3);
    },
    beforeSet: 'homeold',
    after: (props) => void put(props, 'garland', [spot(-4.6, 7.7, -5.7, 1, -45)]),
    afterSet: 'homesoft',
  },
  floor: { before: floors.before, after: floors.after },
  walls: { before: walls.before, after: walls.after },
  lamps: {
    before: (props) => void put(props, 'oldlamp', LAMPS.map(([x, z], i) => spot(x, 7.7, z, 1.15, i * 70))),
    beforeSet: 'homeold',
    after: (props) => {
      put(props, 'homelamp', LAMPS.map(([x, z]) => spot(x, 7.7, z, 1.15)));
      LAMPS.forEach(([x, z]) => lampLight(x, 5.2, z));
    },
    afterSet: 'homesoft',
  },
  bench: { before: left('oldbench', 3.2), beforeSet: 'homeold', after: left('bench', 3.2), afterSet: 'homenew' },
  gate: { before: back('oldgate', 9), beforeSet: 'homeold', after: back('gate', 9), afterSet: 'homenew' },
  sofa: {
    before: back('oldsofa', -2.4),
    beforeSet: 'homeold',
    after: all(back('sofa', -2.6), (props) => {
      put(props, 'rug', [spot(-2.6, 0.012, -6.7, 1, 20)]);
      put(props, 'table', [spot(-2.3, 0.06, -6.2, 0.8, 30)]);
    }),
    afterSet: 'homesoft',
  },
  stage: { before: () => puddle(0.5, 0.6, 7, 4.6, '#15121c'), after: (props) => void put(props, 'turntable', [spot(0, 0, 0, 1)]), afterSet: 'homenew' },
  shelf: { before: back('oldshelf', 3.5, 2.6), beforeSet: 'homeold', after: back('shelf', 3.5, 2.5), afterSet: 'homesoft' },
  sign: { before: () => oldName(-3.3, 4.6), after: all(back('sign', -3.3, 4.6), back('sign_on', -3.3, 4.6), () => neonLight(-3.3, 4.6)), afterSet: 'homenew' },
  tank: { before: left('oldtank', -3.4), beforeSet: 'homeold', after: all(left('tank', -3.4), (props) => fillTank(props, LEFT + 0.05, -3.4)), afterSet: 'aquarium' },
};
