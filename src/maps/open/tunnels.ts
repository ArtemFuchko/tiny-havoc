import * as THREE from 'three';
import { state } from '../../core/state';
import { smooth } from '../rings';
import { ribbon } from '../ribbon';
import { addRoof } from '../roofs';
import type { Rib } from '../sweep';
import { pointAt, raisedAt, routeCount, routeInfo } from '../track';
import { add } from '../world';
import { BUMPER, bumps, landAt, roadEdge } from './land';
import { awayPart, otherRoad, tunnelPart, type Part } from './roads';

// Ways under the ground: a cutting with steep sides goes down, then a vault of clear ice, through which one sees the sky and the lights of the road above.
export interface TunnelLook {
  side: THREE.Material; // of the cutting
  sideTile: number;
  snow: THREE.Material; // what lies beside it
  snowTile: number;
  vault: THREE.Material; // clear, seen from both sides
  rib: THREE.Material; // arches that carry it
  bulbs: readonly string[];
}
const VAULT = { spring: 3.4, top: 9 }; // metres over the road: where the arch begins, its middle
const COVER = VAULT.top + 0.9; // so deep it has to be for a roof
const BANK = [0, 2.2, 6, 14, 25] as const; // metres beside the cutting
const ARCHES = 26; // metres between two of them
const STEPS = 14;
const wide = (route: number): number => roadEdge(0, route) + BUMPER * 0.9;

const vault = (route: number, room = 0): Rib[] => Array.from({ length: STEPS + 1 }, (_, i): Rib => {
  const a = (i / STEPS) * Math.PI;
  return [-Math.cos(a) * (wide(route) + room), VAULT.spring + Math.sin(a) * (VAULT.top - VAULT.spring + room), i / STEPS];
});

/** Is this place over a tunnel? How deep the country has to be cut there: the net of the country is coarse, so with a lot of room. */
export function cutAt(x: number, z: number): number {
  let deep = 0;
  for (const { x: px, z: pz, reach, down } of cuts) if (Math.hypot(x - px, z - pz) < reach) deep = Math.max(deep, down);
  return deep;
}
let cuts: { x: number; z: number; reach: number; down: number }[] = [];
export function findCuts(): void {
  cuts = [];
  for (let route = 1; route < routeCount(); route++) {
    const part = tunnelPart(route);
    if (!part) continue;
    for (let m = part.from; m < part.to; m += 5 * routeInfo(route).scale) {
      const { x, z } = pointAt(m, route);
      cuts.push({ x, z, reach: wide(route) + 9, down: 4 - raisedAt(m, route) });
    }
  }
}

/** Steep sides from the road up to the ground, where there is no roof. */
function buildSides(route: number, part: Part, roof: Part, { side, sideTile, snow, snowTile }: TunnelLook): void {
  const deep = (m: number): number => -raisedAt(m, route);
  for (const s of [-1, 1]) {
    const turned = (ribs: Rib[]): Rib[] => (s > 0 ? ribs : ribs.reverse());
    for (const [from, to] of [[part.from, roof.from], [roof.to, part.to]] as const) {
      ribbon(side, (m) => turned([[s * wide(route), -0.4, 0], [s * (wide(route) + 0.3), deep(m) * 0.5, (deep(m) * 0.5) / sideTile], [s * (wide(route) + 0.5), deep(m) + 0.7, deep(m) / sideTile]]), { tile: sideTile, route, from, to, along: true });
    }
    // The ground beside it, from the edge out to the country.
    ribbon(snow, (m) => {
      const p = pointAt(m, route);
      const heap = 0.4 + bumps(m, s * 50, 9) * 0.6;
      const near = smooth((m - part.from) / (part.to - part.from) * 12) * smooth((part.to - m) / (part.to - part.from) * 12);
      return turned(BANK.map((far, i): Rib => {
        const offset = s * (wide(route) + 0.4 + far);
        const [x, z] = [p.x - p.tz * offset, p.z + p.tx * offset];
        const outside = landAt(x, z).y - p.y;
        const level = deep(m) + (i === 0 ? 0.7 : i === 1 ? heap + 0.6 : i === 2 ? heap * 0.6 : 0);
        const other = otherRoad(x, z, route);
        const high = level + (outside - (i === 4 ? 0.7 : 0) - level) * smooth(far / 22) * near;
        return [offset, other.gap < 3 ? Math.min(high, other.y - p.y - 0.35) : high, (wide(route) + far) / snowTile];
      }));
    }, { tile: snowTile, route, ...part, step: 3 });
  }
}

/** The vault, its arches with bulbs, and clear ice on the ground above it. */
function buildRoof(route: number, roof: Part, { vault: clear, rib, bulbs, side, sideTile }: TunnelLook): void {
  const { scale } = routeInfo(route);
  ribbon(clear, () => vault(route).reverse(), { tile: 24, route, ...roof });
  ribbon(clear, (m) => [-1, -0.5, 0, 0.5, 1].map((k): Rib => [k * (wide(route) + 0.8), -raisedAt(m, route) + 0.2, 0.5 + k / 2]), {
    tile: 24, route, ...roof, step: 3,
    skip: (m) => { const p = pointAt(m, route); return otherRoad(p.x, p.z, route).gap < 6; },
  });
  // Under the vault the sides are walls of ice.
  for (const s of [-1, 1]) ribbon(side, () => (s > 0 ? [[wide(route), -0.4, 0], [wide(route), VAULT.spring, VAULT.spring / sideTile]] : [[-wide(route), VAULT.spring, VAULT.spring / sideTile], [-wide(route), -0.4, 0]]) as Rib[], { tile: sideTile, route, ...roof, along: true });
  addRoof({ route, from: roof.from, to: roof.to, half: wide(route), spring: VAULT.spring, top: VAULT.top });

  const many = Math.max(2, Math.round((roof.to - roof.from) / scale / ARCHES));
  const spots: { at: THREE.Vector3; color: THREE.Color }[] = [];
  const place = (m: number, [offset, up]: Rib): THREE.Vector3 => {
    const p = pointAt(m, route);
    return new THREE.Vector3(p.x - p.tz * offset, p.y + up, p.z + p.tx * offset);
  };
  for (let i = 0; i <= many; i++) {
    const m = roof.from + ((roof.to - roof.from) * i) / many;
    const mouth = i === 0 || i === many;
    const line = [[-wide(route), -0.4, 0] as Rib, ...vault(route, mouth ? 0.2 : -0.1), [wide(route), -0.4, 0] as Rib].map((r) => place(m, r));
    const arch = add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line, false, 'centripetal'), 40, mouth ? 0.95 : 0.4, 8), rib));
    arch.castShadow = mouth;
    vault(route, -0.55).forEach((r, k) => k % 2 || spots.push({ at: place(m + (mouth ? 0 : 0.6 * scale), r), color: new THREE.Color(bulbs[(i + k / 2) % bulbs.length] as string) }));
    if (!mouth) continue;
    // The front of the mouth: from the arch up to the ground.
    const top = -raisedAt(m, route) + 0.7;
    const front = vault(route, 0.1);
    const position = front.flatMap(([o]) => [o]).flatMap((o, k) => [place(m, front[k] as Rib), place(m, [o * 1.06, Math.max(top, (front[k] as Rib)[1]), 0])]).flatMap((v) => v.toArray());
    const index = front.slice(1).flatMap((_, k) => [k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2]);
    const geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(front.flatMap(([o, up]) => [o / sideTile, up / sideTile, o / sideTile, top / sideTile]), 2));
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    add(new THREE.Mesh(geometry, side)).receiveShadow = true;
  }
  // Two garlands along the way, that is where one sees how fast it goes.
  const lights = Math.round((roof.to - roof.from) / scale / 4);
  for (let i = 0; i < lights; i++) for (const s of [-1, 1]) {
    const m = roof.from + ((roof.to - roof.from) * (i + 0.5)) / lights;
    spots.push({ at: place(m, [s * (wide(route) - 0.7), VAULT.spring + 1.7 - 0.5 * Math.abs(Math.sin((i * Math.PI) / 6)), 0]), color: new THREE.Color(bulbs[i % bulbs.length] as string) });
  }
  const lamps = add(new THREE.InstancedMesh(new THREE.SphereGeometry(0.42, 10, 8), new THREE.MeshBasicMaterial({ fog: false }), spots.length));
  spots.forEach(({ at, color }, i) => {
    lamps.setMatrixAt(i, new THREE.Matrix4().setPosition(at));
    lamps.setColorAt(i, color);
  });
  lamps.computeBoundingSphere();
}

export function buildTunnels(look: TunnelLook): void {
  for (let route = 1; route < routeCount(); route++) {
    const part = tunnelPart(route);
    if (!part) continue;
    const roof = awayPart(route, COVER);
    buildSides(route, part, roof, look);
    if (roof.to > roof.from) buildRoof(route, roof, look);
  }
}

/** How deep in a tunnel the player is, 0 to 1. Under the roof it is dark and no snow falls. */
export function underRoof(): number {
  const { player } = state;
  if (!player?.route || !tunnelPart(player.route)) return 0;
  return smooth((-raisedAt(player.progress - 6, player.route) - COVER + 1.5) / 3);
}
