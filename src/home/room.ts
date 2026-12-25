import * as THREE from 'three';
import { reflections, type Mood } from '../core/renderer';
import { boxes, halo } from '../maps/pieces';
import { glowTexture } from '../maps/textures';
import { add } from '../maps/world';
import { fadedName, newFloor, newWall, oldFloor, oldWall, outside } from './surfaces';

// The shell of the player's garage: a corner of a toy house, open on the two sides where the camera stands. The car is in the middle at 0, 0.
export const LEFT = -9; // the wall behind the car
export const BACK = -10; // the wall beside it
const [RIGHT, FRONT] = [12.3, 11];
const [LONG, DEEP, HIGH] = [RIGHT - LEFT, FRONT - BACK, 8.5];
const THICK = 0.5;
const WINDOW = { z: 7.7, y: 4.9, w: 4.4, h: 2.9 };

/** Air of the room: gloomy without lamps, and the world outside gets friendlier with every repair. */
export function moodOf(share: number, lamps: boolean): Mood {
  const haze = `#${new THREE.Color('#3a3f58').lerp(new THREE.Color('#4fb2ea'), share).getHexString()}`;
  return lamps
    ? { haze, near: 90, far: 400, sky: '#fff2dc', ground: '#b58f78', ambient: 2.3, sun: '#ffe4b8', power: 2.7 }
    : { haze, near: 90, far: 400, sky: '#b9c6e8', ground: '#5d5a70', ambient: 1.9, sun: '#dbe4ff', power: 1.9 };
}

function flat(w: number, h: number, map: THREE.Texture, place: (mesh: THREE.Mesh) => void, glossy = false): THREE.Mesh {
  const material = glossy ? new THREE.MeshStandardMaterial({ map, roughness: 0.38, envMap: reflections, envMapIntensity: 0.45 }) : new THREE.MeshLambertMaterial({ map });
  const mesh = add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), material));
  mesh.receiveShadow = true;
  place(mesh);
  return mesh;
}
const lieDown = (y: number) => (mesh: THREE.Mesh): void => {
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set((LEFT + RIGHT) / 2, y, (BACK + FRONT) / 2);
};
const behind = (mesh: THREE.Mesh): void => {
  mesh.rotation.y = Math.PI / 2;
  mesh.position.set(LEFT + 0.01, HIGH / 2, (BACK + FRONT) / 2);
};
const beside = (mesh: THREE.Mesh): void => void mesh.position.set((LEFT + RIGHT) / 2, HIGH / 2, BACK + 0.01);

const plain = (color: string, roughness = 0.75): THREE.MeshStandardMaterial => new THREE.MeshStandardMaterial({ color, roughness, envMap: reflections, envMapIntensity: 0.3 });

/** What never changes: the bodies of floor and walls and the beams under the missing roof. */
export function shell(): void {
  const [midX, midZ] = [(LEFT + RIGHT) / 2, (BACK + FRONT) / 2];
  boxes(plain('#54485e'), [
    [midX - THICK / 2, -0.36, midZ - THICK / 2, LONG + THICK, 0.7, DEEP + THICK],
    [LEFT - THICK / 2, HIGH / 2, midZ - THICK / 2, THICK - 0.02, HIGH, DEEP + THICK],
    [midX, HIGH / 2, BACK - THICK / 2, LONG, HIGH, THICK - 0.02],
  ], false);
  const wood = plain('#a8662e');
  boxes(wood, [
    [LEFT - THICK / 2, HIGH + 0.18, midZ - THICK / 2, THICK + 0.3, 0.4, DEEP + THICK + 0.3],
    [midX, HIGH + 0.18, BACK - THICK / 2, LONG + 0.1, 0.4, THICK + 0.3],
    [-4, HIGH - 0.1, BACK + 7.4, 0.42, 0.42, 15],
    [6, HIGH - 0.1, BACK + 3.8, 0.42, 0.42, 7.8],
  ]);
}

export const floors = {
  before: (): void => void flat(LONG, DEEP, oldFloor(LONG, DEEP), lieDown(0)),
  after: (): void => {
    const map = newFloor();
    map.repeat.set(LONG / 3, DEEP / 3);
    flat(LONG, DEEP, map, lieDown(0), true);
  },
};

function frame(color: string, back: THREE.Material): void {
  const { z, y, w, h } = WINDOW;
  const pane = add(new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateY(Math.PI / 2), back));
  pane.position.set(LEFT + 0.06, y, z);
  const x = LEFT + 0.16;
  boxes(plain(color), [
    [x, y + h / 2, z, 0.34, 0.3, w + 0.5], [x, y, z - w / 2, 0.34, h + 0.3, 0.3], [x, y, z + w / 2, 0.34, h + 0.3, 0.3], [x, y, z, 0.24, h, 0.16], [x, y, z, 0.24, 0.16, w],
    [x + 0.14, y - h / 2, z, 0.62, 0.26, w + 0.9],
  ]);
}

export const walls = {
  before: (): void => {
    flat(DEEP, HIGH, oldWall(DEEP, HIGH, 77), behind);
    flat(LONG, HIGH, oldWall(LONG, HIGH, 29), beside);
    frame('#5a4634', new THREE.MeshBasicMaterial({ color: '#2a3350' }));
    const { z, y, w } = WINDOW;
    const boards = boxes(plain('#8a6a48'), [[0, 0, 0, 0.14, 0.62, w + 1.2], [0, 0, 0, 0.14, 0.62, w + 1]], true);
    [[0.7, 0.2], [-0.5, -0.13]].forEach(([up = 0, turn = 0], i) => boards.setMatrixAt(i, new THREE.Matrix4().makeRotationX(turn).setPosition(LEFT + 0.42, y + up, z).multiply(new THREE.Matrix4().makeScale(0.14, 0.62, w + 1 + i * 0.2))));
  },
  after: (): void => {
    for (const [long, place] of [[DEEP, behind], [LONG, beside]] as const) {
      const map = newWall(HIGH);
      map.repeat.set(long / 6, 1);
      flat(long, HIGH, map, place);
    }
    frame('#fff4e0', new THREE.MeshBasicMaterial({ map: outside(), fog: false }));
  },
};

/** The old name on the wall, before the neon sign comes. */
export function oldName(x: number, y: number): void {
  const mesh = add(new THREE.Mesh(new THREE.PlaneGeometry(7.2, 1.8), new THREE.MeshLambertMaterial({ map: fadedName(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })));
  mesh.position.set(x, y, BACK + 0.03);
}

/** A soft patch of light: on the floor under a lamp, or on the wall around the sign. */
function shine(w: number, h: number, color: string, opacity: number, lying: boolean, x: number, y: number, z: number): void {
  const mesh = add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: glowTexture(), color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, polygonOffset: true, polygonOffsetFactor: -3 })));
  if (lying) mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.userData.glows = true;
}
export function lampLight(x: number, y: number, z: number): void {
  halo(x, y, z, 5, '#ffcf80', 0.5);
  shine(8.4, 8.4, '#ffcf80', 0.2, true, x, 0.09, z);
}
export function neonLight(x: number, y: number): void {
  shine(6, 4.4, '#ffe9c8', 0.42, false, x - 2.4, y, BACK + 0.62);
  shine(8.5, 5.4, '#ff9a1c', 0.6, false, x + 1.2, y, BACK + 0.63);
}
