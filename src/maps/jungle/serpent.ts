import * as THREE from 'three';
import { sound } from '../../audio/sounds';
import { damp } from '../../core/math';
import { pace } from '../../core/pace';
import { camera } from '../../core/renderer';
import { state } from '../../core/state';
import { ground } from '../ground';
import { put, spot, type Props } from '../kit';
import { landAt, roadEdge } from '../open/land';
import { ribbon, type Rib } from '../ribbon';
import { avalanche } from '../slide';
import { plan, pointAt, raisedAt, routeInfo } from '../track';
import { add, onTick, within } from '../world';
import { HUMP, TAIL, sweepAt, tipAt } from './tricks';

// A snake as long as a street: a way lies on its back. It sleeps through the first lap; when it is awake humps run over its back, its head looks around and its tail sweeps over the road.
const PICTURE = 16; // metres of its skin
const HEAD = { size: 7.6, aside: 37, behind: 34 }; // metres from the middle of the main road, and behind the place where its back ends
const LOOKS = 170; // metres at which it follows a car with its eyes
const TAIL_SIZE = 8;
const TAIL_LONG = 5.35 * TAIL_SIZE;

const awake = { since: { value: -1 }, from: { value: 0 }, whole: { value: 1 }, pace: { value: 1 } };
/** The same humps as in `waveAt`, for its skin. */
function moving(look: THREE.MeshStandardMaterial): THREE.MeshStandardMaterial {
  look.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uSince: awake.since, uFrom: awake.from, uWhole: awake.whole, uPace: awake.pace });
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform float uSince, uFrom, uWhole, uPace;').replace('#include <begin_vertex>', `#include <begin_vertex>
      if (uSince >= 0.0) {
        float along = uv.y * ${PICTURE.toFixed(1)} - uFrom;
        float s = mod(along + uSince * ${HUMP.fast.toFixed(1)} * uPace, ${HUMP.apart.toFixed(1)}) - ${(HUMP.apart / 2).toFixed(1)};
        float ends = clamp((min(along, uWhole - along) - 60.0) / 30.0, 0.0, 1.0);
        if (abs(s) < ${HUMP.long.toFixed(1)}) transformed.y += ${(HUMP.high / 2).toFixed(3)} * ends * (1.0 + cos(s / ${HUMP.long.toFixed(1)} * 3.14159));
      }`);
  };
  look.customProgramCacheKey = () => 'snake';
  return look;
}

function buildBack(route: number): void {
  const { from, to, own, scale } = routeInfo(route);
  Object.assign(awake.from, { value: from + (own.from - from) / scale });
  Object.assign(awake.whole, { value: (own.to - own.from) / scale });
  const skin = moving(ground('j_scales', { roughness: 0.5, relief: 1, shine: 0.3, side: THREE.DoubleSide, glow: 0 }));
  const edge = roadEdge(0, route);
  ribbon(skin, (metres) => {
    const up = raisedAt(metres, route);
    const thick = Math.min(1, up / 2.4); // at both ends it comes out of the ground and goes into it again
    const low = -up - 1.4;
    const side: Rib[] = [[edge, 0.03, 0], [edge + 0.35, 0.03 + 0.95 * thick, 0], [edge + 1.3, 1.25 * thick, 0], [edge + 2.3, 0.6 * thick, 0], [edge + 3.4 * thick + 0.2, low * 0.25, 0], [edge + 4.1 * thick, low * 0.55, 0], [edge + 3.6 * thick, low, 0]];
    let way = edge;
    const right = side.map(([o, h], i): Rib => {
      const before = side[i - 1];
      if (before) way += Math.hypot(o - before[0], h - before[1]);
      return [o, h, way];
    });
    const middle = [-0.66, -0.33, 0, 0.33, 0.66].map((k): Rib => [k * edge, 0.03 + (1 - k * k) * 0.12 * thick, k * edge]);
    return [...right.map(([o, h, u]): Rib => [-o, h, -u]).reverse(), ...middle, ...right].map(([o, h, u]): Rib => [o, h, 0.5 + u / PICTURE]);
  }, { tile: PICTURE, route, from, to, shadow: true });
}

/** On which side of the main road a way lies: 1 is the right one. */
export function sideOf(route: number): number {
  const { from, to } = routeInfo(route);
  const [way, main] = [pointAt((from + to) / 2, route), pointAt((from + to) / 2)];
  return Math.sign((way.z - main.z) * main.tx - (way.x - main.x) * main.tz) || 1;
}

function buildHead(props: Props, route: number): void {
  const { to } = routeInfo(route);
  const side = sideOf(route);
  const p = pointAt(to + HEAD.behind);
  const [x, z] = [p.x - p.tz * side * HEAD.aside, p.z + p.tx * side * HEAD.aside];
  const home = add(new THREE.Group());
  const floor = landAt(x, z).y - 0.4;
  home.position.set(x, floor, z);
  home.scale.setScalar(HEAD.size);
  const sleeps = Math.atan2(-p.tz, p.tx) + Math.PI - side * 0.95; // half towards whoever comes
  home.rotation.y = sleeps;
  const [lids, eyes] = [new THREE.Group(), new THREE.Group()];
  within(home, () => put(props, 'snake_head', [spot(0, 0, 0, 1)]));
  within(lids, () => put(props, 'snake_lids', [spot(0, 0, 0, 1)]));
  within(eyes, () => put(props, 'snake_eyes', [spot(0, 0, 0, 1)]));
  // Its neck comes out of the bushes behind it.
  const neck = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 3.4, 6, 18).rotateZ(Math.PI / 2 - 0.34).translate(-2.7, 0.02, 0), ground('j_scales', { roughness: 0.5, relief: 1, shine: 0.3, repeat: [2, 3] }));
  neck.castShadow = neck.receiveShadow = true;
  neck.userData.shared = false;
  home.add(lids, eyes, neck);
  let [up, open] = [0, false];
  onTick((dt, time) => {
    const wakes = avalanche.since >= 0;
    if (wakes !== open && wakes) sound('yawn', { x, z });
    open = wakes;
    lids.visible = !wakes || (time % 4.3) < 0.13;
    eyes.visible = !lids.visible;
    up += ((wakes ? 1 : 0) - up) * damp(1.6, dt);
    const { player } = state;
    const sees = wakes && player && Math.hypot(player.x - x, player.z - z) < LOOKS;
    const wanted = sees ? Math.atan2(-(player.z - z), player.x - x) : sleeps;
    home.rotation.y += Math.atan2(Math.sin(wanted - home.rotation.y), Math.cos(wanted - home.rotation.y)) * damp(2.2, dt);
    home.position.y = floor + up * (3.4 + Math.sin(time * 1.7) * 0.7);
    home.rotation.z = up * (0.05 + Math.sin(time * 1.3) * 0.05);
    const breath = Math.sin(time * 1.4) * 0.012 * (1 - up);
    home.scale.set(HEAD.size, HEAD.size * (1 + breath * 2), HEAD.size * (1 + breath));
  });
}

function buildTails(props: Props): void {
  for (const { at, side } of plan.tails ?? []) {
    const p = pointAt(at);
    const tail = add(new THREE.Group());
    within(tail, () => put(props, 'snake_tail', [spot(0, -0.25, 0, TAIL_SIZE)]));
    const inwards = Math.atan2(side * p.tx, side * p.tz); // from its side to the road
    onTick((_, time) => {
      const { warns } = sweepAt(Math.max(0, avalanche.since));
      const asleep = avalanche.since < 0;
      const tip = asleep ? side * TAIL.home : tipAt(side, avalanche.since);
      const root = tip + side * TAIL_LONG;
      tail.position.set(p.x - p.tz * root, p.y, p.z + p.tx * root);
      tail.rotation.y = inwards + (asleep ? 0 : Math.sin(time * 3.1) * 0.05) + Math.sin(time * 34) * 0.012 * warns;
      tail.visible = tail.position.distanceTo(camera.position) < 520;
    });
  }
}

export function buildSerpent(props: Props): void {
  plan.shortcuts.forEach(({ kind }, i) => {
    if (kind !== 'snake') return;
    buildBack(i + 1);
    buildHead(props, i + 1);
  });
  buildTails(props);
  awake.pace.value = pace.now;
  onTick(() => void (awake.since.value = avalanche.since));
}
