import * as THREE from 'three';
import { damp } from '../core/math';
import { scene, setMood } from '../core/renderer';
import { moodNow } from '../maps/circuit';
import { loadProps } from '../maps/kit';
import { empty, within, world } from '../maps/world';
import { swim } from './aquarium';
import { REPAIRS, fixedCount, isFixed, type RepairId } from './repairs';
import { LEFT, moodOf, shell } from './room';
import { CORNERS } from './things';

// The garage of the player stands high above the maps and takes their place in the menu.
export const UP = 600;
export const STAGE = 0.31; // height of the turning stage
const home = new THREE.Group();
home.position.y = UP;
home.visible = false;
scene.add(home);

const groups = new Map<RepairId, THREE.Group>();
let ready: Promise<unknown> | null = null;
let air = -1; // share of the repairs the sky shows, follows slowly
let time = 0;

async function fill(id: RepairId): Promise<THREE.Group> {
  const { before, beforeSet, after, afterSet } = CORNERS[id];
  const [work, set] = isFixed(id) ? [after, afterSet] : [before, beforeSet];
  const props = await loadProps(set ? [set] : []);
  const old = groups.get(id);
  const group = new THREE.Group();
  if (work) within(group, () => work(props));
  if (old) {
    home.remove(old);
    empty(old);
  }
  home.add(group);
  groups.set(id, group);
  return group;
}

/** Resolves when everything that stands in the garage has arrived. */
export function homeReady(): Promise<unknown> {
  if (!ready) {
    within(home, shell);
    ready = Promise.allSettled(REPAIRS.map(({ id }) => fill(id)));
  }
  return ready;
}

const breathe = (): void => setMood(moodOf(air, isFixed('lamps')));

/** Swaps the map for the garage and back. */
export function showHome(on: boolean): void {
  if (on) void homeReady();
  if (home.visible === on && world.visible !== on) return on ? breathe() : undefined;
  home.visible = on;
  world.visible = !on;
  if (air < 0) air = fixedCount() / REPAIRS.length;
  if (on) breathe();
  else setMood(moodNow());
}
export const isHome = (): boolean => home.visible;

/** The things of the next repairs are fetched ahead, so nobody waits after paying. */
export const fetchNext = (): void => void loadProps(['homenew', 'homesoft', 'aquarium']).catch(() => undefined);

const CONFETTI = 70;
const COLORS = ['#ff4a3a', '#ffd23a', '#4ad06a', '#4aa8ff', '#ff6fc0', '#ffffff'];
const paper = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.2, 0.13), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false }), CONFETTI);
paper.frustumCulled = false;
paper.visible = false;
for (let i = 0; i < CONFETTI; i++) paper.setColorAt(i, new THREE.Color(COLORS[i % COLORS.length]));
home.add(paper);
const throws = Array.from({ length: CONFETTI }, () => new THREE.Vector3());
let flying = Infinity;
let growing: THREE.Group | null = null;

/** Puts the new thing in the place of the old one, with a little party. */
export async function rebuild(id: RepairId): Promise<void> {
  const group = await fill(id);
  if (id === 'lamps') breathe();
  const [x, y, z] = REPAIRS.find((r) => r.id === id)?.at ?? [0, 0, 0];
  if (id !== 'floor' && id !== 'walls') {
    growing = group;
    // Grows out of the floor or out of the wall it hangs on.
    const from = new THREE.Vector3(x, CORNERS[id].afterSet && y > 4 ? y : 0, z);
    for (const child of group.children) child.position.sub(from);
    group.position.copy(from);
    group.scale.setScalar(0.01);
  }
  paper.position.set(Math.max(x, LEFT + 1.6), Math.max(y, 1), z + 1.4);
  throws.forEach((v) => v.set((Math.random() - 0.5) * 7, 5 + Math.random() * 6, (Math.random() - 0.5) * 7));
  paper.visible = true;
  flying = 0;
}

const [matrix, turn, spin, size, at] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Euler(), new THREE.Vector3(), new THREE.Vector3()];
function party(dt: number): void {
  if (growing) {
    const t = Math.min(1, flying / 0.55);
    growing.scale.setScalar(t < 1 ? Math.max(0.01, 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2) : 1);
    if (t >= 1) growing = null;
  }
  if (!paper.visible) return;
  flying += dt;
  paper.visible = flying < 2.2;
  throws.forEach((v, i) => {
    at.set(v.x * flying * 0.55, Math.max(-paper.position.y + 0.05, v.y * flying - 6 * flying * flying), v.z * flying * 0.55);
    turn.setFromEuler(spin.set(flying * (4 + (i % 5)), i, flying * (3 + (i % 3))));
    paper.setMatrixAt(i, matrix.compose(at, turn, size.setScalar(Math.min(1, (2.2 - flying) * 2))));
  });
  paper.instanceMatrix.needsUpdate = true;
}

export function updateHome(dt: number): void {
  if (!home.visible) return;
  time += dt;
  swim(dt);
  party(dt);
  for (const group of groups.values()) for (const o of group.children) (o.userData.tick as ((time: number) => void) | undefined)?.(time);
  const share = fixedCount() / REPAIRS.length;
  if (Math.abs(share - air) > 0.002) {
    air += (share - air) * damp(1.6, dt);
    breathe();
  }
  const neon = isFixed('sign') ? groups.get('sign')?.children : undefined;
  const shines = Math.sin(time * 0.9) < 0.985 || Math.sin(time * 47) > 0; // blinks now and then
  neon?.forEach((o) => o.userData.glows && (o.visible = shines));
}

/** The stage turns together with the car. */
export function turnStage(heading: number): void {
  const stage = groups.get('stage');
  if (stage && isFixed('stage')) stage.rotation.y = heading;
}
