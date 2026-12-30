import * as THREE from 'three';
import { sound } from '../../audio/sounds';
import { wet } from '../../core/wet';
import { state } from '../../core/state';
import { put, spot, type Props } from '../kit';
import { lap } from '../rings';
import { ribbon, type Rib } from '../ribbon';
import { addRoof } from '../roofs';
import { canvasTexture, seeded } from '../textures';
import { plan, pointAt, routeInfo } from '../track';
import { sideOf } from './serpent';
import { add, onTick } from '../world';

// A way behind a waterfall: a ledge of rock hangs over it, water falls between it and the main road, and a watering can as large as a house pours it out.
const LONG = 150; // metres of it
const HIGH = 14.5; // metres of the ledge over the road
const WIDE = 11.6; // half of the room below it
const CAN = 7.5;

/** Bright strokes that run down. */
const water = (): THREE.Texture => {
  const map = canvasTexture(256, 512, (c, w, h) => {
    const random = seeded(99);
    c.clearRect(0, 0, w, h);
    c.fillStyle = 'rgba(110,205,240,.50)';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 170; i++) {
      const [x, y, long, wide] = [random() * w, random() * h, 60 + random() * 190, 1.5 + random() * 7];
      c.fillStyle = random() < 0.55 ? `rgba(255,255,255,${0.25 + random() * 0.55})` : `rgba(60,160,220,${0.2 + random() * 0.3})`;
      for (const dy of [0, -h]) {
        c.beginPath();
        c.ellipse(x, y + long / 2 + dy, wide / 2, long / 2, 0, 0, Math.PI * 2);
        c.fill();
      }
    }
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  return map;
};

function sheet(corners: readonly THREE.Vector3[], turns: readonly number[], paint: THREE.Material): void {
  const position: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  const n = corners.length / 2;
  for (let i = 0; i < n; i++) {
    const [top, low] = [corners[i * 2], corners[i * 2 + 1]] as [THREE.Vector3, THREE.Vector3];
    position.push(...top.toArray(), ...low.toArray());
    uv.push(turns[i] as number, 1, turns[i] as number, 0);
    if (i < n - 1) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  add(new THREE.Mesh(geometry, paint)).renderOrder = 2;
}

export function buildFalls(props: Props, rock: THREE.Material, moss: THREE.Material): void {
  plan.shortcuts.forEach(({ kind }, i) => {
    if (kind !== 'wash') return;
    const route = i + 1;
    const { own, scale } = routeInfo(route);
    const middle = (own.from + own.to) / 2;
    const [from, to] = [middle - (LONG / 2) * scale, middle + (LONG / 2) * scale];
    const open = -sideOf(route); // on this side lies the main road
    const rough = (metres: number, k: number): number => Math.sin(metres * 0.21 + k * 1.7) * 0.5 + Math.sin(metres * 0.083 + k) * 0.7;
    // From the foot of the wall up, over the way and to its open edge.
    const inside = (metres: number): Rib[] => [[-WIDE, -0.6], [-WIDE - 0.9, 3], [-WIDE - 0.5, 7], [-WIDE + 1.6, 10.8], [-6, HIGH - 0.9], [0, HIGH], [6, HIGH + 0.4], [WIDE - 0.6, HIGH - 0.3], [WIDE + 0.6, HIGH + 0.8]]
      .map(([o = 0, h = 0], k): Rib => [open * o, h + (k > 0 ? rough(metres, k) * 0.5 : 0), k * 0.32]);
    const outside = (metres: number): Rib[] => [[WIDE + 0.6, HIGH + 0.8], [WIDE - 1, HIGH + 2.4], [4, HIGH + 3.6], [-6, HIGH + 4], [-WIDE - 3, HIGH + 2.2], [-WIDE - 7, HIGH - 3], [-WIDE - 13, 4], [-WIDE - 20, -1.6]]
      .map(([o = 0, h = 0], k): Rib => [open * o, h + rough(metres, k + 9) * (k < 1 ? 0.5 : 1), 0.5 + (open * o) / 22]);
    const way = (ribs: Rib[]): Rib[] => (open > 0 ? ribs : ribs.reverse());
    ribbon(rock, (metres) => way(inside(metres)), { tile: 14, route, from, to, along: true });
    ribbon(moss, (metres) => way(outside(metres).reverse()), { tile: 20, route, from: from - 1.5 * scale, to: to + 1.5 * scale, shadow: true });
    for (const end of [from, to]) { // the thickness of the rock at both ends
      const [a, b] = [inside(end), outside(end)];
      const p = pointAt(end, route);
      const at = ([o, h]: Rib): THREE.Vector3 => new THREE.Vector3(p.x - p.tz * o, p.y + h, p.z + p.tx * o);
      const back = [...b].reverse();
      const n = Math.max(a.length, back.length);
      const pairs = Array.from({ length: n }, (_, k) => [at(back[Math.min(k, back.length - 1)] as Rib), at(a[Math.min(k, a.length - 1)] as Rib)]).flat();
      sheet(pairs, Array.from({ length: n }, (_, k) => k * 0.4), rock);
    }
    addRoof({ route, from, to, half: WIDE + 1, spring: 7, top: HIGH - 1 });

    const map = water();
    const paint = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    const edge = Array.from({ length: 31 }, (_, k) => {
      const metres = from + ((to - from) * (k + 0.5)) / 31;
      const p = pointAt(metres, route);
      const out = open * (WIDE + 0.9 + rough(metres, 3) * 0.4);
      const place = (o: number, h: number): THREE.Vector3 => new THREE.Vector3(p.x - p.tz * o, p.y + h, p.z + p.tx * o);
      return [place(out, HIGH + 0.9), place(out + open * 1.4, -2)];
    });
    sheet(edge.flat(), edge.map((_, k) => k * 0.42), paint);
    // Foam where it comes down.
    const foam = add(new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({ color: '#f4fdff', roughness: 0.6 }), 62));
    const lumps = edge.flatMap(([, low]) => [low, low]) as THREE.Vector3[];
    const matrix = new THREE.Matrix4();

    const above = pointAt(middle, route);
    const out = open * (WIDE - 2);
    put(props, 'wateringcan', [spot(above.x - above.tz * out, above.y + HIGH + 9.5, above.z + above.tx * out, CAN, (Math.atan2(-above.tx * open, -above.tz * open) * 180) / Math.PI)]);
    const pour = [0, 1, 2, 3].map((k) => {
      const t = k / 3;
      const [aside, high, half] = [out + open * (0.6 + t * 2.6), HIGH + 8.6 - 7.6 * t * t - t, 2.2 + t * 2.4];
      return [-1, 1].map((s) => new THREE.Vector3(above.x - above.tz * aside + above.tx * half * s, above.y + high, above.z + above.tx * aside + above.tz * half * s));
    });
    sheet([...pour.map(([a]) => a as THREE.Vector3), ...pour.map(([, b]) => b as THREE.Vector3)].map((_, k) => (k % 2 ? pour[k >> 1]?.[1] : pour[k >> 1]?.[0]) as THREE.Vector3), [0, 0.5, 1, 1.5], paint);

    let [inWater, bell] = [false, 0];
    onTick((dt, time) => {
      map.offset.y = (time * 1.9) % 1;
      lumps.forEach((low, k) => foam.setMatrixAt(k, matrix.makeScale(1.7, 0.7 + 0.3 * Math.sin(time * 9 + k * 2), 1.5).setPosition(low.x + Math.sin(k * 5.1) * 1.4, low.y + 1.9, low.z + Math.cos(k * 3.7) * 1.4)));
      foam.instanceMatrix.needsUpdate = true;
      const car = state.player;
      const under = !!car && state.running && car.route === route && lap(car.progress) > from && lap(car.progress) < to;
      if (under !== inWater) {
        Object.assign(wet, { wash: 1 }); // one drives through the edge of the falling water
        sound('splash');
      }
      inWater = under;
      if (!under) return;
      bell -= dt;
      wet.rain = Math.max(wet.rain, 0.8);
      if (bell > 0) return;
      bell = 1.1;
      sound('splash');
    });
  });
}
