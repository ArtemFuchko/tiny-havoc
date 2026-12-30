import * as THREE from 'three';
import { stepOf, wayOn } from '../career/hall';
import type { World } from '../career/worlds';
import { put, type Props } from '../maps/kit';
import { empty, within } from '../maps/world';
import { hangLamps, type Lamps } from './lamps';
import { LOOKS } from './looks';
import { CARS, PLINTH, POLE, spotOf } from './places';
import { colorOf } from './statues';

// Eight plinths: blocks under those of the back rows, a band and a cloth in the colour of the car, a flag for whoever has a statue. Every kind of thing is one draw call.
export interface Stands { root: THREE.Group; lamps: Lamps; wave: (time: number, alone: string | null) => void }

const turned = (car: string): THREE.Matrix4 => {
  const { x, y, z, turn } = spotOf(car);
  return new THREE.Matrix4().makeRotationY((turn * Math.PI) / 180).setPosition(x, y, z);
};
/** Paint that is white in the model takes the colour of its car. */
function dye(meshes: readonly THREE.InstancedMesh[], cars: readonly string[]): void {
  for (const mesh of meshes) {
    cars.forEach((car, i) => mesh.setColorAt(i, new THREE.Color(colorOf(car)).lerp(new THREE.Color('#ffffff'), 0.06)));
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }
}

export function clothOf(props: Props, car: string): THREE.Group {
  const cloth = new THREE.Group();
  within(cloth, () => {
    dye(put(props, 'hall_cloth', [new THREE.Matrix4()]), [car]);
    put(props, 'hall_trim', [new THREE.Matrix4()]);
  });
  cloth.position.y = cloth.userData.home = PLINTH;
  return cloth;
}

/** Flags hang behind their cars, on the side that looks away from the middle. */
const flagAt = (car: string): THREE.Matrix4 => turned(car).multiply(new THREE.Matrix4().makeTranslation(POLE[0], POLE[1], (spotOf(car).turn > 0 ? 1 : -1) * POLE[2]).scale(new THREE.Vector3(1, 0.82, 1)));

export function buildStands(props: Props, world: World): Stands {
  const { plinth, riser } = LOOKS[world.id];
  const root = new THREE.Group();
  const flagged = CARS.filter((car) => stepOf(car, world) > 0);
  const flags = flagged.map(flagAt);
  return within(root, () => {
    const places = CARS.map(turned);
    put(props, plinth, places);
    put(props, riser, CARS.filter((car) => spotOf(car).y > 0).map((car) => turned(car).setPosition(spotOf(car).x, 0, spotOf(car).z).scale(new THREE.Vector3(1, spotOf(car).y, 1))));
    dye(put(props, 'hall_band', places), CARS);
    const lamps = hangLamps(props, places);
    for (const car of CARS) lamps.set(car, wayOn(car, world), false);
    if (!flags.length) return { root, lamps, wave: () => undefined };
    const pennants = put(props, 'hall_pennant', flags);
    dye(pennants, flagged);
    const parts = [...put(props, 'hall_pole', flags), ...pennants].map((mesh) => ({
      mesh,
      waves: pennants.includes(mesh),
      homes: flags.map((flag, i) => {
        const own = new THREE.Matrix4();
        mesh.getMatrixAt(i, own);
        return flag.clone().invert().multiply(own); // how the numbers of its file become metres
      }),
    }));
    const wind = new THREE.Matrix4();
    return {
      root,
      lamps,
      /** Close to one car the flags of the others step aside, they would hang in front of it. */
      wave(time: number, alone: string | null) {
        for (const { mesh, waves, homes } of parts) {
          flags.forEach((flag, i) => {
            const { turn } = spotOf(flagged[i] as string);
            wind.makeRotationY(waves ? (turn > 0 ? Math.PI : 0) - (turn * Math.PI) / 180 + Math.sin(time * 1.7 + i) * 0.22 + Math.sin(time * 4.3 + i * 2) * 0.07 : 0);
            if (alone && alone !== flagged[i]) wind.makeScale(0, 0, 0);
            mesh.setMatrixAt(i, flag.clone().multiply(wind).multiply(homes[i] as THREE.Matrix4));
          });
          mesh.instanceMatrix.needsUpdate = true;
        }
      },
    };
  });
}

export function dropStands({ root, lamps }: Stands): void {
  lamps.mesh.geometry.dispose();
  (lamps.mesh.material as THREE.Material).dispose();
  empty(root);
  root.removeFromParent();
}
