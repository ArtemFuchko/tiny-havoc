import * as THREE from 'three';
import { put, type PropName, type Props } from '../maps/kit';

// The wheels of the cars in the streets are models of their own: they roll as far as the car drives, the front ones steer.
interface Axle { wheel: PropName; ahead: number; aside: number; radius: number; steers: boolean } // metres from the middle of the car; `aside` to the inner side of the wheel
const truck = (wheel: PropName): readonly Axle[] => [{ wheel, ahead: 1.75, aside: 0.78, radius: 0.56, steers: true }, { wheel, ahead: -1.35, aside: 0.78, radius: 0.56, steers: false }];
const AXLES: Partial<Record<PropName, readonly Axle[]>> = {
  towtruck: truck('tow_wheel'),
  van: truck('van_wheel'),
  snowplough: [{ wheel: 'plough_front', ahead: 0.75, aside: 0.85, radius: 0.56, steers: true }, { wheel: 'plough_back', ahead: -1.05, aside: 0.95, radius: 0.82, steers: false }],
};
const [turn, matrix] = [new THREE.Matrix4(), new THREE.Matrix4()];

/** Puts the wheels under a car of the town. What it returns turns them: metres that the car has driven, how far its front wheels are turned. */
export function mountWheels(props: Props, car: PropName): (metres: number, steer: number) => void {
  const axles = (AXLES[car] ?? []).map((axle) => ({ ...axle, meshes: put(props, axle.wheel, [new THREE.Matrix4(), new THREE.Matrix4()]).map((mesh) => {
    const own = new THREE.Matrix4();
    mesh.getMatrixAt(0, own);
    mesh.frustumCulled = false; // it is where its car is
    return { mesh, own };
  }) }));
  return (metres, steer) => {
    for (const { meshes, ahead, aside, radius, steers } of axles) {
      [-1, 1].forEach((side, i) => { // the model lies with its rim up
        matrix.makeRotationY(steers ? steer : 0).setPosition(ahead, radius, side * aside);
        matrix.multiply(turn.makeRotationX((side * Math.PI) / 2)).multiply(turn.makeRotationY(-side * (metres / radius)));
        for (const { mesh, own } of meshes) mesh.setMatrixAt(i, turn.multiplyMatrices(matrix, own));
      });
      for (const { mesh } of meshes) mesh.instanceMatrix.needsUpdate = true;
    }
  };
}
