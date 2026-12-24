import * as THREE from 'three';
import { glowTexture } from '../maps/textures';
import type { Mark } from './library';

/** Two layered flame cones with a glow at every exhaust pipe. */
export interface Exhaust { group: THREE.Group; set: (power: number) => void; dispose: () => void }

const BACK = new THREE.Vector3(-1, 0, 0);
const outer = new THREE.ConeGeometry(0.21, 1.5, 10, 1, true).rotateZ(Math.PI / 2).translate(-0.75, 0, 0);
const inner = new THREE.ConeGeometry(0.11, 0.9, 8, 1, true).rotateZ(Math.PI / 2).translate(-0.45, 0, 0);
const spot = glowTexture();

export function createExhaust(pipes: readonly Mark[], color: string): Exhaust {
  const additive = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending } as const;
  const fire = new THREE.MeshBasicMaterial({ color, opacity: 0.85, ...additive });
  const core = new THREE.MeshBasicMaterial({ color: '#fff3c4', opacity: 0.95, ...additive });
  const halo = new THREE.SpriteMaterial({ map: spot, color, opacity: 0.75, ...additive });
  const group = new THREE.Group();
  const jets = pipes.map(({ at, dir, size }) => {
    const jet = new THREE.Group();
    const glow = new THREE.Sprite(halo);
    glow.position.x = -0.3;
    glow.scale.setScalar(1.7);
    jet.add(new THREE.Mesh(outer, fire), new THREE.Mesh(inner, core), glow);
    jet.position.set(...at);
    jet.quaternion.setFromUnitVectors(BACK, new THREE.Vector3(...dir).normalize());
    group.add(jet);
    return { jet, size };
  });
  return {
    group,
    /** 0 is off, about 0.4 is full gas, 1 is boost. */
    set(power) {
      group.visible = power > 0.05;
      for (const { jet, size } of jets) {
        const flicker = 0.85 + Math.random() * 0.35;
        const width = (0.55 + power * 0.75) * size;
        jet.scale.set(power * 1.9 * flicker * Math.sqrt(size), width, width);
      }
    },
    dispose: () => [fire, core, halo].forEach((m) => m.dispose()),
  };
}
