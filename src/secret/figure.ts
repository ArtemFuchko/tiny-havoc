import * as THREE from 'three';
import { damp } from '../core/math';
import { loadProps, put, spot, type PropName, type Props } from '../maps/kit';
import { empty, within } from '../maps/world';

// The golden penguin as a figure that can stand, hop, wave, slide on its belly, ride on a roof and dive into the snow. +x is its front, its feet stand on the ground.
export type Pose = 'hidden' | 'stand' | 'hop' | 'wave' | 'flop' | 'slide' | 'ride' | 'sit' | 'march' | 'dive';
/** `lean` forward and `roll` to the right in radians, `left` and `right` lift the wings, 0 hangs down. */
interface Shape { x: number; y: number; lean: number; roll: number; yaw: number; left: number; right: number; back: number; squash: number }
const SHOULDER = { x: -0.02, y: 1.5, z: 0.74 };
const BELLY = 0.96; // how far its middle is from the snow when it slides
const LIES = Math.PI / 2;
export const TALL = 2.6;

const wave = (t: number, speed: number, size: number): number => Math.sin(t * speed) * size;
const shape = (more: Partial<Shape>): Shape => ({ x: 0, y: 0, lean: 0, roll: 0, yaw: 0, left: 0.25, right: 0.25, back: 0, squash: 0, ...more });

/** `t` seconds in this pose; `push` and `turn` are -1..1, how the car under it speeds up and steers. */
function shapeOf(pose: Pose, t: number, push: number, turn: number): Shape {
  const hop = Math.abs(Math.sin(t * 7));
  switch (pose) {
    case 'hidden': return shape({ y: -TALL * 1.15 });
    case 'hop': return shape({ y: hop * 0.85, left: 0.5 + hop * 1.3, right: 0.5 + hop * 1.3, squash: (0.35 - hop) * 0.35, roll: wave(t, 7, 0.08) });
    case 'wave': return shape({ y: hop * 0.12, right: 2.45 + wave(t, 15, 0.42), left: 0.45, roll: -0.12 + wave(t, 7.5, 0.05), squash: -0.03 });
    case 'flop': case 'slide': return shape({ x: -1.25, y: BELLY + Math.abs(wave(t, 11, 0.07)), lean: LIES - 0.3, roll: turn * 0.35 + wave(t, 6, 0.1), left: 0.5 + wave(t, 13, 0.3), right: 0.5 - wave(t, 13, 0.3), back: -0.5 });
    case 'ride': return shape({ y: Math.abs(wave(t, 9, 0.05)), lean: 0.1 - push * 0.35, roll: turn * 0.4, left: 0.75 + turn * 0.6 + wave(t, 5, 0.12), right: 0.75 - turn * 0.6 + wave(t, 5.4, 0.12), squash: wave(t, 9, 0.03) });
    case 'sit': return shape({ roll: wave(t, 1.7, 0.05), left: 0.3 + Math.max(0, wave(t, 0.9, 1)) ** 6 * 1.4, right: 0.3 + Math.max(0, wave(t, 0.9, 1)) ** 6 * 1.4, squash: wave(t, 2.6, 0.02) });
    case 'march': return shape({ y: Math.abs(wave(t, 8, 0.12)), roll: wave(t, 8, 0.2), left: 0.5 + wave(t, 8, 0.3), right: 0.5 - wave(t, 8, 0.3) });
    case 'dive': return shape({ x: Math.min(1, t * 2.4) * 0.9, y: 2.1 * Math.sin(Math.min(1, t * 1.7) * Math.PI) - Math.max(0, t - 0.36) * 12, lean: Math.min(1, t * 2.2) * 2.5, left: 2.6, right: 2.6 });
    default: return shape({ squash: wave(t, 3, 0.02), left: 0.25 + wave(t, 3, 0.04), right: 0.25 + wave(t, 3, 0.04) });
  }
}

export interface Figure { root: THREE.Group; pose: Pose; since: number; act: (pose: Pose) => void; update: (dt: number, push?: number, turn?: number) => void; dispose: () => void }

let props: Props | null = null;
/** Asks for its files; `true` when they are here. */
export async function fetchFigure(): Promise<boolean> {
  try {
    props ??= await loadProps(['penguin']);
  } catch {
    return false; // no connection: the race goes on without it
  }
  return true;
}
/** Gold is seen from far away, also in the shade and at night. */
function shine(paint: THREE.MeshStandardMaterial): void {
  if (paint.emissiveMap) return;
  paint.emissiveMap = paint.map;
  paint.emissive.set('#ffd870').multiplyScalar(0.16);
  paint.envMapIntensity = 1.1;
  paint.needsUpdate = true;
}
export const figureReady = (): boolean => props !== null;
/** One part of it, or its footprints, as many copies as asked for. */
export function part(name: Extract<PropName, `penguin${string}`>, copies = 1): THREE.Group {
  const group = new THREE.Group();
  within(group, () => {
    const meshes = props ? put(props, name, Array.from({ length: copies }, () => spot(0, 0, 0, 1))) : [];
    for (const { material, userData } of meshes) if (!userData.glows) shine(material as THREE.MeshStandardMaterial);
  });
  return group;
}

/** `size` 1 is 2.6 m high. Its files have to be here. */
export function createFigure(size: number): Figure {
  const [root, body] = [new THREE.Group(), new THREE.Group()];
  root.add(body);
  body.add(part('penguin'));
  const wings = [-1, 1].map((side) => {
    const [joint, mirror] = [new THREE.Group(), new THREE.Group()];
    joint.position.set(SHOULDER.x, SHOULDER.y, SHOULDER.z * side);
    mirror.scale.z = side;
    mirror.add(part('penguin_wing'));
    joint.add(mirror);
    body.add(joint);
    return joint;
  }) as [THREE.Group, THREE.Group];
  body.rotation.order = 'YXZ';
  root.scale.setScalar(size);
  const now = shape({});
  let fresh = true;
  const figure: Figure = {
    root, pose: 'stand', since: 0,
    act: (pose) => {
      if (figure.pose !== pose) [figure.pose, figure.since] = [pose, 0];
    },
    update: (dt, push = 0, turn = 0) => {
      figure.since += dt;
      const wanted = shapeOf(figure.pose, figure.since, push, turn);
      const share = fresh || figure.pose === 'dive' ? 1 : damp(figure.pose === 'flop' ? 9 : 16, dt);
      fresh = false;
      for (const key of Object.keys(now) as (keyof Shape)[]) now[key] += (wanted[key] - now[key]) * share;
      body.position.set(now.x, now.y, 0);
      body.rotation.set(now.roll, now.yaw, -now.lean);
      body.scale.set(1 + now.squash * 0.5, 1 - now.squash, 1 + now.squash * 0.5);
      // The left wing is at -z. Raised wings swing outwards, `back` folds them along the body.
      wings[0].rotation.set(now.left, 0, now.back);
      wings[1].rotation.set(-now.right, 0, now.back);
    },
    dispose: () => {
      root.removeFromParent();
      empty(root);
    },
  };
  figure.update(0);
  return figure;
}
