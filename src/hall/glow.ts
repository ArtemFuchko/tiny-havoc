import * as THREE from 'three';
import type { Metal } from '../career/hall';
import { glowTexture } from '../maps/textures';
import { CARS, PLINTH, spotOf } from './places';

// Light without lamps: a beam from above on the chosen car and on golden statues, and a soft patch around every metal. Two draw calls for all of them.
const TALL = 8; // metres of a beam; it is strongest around the car, so it does not light up who stands behind it
const PATCH: Partial<Record<string, readonly [color: string, strong: number]>> = { gold: ['#ffb52a', 0.5], silver: ['#bcd8ff', 0.26], bronze: ['#ff7a3c', 0.28] } satisfies Partial<Record<Metal, readonly [string, number]>>;
const CHOSEN = new THREE.Color('#fff0c8').multiplyScalar(0.15);
const GOLD = new THREE.Color('#ffb52a').multiplyScalar(0.2);

function beams(): THREE.InstancedMesh {
  const shape = new THREE.CylinderGeometry(1.3, 3.1, TALL, 28, 1, true).translate(0, TALL / 2 + PLINTH, 0);
  const paint = new THREE.ShaderMaterial({
    vertexShader: `varying vec3 vTone; varying float vUp; varying float vFace;
      void main() {
        vec4 seen = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        vFace = abs(dot(normalize(normalMatrix * mat3(instanceMatrix) * normal), normalize(seen.xyz)));
        vUp = uv.y; vTone = instanceColor; gl_Position = projectionMatrix * seen;
      }`,
    fragmentShader: `varying vec3 vTone; varying float vUp; varying float vFace;
      void main() { gl_FragColor = vec4(vTone * pow(vFace, 1.8) * (1.0 - vUp) * smoothstep(0.0, 0.12, vUp), 1.0); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
  return new THREE.InstancedMesh(shape, paint, CARS.length);
}

export interface Glow { root: THREE.Group; update: (dt: number, chosen: string, castOf: (car: string) => string) => void }
export function createGlow(): Glow {
  const root = new THREE.Group();
  const patches = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: glowTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false }), CARS.length);
  const light = beams();
  const place = new THREE.Object3D();
  CARS.forEach((car, i) => {
    const { x, y, z, turn } = spotOf(car);
    place.position.set(x, y, z);
    place.scale.set(1, 1, 1);
    place.rotation.y = 0;
    place.updateMatrix();
    light.setMatrixAt(i, place.matrix);
    place.position.y = y + PLINTH + 0.06; // the light lies on the plinth
    place.rotation.y = (turn * Math.PI) / 180;
    place.scale.set(9, 1, 6.6);
    place.updateMatrix();
    patches.setMatrixAt(i, place.matrix);
    light.setColorAt(i, new THREE.Color(0));
    patches.setColorAt(i, new THREE.Color(0));
  });
  root.add(patches, light);
  for (const mesh of [patches, light]) mesh.frustumCulled = false;
  const now = CARS.map(() => new THREE.Color(0));
  const goal = new THREE.Color();
  return {
    root,
    update(dt, chosen, castOf) {
      CARS.forEach((car, i) => {
        const cast = castOf(car);
        goal.set(0);
        if (cast === 'gold') goal.add(GOLD);
        if (car === chosen) goal.add(CHOSEN);
        light.setColorAt(i, (now[i] as THREE.Color).lerp(goal, Math.min(1, dt * 5)));
        const [color, strong] = PATCH[cast] ?? ['#000000', 0];
        goal.set(color).multiplyScalar(strong);
        patches.setColorAt(i, car === chosen ? goal.add(CHOSEN) : goal);
      });
      for (const mesh of [patches, light]) if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    },
  };
}
