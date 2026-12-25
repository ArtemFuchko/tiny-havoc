import * as THREE from 'three';
import { boxes } from '../pieces';
import { add } from '../world';
import { deskWood, wetInk } from './surfaces';
import { drawing, farRoom, sunnyDay, wallpaper, type Drawing } from './views';

// The desk stands in a corner of a sunny room. One metre here is about 1.6 cm of a real desk.
export const TOP = -0.14; // the paper road lies just above the wood
export const DRAWER = { left: 4, right: 38, back: -78, front: 78, floor: -16 };
/** The first track lies in the right back corner, the rest of the wood is for what the player builds. The cells of `builder/grid` end 4 m before the edge. */
const DESK = { left: -1134, right: 330, back: -245, front: 655 };
const FLOOR = -160;
const WALL = { right: 336, back: -251, left: -1520, front: 1180, top: 330 };

/** Flat board seen from above; the picture is tied to the place, so neighbours fit together. */
function board(x0: number, x1: number, z0: number, z1: number, y: number, material: THREE.Material, tile: number): void {
  const geometry = new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  const [place, uv] = [geometry.getAttribute('position'), geometry.getAttribute('uv')];
  for (let i = 0; i < place.count; i++) uv.setXY(i, place.getX(i) / tile, place.getZ(i) / tile);
  add(new THREE.Mesh(geometry, material)).receiveShadow = true;
}

function buildDesk(): void {
  const wood = new THREE.MeshStandardMaterial({ map: deskWood(), roughness: 0.5 });
  const { left, right, back, front } = DESK;
  const d = DRAWER;
  for (const [x0, x1, z0, z1] of [[left, d.left, back, front], [d.right, right, back, front], [d.left, d.right, back, d.back], [d.left, d.right, d.front, front]] as const) board(x0, x1, z0, z1, TOP, wood, 130);
  const edge = new THREE.MeshStandardMaterial({ color: '#b87136', roughness: 0.55 });
  boxes(edge, [[(left + right) / 2, -5.2, front, right - left, 10, 4], [left, -5.2, (back + front) / 2, 4, 10, front - back]]);
  boxes(new THREE.MeshStandardMaterial({ color: '#8a4f26', roughness: 0.7 }), [[left + 20, -86, front - 20, 26, 150, 26], [right - 20, -86, front - 20, 26, 150, 26], [left + 20, -86, back + 20, 26, 150, 26]]);
}

/** Open drawer in the middle of the desk, under the big jump. */
function buildDrawer(): void {
  const { left, right, back, front, floor } = DRAWER;
  const [w, d, tall] = [right - left, front - back, TOP - floor];
  const inside = new THREE.MeshStandardMaterial({ map: deskWood('#e3b57a', '#b98448'), roughness: 0.65 });
  board(left, right, back, front, floor, inside, 60);
  const y = floor + tall / 2;
  boxes(inside, [[left + 1.2, y, 0, 2.4, tall, d], [right - 1.2, y, 0, 2.4, tall, d], [(left + right) / 2, y, back + 1.2, w, tall, 2.4], [(left + right) / 2, y, front - 1.2, w, tall, 2.4]]);
}

function picture(map: THREE.Texture, x: number, y: number, z: number, w: number, h: number, turn: number, tilt = 0, lit = false): void {
  const mesh = add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), lit ? new THREE.MeshBasicMaterial({ map }) : new THREE.MeshLambertMaterial({ map })));
  mesh.rotation.set(0, turn, tilt, 'YXZ');
  mesh.position.set(x, y, z);
}

const LEFTWARD = -Math.PI / 2; // looks at the desk from the right wall
const PICTURES: readonly (readonly [Drawing, number, number, number, number])[] = [
  ['car', 250, 120, 70, 4], ['house', 170, 92, 62, -5], ['rocket', 170, 152, 62, 3], ['timetable', 60, 124, 116, 0], ['rocket', -60, 116, 66, -4], ['car', -140, 134, 66, 5], ['house', -230, 104, 70, -3],
  ['rocket', -350, 140, 84, 4], ['timetable', -470, 122, 104, -2], ['car', -600, 146, 88, -4], ['house', -720, 112, 78, 5], ['rocket', -850, 134, 92, -5], ['car', -980, 118, 80, 3], ['house', -1110, 138, 88, 0],
];

function buildWalls(): void {
  const { right, back, left, front, top } = WALL;
  const tall = top - FLOOR;
  const paper = wallpaper();
  paper.repeat.set(1 / 110, 1 / 110);
  const [near, side] = [new THREE.MeshBasicMaterial({ map: paper }), new THREE.MeshBasicMaterial({ map: paper, color: '#dfeefa' })];
  const wall = (material: THREE.Material, turn: number, x: number, z: number, long: number, low: number, high: number): void => {
    const geometry = new THREE.PlaneGeometry(long, high - low);
    const uv = geometry.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * long, low + uv.getY(i) * (high - low));
    const mesh = add(new THREE.Mesh(geometry, material));
    mesh.position.set(x, (low + high) / 2, z);
    mesh.rotation.y = turn;
  };
  wall(near, 0, (left + right) / 2, back, right - left, FLOOR, top);
  // The right wall has a window: z from -212 to -66, y from 40 to 190.
  wall(side, LEFTWARD, right, (front - 66) / 2, front + 66, FLOOR, top);
  wall(side, LEFTWARD, right, (back - 212) / 2, -212 - back, FLOOR, top);
  wall(side, LEFTWARD, right, -139, 146, FLOOR, 40);
  wall(side, LEFTWARD, right, -139, 146, 190, top);
  picture(sunnyDay(), right + 40, 120, -139, 250, 250, LEFTWARD, 0, true);
  const frame = new THREE.MeshLambertMaterial({ color: '#fdf8ee' });
  boxes(frame, [[right - 2, 115, -62, 8, 164, 9], [right - 2, 115, -216, 8, 164, 9], [right - 2, 194, -139, 8, 9, 160], [right - 6, 35, -139, 16, 9, 172], [right, 115, -139, 6, 150, 6], [right, 130, -139, 6, 4, 146]], false);
  const cloth = new THREE.MeshLambertMaterial({ color: '#ffcf5a', side: THREE.DoubleSide });
  for (const z of [-54, -222]) {
    const geometry = new THREE.PlaneGeometry(46, 190, 46, 1);
    const place = geometry.getAttribute('position');
    for (let i = 0; i < place.count; i++) place.setZ(i, Math.sin(place.getX(i) * 0.95) * 4);
    geometry.computeVertexNormals();
    const curtain = add(new THREE.Mesh(geometry, cloth));
    curtain.rotation.y = LEFTWARD;
    curtain.position.set(right - 13, 118, z);
  }
  boxes(new THREE.MeshLambertMaterial({ color: '#8a4b24' }), [[right - 12, 214, -138, 5, 5, 236]], false);
  const maps = new Map<Drawing, THREE.Texture>();
  const paint = (name: Drawing): THREE.Texture => maps.get(name) ?? (maps.set(name, drawing(name)), maps.get(name) as THREE.Texture);
  for (const [name, x, y, w, tilt] of PICTURES) picture(paint(name), x, y, back + 1, w, w * 0.75, 0, (tilt * Math.PI) / 180);
  for (const [name, z, y, w, tilt] of [['timetable', 8, 128, 84, 0], ['rocket', 88, 146, 54, 5], ['house', 96, 92, 54, -4], ['car', 158, 122, 58, 3]] as const) picture(paint(name), right - 1, y, z, w, w * 0.75, LEFTWARD, (tilt * Math.PI) / 180);
  const far = (x: number, z: number, long: number, turn: number): void => {
    const view = farRoom();
    view.repeat.x = Math.round(long / 880);
    picture(view, x, FLOOR + tall / 2, z, long, tall, turn, 0, true);
  };
  far((left + right) / 2, front, right - left, Math.PI);
  far(left, (front + back) / 2, front - back, Math.PI / 2);
  board(left, right, back, front, FLOOR, new THREE.MeshLambertMaterial({ map: deskWood('#e6c596', '#c99a68') }), 260);
  boxes(new THREE.MeshLambertMaterial({ color: '#5fb7a8' }), [[-60, FLOOR + 2, 860, 720, 4, 320]], false);
}

/** Puddle of ink under the second jump, with a few drops around. */
function buildInk(): void {
  const ink = wetInk();
  const blot = (x: number, z: number, rx: number, rz: number, wild: number): void => {
    const outline = new THREE.Shape();
    for (let i = 0; i <= 90; i++) {
      const t = (i / 90) * Math.PI * 2;
      const r = 1 + wild * (0.16 * Math.sin(3 * t + 1) + 0.1 * Math.sin(5 * t) + 0.06 * Math.sin(9 * t + 2));
      if (i) outline.lineTo(Math.cos(t) * rx * r, Math.sin(t) * rz * r);
      else outline.moveTo(Math.cos(t) * rx * r, Math.sin(t) * rz * r);
    }
    const mesh = add(new THREE.Mesh(new THREE.ShapeGeometry(outline, 1).rotateX(-Math.PI / 2), ink));
    mesh.position.set(x, TOP + 0.06, z);
    mesh.receiveShadow = true;
  };
  blot(30, 118, 21, 38, 1);
  for (const [x, z, r] of [[62, 170, 4], [4, 168, 3], [12, 74, 2.6]] as const) blot(x, z, r, r * 1.2, 0.3);
}

export function buildRoom(): void {
  buildDesk();
  buildDrawer();
  buildWalls();
  buildInk();
}
