import * as THREE from 'three';
import { put, spot, type Props } from '../maps/kit';
import { empty, within } from '../maps/world';
import { LIFT, lotOf } from './layout';
import { SIZE, fits, frontOf, liftOf, stretchOf, type Ground, type Placed } from './places';
import { groundOf } from './plots';
import { thingOf } from './things';

// What the player sees while a thing is in the hand: the thing itself, the ground it takes and, in green, where it could stand.
export const hand = new THREE.Group();
const field = new THREE.Group();
hand.add(field);
const carried = new THREE.Group();
hand.add(carried);

// ---------- where it may stand ----------
const FINE = 2; // points of the picture in a metre
const BORDER = 1; // metre around the plot, for the line of the fence
const picture = new THREE.CanvasTexture(document.createElement('canvas'));
picture.magFilter = THREE.LinearFilter;
const glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: picture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
glow.renderOrder = 2;
glow.visible = false;
let drawnFor = '';

/** Paints every half metre where the middle of a small thing with the same rule could be. */
function paintGlow(car: string, placed: Placed, index: number, ground: Ground): void {
  const key = [car, placed.id, index, ground.land, ground.things.length].join();
  if (key === drawnFor) return;
  drawnFor = key;
  const rule = thingOf(placed.id)?.rule;
  const [wide, deep] = [SIZE.x + 2 * BORDER, SIZE.z / 2 + frontOf(ground.land) + 2 * BORDER];
  const canvas = Object.assign(document.createElement('canvas'), { width: wide * FINE, height: deep * FINE });
  const c = canvas.getContext('2d') as CanvasRenderingContext2D;
  const front = frontOf(ground.land);
  for (let i = 0; i < canvas.width; i++) for (let k = 0; k < canvas.height; k++) {
    const [x, z] = [(i + 0.5) / FINE - SIZE.x / 2 - BORDER, (k + 0.5) / FINE - SIZE.z / 2 - BORDER];
    const out = Math.max(Math.abs(x) - SIZE.x / 2, z - front, -z - SIZE.z / 2); // metres outside of the fence
    const line = Math.abs(out) < 0.5;
    const gap = line && x > 8 && z > -5.9 && z < -1.9;
    const good = gap ? rule?.drive : line && (rule?.fence || rule?.post) ? true : out < 0 && rule?.ground && fits(ground, { id: 'roadcone', x, z, turn: 0 }, index);
    if (!good) continue;
    c.fillStyle = line ? 'rgba(150,255,90,.8)' : 'rgba(150,255,90,.34)';
    c.fillRect(i, k, 1, 1);
  }
  picture.image = canvas;
  picture.dispose(); // its size may have changed
  picture.needsUpdate = true;
  const { x, z } = lotOf(car);
  glow.scale.set(wide, 1, deep);
  glow.position.set(x, LIFT + 0.05, z + (front - SIZE.z / 2) / 2);
}

/** Shows the thing in the hand with the ground it needs: green when it fits. */
export function holdUp(town: THREE.Object3D, props: Props | null, car: string, placed: Placed | null, index = -1, good = true): void {
  if (!glow.parent) town.add(glow);
  empty(carried);
  empty(field);
  glow.visible = !!placed;
  if (!placed) return void (drawnFor = '');
  const thing = thingOf(placed.id);
  if (!props?.has(placed.id) || !thing) return;
  const ground = groundOf(car);
  paintGlow(car, placed, index, ground);
  const [l, r, b, f] = thing.foot;
  const lift = liftOf(placed, ground.stage);
  const wide = stretchOf(placed);
  within(carried, () => put(props, placed.id, [{ ...spot(0, lift + 0.12, 0, thing.size), wide }]));
  const mark = new THREE.Mesh(new THREE.PlaneGeometry(r - l + 0.3, (f - b) * wide + 0.3).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: good ? '#e8ff5a' : '#ff3a2a', transparent: true, opacity: 0.7, depthWrite: false }));
  mark.position.set((l + r) / 2, 0.09, ((b + f) / 2) * wide);
  mark.renderOrder = 3;
  field.add(mark);
  const lot = lotOf(car);
  hand.position.set(lot.x + placed.x, LIFT + 0.02, lot.z + placed.z);
  hand.rotation.y = (placed.turn * Math.PI) / 2;
}
