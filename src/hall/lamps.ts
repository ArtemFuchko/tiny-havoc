import * as THREE from 'three';
import { put, type Props } from '../maps/kit';
import { CARS } from './places';

// Five stars in the front of every plinth fill up from below on the way to the next statue. Each of them is a part of that way, a new medal lights it with a note.
export const LAMPS = 5;
const BESIDE = 0.62; // metres from star to star
const [OUT, UP] = [2.98, 0.31];
const LIGHTS = 1.7; // of a whole row in a second

export interface Lamps { mesh: THREE.InstancedMesh; set: (car: string, share: number, slowly: boolean) => void; update: (dt: number, onLit: (car: string, lamp: number) => void) => void }

function starry(paint: THREE.Material, low: number, high: number): THREE.Material {
  const material = paint.clone() as THREE.MeshStandardMaterial;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { box: { value: new THREE.Vector2(low, high) } });
    shader.vertexShader = `attribute float fill;\nuniform vec2 box;\nvarying float vHigh;\nvarying float vFill;\n${shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvHigh = (position.y - box.x) / (box.y - box.x);\nvFill = fill;')}`;
    shader.fragmentShader = `varying float vHigh;\nvarying float vFill;\n${shader.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nfloat lit = smoothstep(vHigh - 0.02, vHigh + 0.02, vFill * 1.06 - 0.03);\ndiffuseColor.rgb *= mix(vec3(0.17, 0.15, 0.26), vec3(1.0, 0.72, 0.10), lit);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.0, 0.50, 0.03) * lit * (0.55 + 0.35 * vHigh);')}`;
  };
  material.customProgramCacheKey = () => 'hall lamp';
  return material;
}

/** `stands`: where the plinths are, in the order of `CARS`. */
export function hangLamps(props: Props, stands: readonly THREE.Matrix4[]): Lamps {
  const places = stands.flatMap((stand) => Array.from({ length: LAMPS }, (_, i) => stand.clone().multiply(new THREE.Matrix4().makeTranslation(OUT, UP, ((LAMPS - 1) / 2 - i) * BESIDE))));
  const [mesh] = put(props, 'hall_star', places) as [THREE.InstancedMesh];
  const shape = mesh.geometry.clone();
  shape.computeBoundingBox();
  const { min, max } = shape.boundingBox as THREE.Box3;
  const fill = new THREE.InstancedBufferAttribute(new Float32Array(places.length), 1);
  shape.setAttribute('fill', fill);
  mesh.geometry = shape;
  mesh.material = starry(mesh.material as THREE.Material, min.y, max.y);
  mesh.castShadow = false;
  const [now, goal] = [new Float32Array(stands.length), new Float32Array(stands.length)]; // shares of the way, 0 to 1
  const show = (at: number): void => {
    for (let i = 0; i < LAMPS; i++) fill.setX(at * LAMPS + i, Math.min(1, Math.max(0, (now[at] as number) * LAMPS - i)));
    fill.needsUpdate = true;
  };
  return {
    mesh,
    set(car, share, slowly) {
      const at = CARS.indexOf(car);
      goal[at] = share;
      if (!slowly || share < (now[at] as number)) now[at] = share;
      show(at);
    },
    update(dt, onLit) {
      now.forEach((share, at) => {
        const end = goal[at] as number;
        if (share >= end) return;
        const next = Math.min(end, share + (dt * LIGHTS) / LAMPS);
        now[at] = next;
        show(at);
        const lamp = Math.floor(next * LAMPS + 1e-4);
        if (lamp > Math.floor(share * LAMPS + 1e-4) || next === end) onLit(CARS[at] as string, lamp);
      });
    },
  };
}
