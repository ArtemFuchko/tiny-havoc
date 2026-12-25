import * as THREE from 'three';
import { CELL } from '../../builder/catalog';
import { COLUMNS, DESK, FIRST_ZONE, ROWS, spanOf, type Placed, type Standing } from '../../builder/grid';
import type { Spot } from '../../builder/line';
import { scene } from '../../core/renderer';
import { canvasTexture } from '../textures';
import { TOP } from './room';

// Everything that is drawn over the desk while building: cells, the place under a thing, the line of the finger, trouble spots.
const LAYER = 5; // over the roads
const flat = (color: string, opacity: number, map: THREE.Texture | null = null): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ color, opacity, map, transparent: true, depthTest: false, depthWrite: false, fog: false, side: THREE.DoubleSide });
const group = new THREE.Group();
group.visible = false;
scene.add(group);

function sheet(left: number, right: number, back: number, front: number, material: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(right - left, front - back).rotateX(-Math.PI / 2), material);
  mesh.position.set((left + right) / 2, TOP + 0.3, (back + front) / 2);
  mesh.renderOrder = LAYER;
  group.add(mesh);
  return mesh;
}

const MANY = 5; // every fifth line is thicker, so the cells can be seen from high above
let cells: THREE.Mesh | null = null;
let base: THREE.Mesh | null = null;
const pen = new THREE.Mesh(new THREE.BufferGeometry(), flat('#ffc21c', 0.95));
const dots = new THREE.InstancedMesh(new THREE.CircleGeometry(9, 18).rotateX(-Math.PI / 2), flat('#ff2a2a', 0.75), 700);
for (const mesh of [pen, dots]) {
  mesh.renderOrder = LAYER + 1;
  mesh.frustumCulled = false;
  group.add(mesh);
}
dots.count = 0;

function make(): void {
  const lines = canvasTexture(256, 256, (c, w, h) => {
    c.fillStyle = 'rgba(255,255,255,.55)';
    for (let i = 1; i < MANY; i++) {
      c.fillRect((i / MANY) * w - 2, 0, 4, h);
      c.fillRect(0, (i / MANY) * h - 2, w, 4);
    }
    c.fillStyle = '#ffffff';
    for (const [x, y, wide, tall] of [[0, 0, w, 7], [0, h - 7, w, 7], [0, 0, 7, h], [w - 7, 0, 7, h]] as const) c.fillRect(x, y, wide, tall);
  });
  lines.repeat.set(COLUMNS / MANY, ROWS / MANY);
  cells = sheet(DESK.left, DESK.right, DESK.back, DESK.front, flat('#ffffff', 0.5, lines));
  const hatch = canvasTexture(128, 128, (c, w, h) => {
    c.strokeStyle = 'rgba(34,28,38,.9)';
    c.lineWidth = 26;
    for (const d of [-w, 0, w]) {
      c.beginPath();
      c.moveTo(d, h);
      c.lineTo(d + w, 0);
      c.stroke();
    }
  });
  hatch.repeat.set((FIRST_ZONE.right - FIRST_ZONE.left) / 40, (FIRST_ZONE.front - FIRST_ZONE.back) / 40);
  const closed = sheet(FIRST_ZONE.left, FIRST_ZONE.right, FIRST_ZONE.back, FIRST_ZONE.front, flat('#ffffff', 0.3, hatch));
  closed.name = 'closed';
  base = sheet(0, 1, 0, 1, flat('#4be04f', 0.38));
}

/** Shows or hides everything. `lines` are the cells and the closed corner, they are only needed with something in the hand. */
export function showMarks(on: boolean, lines = false): void {
  if (on && !cells) make();
  group.visible = on;
  for (const child of group.children) if (child === cells || child.name === 'closed') child.visible = lines;
}

/** Green or red ground under the thing in the hand. */
export function markPlace(held: Standing | null, fits: boolean): void {
  if (!base) return;
  base.visible = !!held;
  if (!held) return;
  const [wide, deep] = spanOf(held.thing, held.turn);
  const { x, z }: Placed = held;
  base.scale.set(wide * CELL, 1, deep * CELL);
  base.position.set(DESK.left + (x + wide / 2) * CELL, held.y + TOP + 0.4, DESK.back + (z + deep / 2) * CELL);
  (base.material as THREE.MeshBasicMaterial).color.set(fits ? '#4be04f' : '#ff2a2a');
}

const HALF = 9; // half width of the drawn line
/** The line behind the finger. */
export function markLine(line: readonly Spot[]): void {
  const position: number[] = [];
  const index: number[] = [];
  line.forEach((p, i) => {
    const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]] as [Spot, Spot];
    const d = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    const [nx, nz] = [(-(b.z - a.z) / d) * HALF, ((b.x - a.x) / d) * HALF];
    position.push(p.x + nx, 1, p.z + nz, p.x - nx, 1, p.z - nz);
    if (i) index.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2);
  });
  pen.geometry.dispose();
  pen.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  pen.geometry.setIndex(index);
  pen.visible = line.length > 1;
}

/** Red spots where the road does not work. */
export function markTrouble(spots: readonly Spot[]): void {
  dots.count = Math.min(700, spots.length);
  spots.slice(0, 700).forEach(({ x, z }, i) => dots.setMatrixAt(i, new THREE.Matrix4().setPosition(x, 2, z)));
  dots.instanceMatrix.needsUpdate = true;
}
