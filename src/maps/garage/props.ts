import * as THREE from 'three';
import { beside } from '../sweep';
import { plan, pointAt, routeInfo } from '../track';
import { add, onTick } from '../world';
import { loadProps, put, type Place, type PropName } from './kit';
import { FLOOR, boxes, halo } from './room';
import { timber } from './surfaces';

const ROOF = 176;
const spot = (x: number, y: number, z: number, size: number, turn = 0, lean = 0, roll = 0): Place => ({ x, y, z, size, turn, lean, roll });

/** Benches beside the road bring tools up to the height of the cars: x, z, width, depth, height of the top. */
const BENCHES = [
  [-50, 202, 236, 84, -4], [-268, 34, 88, 190, -4], [300, 40, 96, 230, -3], [196, -178, 190, 92, 2],
] as const;

function buildBenches(): void {
  boxes(timber(2, 2), BENCHES.map(([x, z, w, d, top]) => [x, top - 3, z, w, 6, d] as const));
  const steel = new THREE.MeshStandardMaterial({ color: '#4d5668', roughness: 0.6 });
  boxes(steel, BENCHES.flatMap(([x, z, w, d, top]) => [-1, 1].flatMap((a) => [-1, 1].map((b) => [x + a * (w / 2 - 6), (top - 6 + FLOOR) / 2, z + b * (d / 2 - 6), 7, top - 6 - FLOOR, 7] as const))));
  boxes(new THREE.MeshStandardMaterial({ color: '#6e4a34', roughness: 0.7 }), BENCHES.map(([x, z, w, d]) => [x, FLOOR + 9, z, w - 16, 3, d - 16] as const));
}

const PLACES: Partial<Record<PropName, readonly Place[]>> = {
  redcar: [spot(-45, FLOOR, -198, 40, -90)],
  engine: [spot(330, FLOOR, -238, 30, 35), spot(176, 3, -184, 17, 200)],
  chest: [spot(-62, FLOOR, 6, 24, -60), spot(-292, -4, -36, 19, 20), spot(-352, FLOOR, -160, 34, 15), spot(-6, -4, 222, 15, 90)],
  tyres: [spot(-250, FLOOR, -262, 29), spot(-176, FLOOR, -286, 29, 40), spot(-330, FLOOR, 160, 29), spot(284, -3, 128, 11), spot(262, 2, -150, 12, 20), spot(94, FLOOR, 24, 17)],
  can: [spot(-264, -4, 96, 14, 60), spot(-122, -4, 184, 12, 120), spot(286, -3, -40, 14, 200), spot(118, FLOOR, -34, 14, 10), spot(-290, -4, 14, 10, 0)],
  battery: [spot(296, -3, 40, 13, 100), spot(120, 2, -180, 10, 180), spot(30, FLOOR, 62, 14, 30)],
  jack: [spot(58, FLOOR, -106, 30, -50), spot(368, FLOOR, 200, 30, 120)],
  hammer: [spot(-262, -4, 58, 11, 100), spot(24, -4, 188, 9, 160)],
  screwdriver: [spot(-54, -4, 184, 10, 12), spot(290, -3, 86, 10, 80), spot(148, 2, -160, 9, -14)],
  plug: [spot(-268, -4, -2, 9, 70), spot(12, -4, 174, 7, 30), spot(272, -3, 8, 8, 120), spot(-20, FLOOR, 74, 11, 20)],
  gear: [spot(-96, -4, 212, 15), spot(-252, -4, 116, 8, 0, 0, 0), spot(312, -3, -2, 12), spot(232, 2, -196, 15, 0, 68, 0), spot(134, FLOOR, 66, 20)],
  nut: [spot(-142, -4, 172, 8), spot(48, -4, 212, 7, 20), spot(262, -3, 66, 7), spot(-238, -4, -34, 7, 40), spot(108, 2, -146, 6), spot(66, FLOOR, -18, 12)],
  bolt: [spot(-26, -4, 204, 7, 40), spot(262, -3, 104, 7, 200), spot(-240, -4, 74, 6, 10), spot(214, 2, -146, 7, 70), spot(-110, FLOOR, 60, 11, 130)],
};

const LAMPS = [[-120, 70, 170], [40, 72, 176], [-232, 68, 40], [-150, 74, -150], [70, 78, -150], [250, 70, -110], [252, 66, 60], [10, 40, 14]] as const;

function buildLamps(props: Awaited<ReturnType<typeof loadProps>>): void {
  put(props, 'lamp', LAMPS.map(([x, y, z]) => spot(x, y, z, 13)));
  boxes(new THREE.MeshLambertMaterial({ color: '#2c2628' }), LAMPS.map(([x, y, z]) => [x, (y + ROOF) / 2, z, 0.9, ROOF - y, 0.9] as const), false);
  LAMPS.forEach(([x, y, z]) => halo(x, y - 26, z, 74, '#ffb85c', 0.55));
}

/** The wrench lies along its shortcut; plates lead to it from both sides. */
function buildWrench(props: Awaited<ReturnType<typeof loadProps>>): void {
  const route = plan.shortcuts.findIndex(({ kind }) => kind === 'wrench') + 1;
  if (!route) return;
  const { from, to } = routeInfo(route);
  const at = (k: number): THREE.Vector3 => beside(pointAt(from + (to - from) * k, route), 0);
  const [a, b] = [at(0.1), at(0.9)];
  const size = a.distanceTo(b) / 10.9;
  const middle = a.clone().add(b).multiplyScalar(0.5);
  const turn = (Math.atan2(-(b.z - a.z), b.x - a.x) * 180) / Math.PI;
  const lean = (Math.atan2(b.y - a.y, Math.hypot(b.x - a.x, b.z - a.z)) * 180) / Math.PI;
  put(props, 'wrench', [spot(middle.x, middle.y - 0.26 * size, middle.z, size, turn, lean)]);
  boxes(timber(1, 3), [0.3, 0.72].map((k) => {
    const p = at(k);
    return [p.x, (p.y - 4 + FLOOR) / 2, p.z, 9, p.y - 4 - FLOOR, 9] as const;
  }));
}

/** Somebody is welding in the far corner. */
function buildSparks(): void {
  const [x, y, z] = [318, 34, -196] as const;
  const COUNT = 60;
  const glow = halo(x, y, z, 60, '#ffd9a0', 0.9);
  const place = new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3).setUsage(THREE.DynamicDrawUsage);
  const geometry = new THREE.BufferGeometry().setAttribute('position', place);
  const sparks = add(new THREE.Points(geometry, new THREE.PointsMaterial({ color: '#ffb03a', size: 2.4, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })));
  sparks.frustumCulled = false;
  const drops = Array.from({ length: COUNT }, () => ({ age: Math.random(), vx: 0, vy: 0, vz: 0 }));
  onTick((dt, time) => {
    const on = Math.sin(time * 0.9) > -0.3;
    glow.visible = on && Math.random() > 0.25;
    drops.forEach((d, i) => {
      d.age += dt;
      if (d.age > 0.9 && on) Object.assign(d, { age: Math.random() * 0.2, vx: (Math.random() - 0.5) * 60, vy: 20 + Math.random() * 46, vz: (Math.random() - 0.5) * 60 });
      const t = Math.min(d.age, 0.9);
      place.setXYZ(i, x + d.vx * t, d.age > 0.9 ? -200 : y + d.vy * t - 60 * t * t, z + d.vz * t);
    });
    place.needsUpdate = true;
  });
}

/** Loads the models and puts them around the track, unless the player has already left for another map. */
export async function buildProps(): Promise<void> {
  const here = plan;
  buildBenches();
  buildSparks();
  const props = await loadProps();
  if (plan !== here) return;
  for (const [name, places] of Object.entries(PLACES) as [PropName, readonly Place[]][]) put(props, name, places);
  buildLamps(props);
  buildWrench(props);
}
