import * as THREE from 'three';
import { damp } from '../core/math';
import { loadProps, put, spot, type PropName, type Props } from '../maps/kit';
import { empty, within } from '../maps/world';
import { shape, shapeOf, type Pose, type Shape } from './poses';

// The golden penguin as a figure that can stand, hop, wave, slide on his belly, ride on a roof and dive into the snow: a body with a head, wings, feet and the end of his scarf that move. +x is his front.
type Piece = Extract<PropName, `penguin${string}`>;
/** Where the pieces sit on the body, the same places as `PLACES` in `art/props/penguin` (its y is -z here). */
const NECK = 1.46;
const TURNS = 1.72; // height the head turns around, inside of it
const SHOULDER = { x: -0.02, y: 1.33, z: 0.6 };
const HIP = { x: 0.06, y: 0.13, z: 0.37 };
const SCARF = { x: -0.42, y: 1.44, z: -0.46 };
const HANGS = 0.36; // how far a resting wing stands away from the body
const BLINK = { every: 3.3, takes: 0.13 }; // seconds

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
/** One piece of him, or of his footprints, as many copies as asked for; `light` has fewer triangles. */
export function part(name: Piece, copies = 1, light = false): THREE.Group {
  const group = new THREE.Group();
  within(group, () => {
    const meshes = props ? put(props, name, Array.from({ length: copies }, () => spot(0, 0, 0, 1)), light) : [];
    for (const { material, userData } of meshes) if (!userData.glows) shine(material as THREE.MeshStandardMaterial);
  });
  return group;
}

/** A joint on the body with a piece hanging on it; `side` -1 or 1 stands it on that side, mirrored. */
function joint(body: THREE.Object3D, piece: THREE.Object3D, at: { x: number; y: number; z: number }, side = 0): THREE.Group {
  const turning = new THREE.Group();
  turning.position.set(at.x, at.y, side ? at.z * side : at.z);
  if (side > 0) piece.scale.z = -1;
  turning.add(piece);
  body.add(turning);
  return turning;
}

/** `size` 1 is 2.6 m high. His files have to be here. `light`: one of many. */
export function createFigure(size: number, light = false): Figure {
  const [root, body] = [new THREE.Group(), new THREE.Group()];
  root.add(body);
  body.add(part('penguin', 1, light));
  const [skull, bold, happy] = [new THREE.Group(), part('penguin_eyes', 1, light), part('penguin_laugh', 1, light)];
  skull.add(part('penguin_head', 1, light), bold, happy);
  skull.position.y = NECK - TURNS;
  const head = joint(body, skull, { x: 0, y: TURNS, z: 0 });
  const pair = (name: Piece, at: typeof HIP): [THREE.Group, THREE.Group] => [joint(body, part(name, 1, light), at, -1), joint(body, part(name, 1, light), at, 1)];
  const wings = pair('penguin_wing', SHOULDER);
  const feet = pair('penguin_foot', HIP);
  const scarf = joint(body, part('penguin_scarf', 1, light), SCARF);
  body.rotation.order = head.rotation.order = 'YXZ';
  root.scale.setScalar(size);
  const now = shape({});
  let fresh = true;
  let blinks = Math.random() * BLINK.every;
  const figure: Figure = {
    root, pose: 'stand', since: 0,
    act: (pose) => {
      if (figure.pose !== pose) [figure.pose, figure.since] = [pose, 0];
    },
    update: (dt, push = 0, turn = 0) => {
      figure.since += dt;
      blinks = (blinks + dt) % BLINK.every;
      const t = figure.since;
      const wanted = shapeOf(figure.pose, t, push, turn);
      const share = fresh || figure.pose === 'dive' ? 1 : damp(figure.pose === 'flop' ? 9 : 16, dt);
      fresh = false;
      for (const key of Object.keys(now) as (keyof Shape)[]) now[key] += (wanted[key] - now[key]) * share;
      body.position.set(now.x, now.y, 0);
      body.rotation.set(now.roll, now.yaw, -now.lean);
      body.scale.set(1 + now.squash * 0.5, 1 - now.squash, 1 + now.squash * 0.5);
      head.rotation.set(-now.roll * 0.5, now.look, now.nod);
      happy.visible = now.joy > 0.5 || blinks < BLINK.takes;
      bold.visible = !happy.visible;
      // The left wing is at -z. Raised wings swing outwards.
      wings[0].rotation.set(HANGS + now.left, 0, now.back);
      wings[1].rotation.set(-HANGS - now.right, 0, now.back);
      feet.forEach((foot, i) => {
        const [side, kick] = [i ? 1 : -1, i ? now.kick : 0];
        foot.position.set(HIP.x + kick * 0.42, HIP.y + Math.max(0, now.step * side) * 0.2 + kick * 0.3, HIP.z * side);
        foot.rotation.set(0, -side * 0.24, kick * 1.05 - now.paddle);
      });
      scarf.rotation.set(Math.sin(t * 9.5) * now.flutter * 0.5, Math.sin(t * 14) * now.flutter * 0.6, now.flag * 0.9 + Math.sin(t * 17) * now.flutter * 0.4);
    },
    dispose: () => {
      root.removeFromParent();
      empty(root);
    },
  };
  figure.update(0);
  return figure;
}
