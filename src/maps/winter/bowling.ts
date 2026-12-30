import * as THREE from 'three';
import { tyreSmoke } from '../../core/fx';
import { damp } from '../../core/math';
import { camera } from '../../core/renderer';
import { strikes } from '../../modes/skittles';
import { put, spot, type Props } from '../kit';
import { landAt } from '../open/land';
import { PIN, pins, setPins, type Pin } from '../pins';
import { plan, pointAt } from '../track';
import { add, onTick, within } from '../world';

// The bowling alley of First Snow: snowmen that fly when a car hits them, and behind the bend their giant host, who waves and lifts his hat for a strike.
const HOST = { size: 9, ahead: 122, aside: -58, bend: 124, shoulder: [0.05, 3.55, 1.05], head: [-0.06, 5.56, 0] } as const; // metres from the last group to the bend, and from there to him: on the left, so no button of a phone hides him
const SEEN = 460; // metres
const FLIGHT = { time: 0.85, up: 11, fall: 27, aside: 7, spin: 7.5 };
const POP = 0.5; // seconds until one stands again
const JOY = 2.6; // seconds he is glad about a strike

/** Where the bend behind the last snowmen begins. */
const bend = (): number => (plan.bowls?.at(-1)?.at ?? -999) + HOST.bend - 26;
function hostAt(): { x: number; z: number; tx: number; tz: number } | null {
  if (!plan.bowls?.length) return null;
  const { x, z, tx, tz } = pointAt(bend());
  return { x: x + tx * HOST.ahead - tz * HOST.aside, z: z + tz * HOST.ahead + tx * HOST.aside, tx, tz };
}
/** Nothing tall stands between the road and the giant snowman. */
export const beforeHost = (metres: number): boolean => !!plan.bowls?.length && metres > bend() - 60 && metres < bend() + 185;
export function nearHost(x: number, z: number): boolean {
  const host = hostAt();
  return !!host && Math.hypot(x - host.x, z - host.z) < 46;
}

/** The giant snowman himself: he breathes and waves, `glad` 0 to 1 lets him hop and lift his hat. */
export function snowHost(props: Props, size: number): { root: THREE.Group; act: (time: number, glad: number) => void } {
  const [root, arm, hat] = [new THREE.Group(), new THREE.Group(), new THREE.Group()];
  within(root, () => put(props, 'host', [spot(0, 0, 0, 1)]));
  within(arm, () => put(props, 'host_arm', [spot(0, 0, 0, 1)]));
  within(hat, () => put(props, 'host_hat', [spot(0, 0, 0, 1)]));
  arm.position.set(...HOST.shoulder);
  hat.position.set(...HOST.head);
  root.add(arm, hat);
  return {
    root,
    act(time, glad) {
      const hop = Math.abs(Math.sin(time * 7)) * glad;
      const breath = Math.sin(time * 2.1) * 0.012;
      root.scale.set(size * (1 - breath * 0.6 - (0.5 - hop) * glad * 0.05), size * (1 + breath + (hop - 0.5) * glad * 0.07), size * (1 - breath * 0.6 - (0.5 - hop) * glad * 0.05));
      arm.rotation.x = -0.12 + Math.sin(time * (3.2 + (glad > 0 ? 9 : 0))) * (0.24 + 0.2 * glad);
      hat.position.y = HOST.head[1] + glad * (1.15 + hop * 0.35);
      hat.rotation.set(0, 0, glad * 0.35 + Math.sin(time * 9) * 0.12 * glad);
    },
  };
}

function buildHost(props: Props): void {
  const at = hostAt();
  if (!at) return;
  const { root, act } = snowHost(props, HOST.size);
  root.position.set(at.x, landAt(at.x, at.z).y - 0.8, at.z);
  root.rotation.y = Math.atan2(at.tz, -at.tx);
  add(root);
  let [seen, joy] = [strikes, 0];
  onTick((dt, time) => {
    const { x, z } = camera.position;
    root.visible = Math.hypot(x - at.x, z - at.z) < SEEN * 1.6;
    if (!root.visible) return;
    if (strikes !== seen) [seen, joy] = [strikes, JOY];
    joy = Math.max(0, joy - dt);
    const glad = Math.min(1, joy / 0.35, (JOY - joy) / 0.12 + 0.01);
    // He turns to whoever comes, waves, and hops with joy.
    const wanted = Math.atan2(-(z - at.z), x - at.x);
    root.rotation.y += Math.atan2(Math.sin(wanted - root.rotation.y), Math.cos(wanted - root.rotation.y)) * damp(1.4, dt);
    act(time, glad);
  });
}

/** Up out of the snow with a little too much swing. */
const swing = (t: number): number => (t >= 1 ? 1 : 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2);

function buildPins(props: Props): void {
  setPins();
  if (!pins.length) return;
  const [bodies, hats] = [put(props, 'pin', pins.map(() => spot(0, 0, 0, 1))), put(props, 'pin_bucket', pins.map(() => spot(0, 0, 0, 1)))];
  const places = pins.map(({ metres, offset }, i) => {
    const p = pointAt(metres);
    return { x: p.x - p.tz * offset, y: p.y + p.bank * offset, z: p.z + p.tx * offset, tx: p.tx, tz: p.tz, turn: Math.atan2(p.tz, -p.tx) + Math.sin(i * 2.7) * 0.22, stood: 1, flown: false };
  });
  const own = [...bodies, ...hats].map((mesh) => {
    const shape = new THREE.Matrix4();
    mesh.getMatrixAt(0, shape);
    mesh.frustumCulled = false;
    return { mesh, shape };
  });
  const middle = places[0] as { x: number; z: number };
  const [matrix, at, turn, size] = [new THREE.Matrix4(), new THREE.Vector3(), new THREE.Quaternion(), new THREE.Vector3()];
  const angle = new THREE.Euler(0, 0, 0, 'YXZ');
  onTick((dt, time) => {
    const near = Math.hypot(camera.position.x - middle.x, camera.position.z - middle.z) < SEEN;
    for (const { mesh } of own) mesh.visible = near;
    if (!near) return;
    places.forEach((place, i) => {
      const pin = pins[i] as Pin;
      const hit = pin.since >= 0;
      place.stood = hit ? 0 : place.stood + dt / POP;
      if (hit && !place.flown) for (let k = 0; k < 7; k++) tyreSmoke(place.x + (Math.random() - 0.5) * 2, place.y + Math.random() * 2, place.z + (Math.random() - 0.5) * 2);
      place.flown = hit;
      for (const [part, first] of [[0, 0], [1, bodies.length]] as const) {
        // The bucket has a flight of its own, higher and to the other side; it never comes back into the camera.
        const t = hit ? pin.since : 0;
        const gone = t > FLIGHT.time * (part ? 1.25 : 1);
        const along = Math.max(20, pin.fast * (part ? 0.97 : 0.92)) * t;
        const aside = pin.side * FLIGHT.aside * (part ? -1.7 : 1) * (1 + (i % 3) * 0.4) * t;
        const up = Math.max(-0.4, FLIGHT.up * (part ? 1.5 : 1) * t - (FLIGHT.fall * t * t) / 2);
        const tall = hit ? 1 : Math.max(0.001, swing(Math.min(1, place.stood)));
        const sway = hit ? 0 : Math.sin(time * 2.4 + i * 1.9) * 0.05;
        at.set(place.x + place.tx * along - place.tz * aside, place.y + up + (part ? 2.72 * PIN.size * tall : 0) - (part ? 0 : 0.05), place.z + place.tz * along + place.tx * aside);
        if (part) at.x += Math.sin(place.turn) * sway * 2;
        angle.set(hit ? pin.side * t * 3 : sway, place.turn, hit ? t * FLIGHT.spin * (part ? 1.7 : 1) : sway * 0.6);
        size.setScalar(gone ? 0 : PIN.size);
        size.y *= tall;
        matrix.compose(at, turn.setFromEuler(angle), size);
        const list = own.slice(first, part ? own.length : bodies.length);
        for (const { mesh, shape } of list) mesh.setMatrixAt(i, new THREE.Matrix4().multiplyMatrices(matrix, shape));
      }
    });
    for (const { mesh } of own) mesh.instanceMatrix.needsUpdate = true;
  });
}

export function buildBowling(props: Props): void {
  buildHost(props);
  buildPins(props);
}
