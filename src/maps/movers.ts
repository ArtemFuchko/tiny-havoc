import * as THREE from 'three';
import { put, type PropName, type Props } from './kit';

/** Copies of a prop that move on their own, all in one draw call: `set` puts one of them somewhere, `hide` takes it away, `show` sends all of them to the screen. */
export interface Movers { set: (i: number, place: THREE.Matrix4) => void; hide: (i: number) => void; show: (on?: boolean) => void }
const GONE = new THREE.Matrix4().makeScale(0, 0, 0);
export function movers(props: Props, name: PropName, count: number): Movers {
  const matrix = new THREE.Matrix4();
  const meshes = put(props, name, Array.from({ length: count }, () => new THREE.Matrix4())).map((mesh) => {
    const own = new THREE.Matrix4();
    mesh.getMatrixAt(0, own); // where the file has this part
    mesh.frustumCulled = false;
    return { mesh, own };
  });
  return {
    set: (i, place) => meshes.forEach(({ mesh, own }) => mesh.setMatrixAt(i, matrix.copy(place).multiply(own))),
    hide: (i) => meshes.forEach(({ mesh }) => mesh.setMatrixAt(i, GONE)),
    show: (on = true) => meshes.forEach(({ mesh }) => {
      mesh.visible = on;
      mesh.instanceMatrix.needsUpdate = true;
    }),
  };
}
