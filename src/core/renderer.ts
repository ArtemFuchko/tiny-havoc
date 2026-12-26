import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { el } from '../ui/dom';
import { touchMode } from './input';

const SUN_OFFSET = new THREE.Vector3(-42, 62, 34);

export const scene = new THREE.Scene();
const fog = new THREE.Fog('#a9cfe0', 90, 430);
scene.fog = fog;

export const camera = new THREE.PerspectiveCamera(56, 1, 0.3, 2400);

export const renderer = new THREE.WebGLRenderer({ canvas: el<HTMLCanvasElement>('#game'), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; // keeps toy colours saturated
renderer.toneMappingExposure = 1.05;

// Soft studio reflections, used by the cars only.
const pmrem = new THREE.PMREMGenerator(renderer);
export const reflections = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
pmrem.dispose();

const ambient = new THREE.HemisphereLight('#d9ecff', '#77704f', 1.5);
scene.add(ambient);
const sun = new THREE.DirectionalLight('#ffe9c4', 3);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 2048).multiplyScalar(touchMode ? 1 : 2);
sun.shadow.normalBias = 0.04;
scene.add(sun, sun.target);

/** Light and air of a map. */
export interface Mood { haze: string; near: number; far: number; sky: string; ground: string; ambient: number; sun: string; power: number }
export function setMood({ haze, near, far, sky, ground, ambient: soft, sun: color, power }: Mood): void {
  fog.color.set(haze);
  Object.assign(fog, { near, far });
  scene.background = new THREE.Color(haze);
  ambient.color.set(sky);
  ambient.groundColor.set(ground);
  ambient.intensity = soft;
  sun.color.set(color);
  sun.intensity = power;
}

/** On the way from one light to another, `k` 0 to 1. */
export function blendMood(a: Mood, b: Mood, k: number): void {
  const mix = (from: number, to: number): number => from + (to - from) * k;
  const between = (color: THREE.Color, from: string, to: string): THREE.Color => color.set(from).lerp(far.set(to), k);
  between(fog.color, a.haze, b.haze);
  Object.assign(fog, { near: mix(a.near, b.near), far: mix(a.far, b.far) });
  (scene.background as THREE.Color).copy(fog.color);
  between(ambient.color, a.sky, b.sky);
  between(ambient.groundColor, a.ground, b.ground);
  between(sun.color, a.sun, b.sun);
  [ambient.intensity, sun.intensity] = [mix(a.ambient, b.ambient), mix(a.power, b.power)];
}
const far = new THREE.Color();

/** Darker inside tunnels: `k` 0 is the light of the map, 1 as dark as it gets. */
export function shade(mood: Mood, k: number): void {
  ambient.intensity = mood.ambient * (1 - 0.62 * k);
  sun.intensity = mood.power * (1 - 0.75 * k);
  fog.color.set(mood.haze).multiplyScalar(1 - 0.8 * k);
}

// The shadow box is long and lies along the view: far ahead, so shadows are there before the car comes, and only a little behind.
const [SIDE, LONG] = [52, 100]; // metres from its middle to the sides and to the ends
const LEAD = 78; // its middle is this far in front of the car
const TURN = Math.PI / 12; // it turns in steps, between them every shadow stands still
const AWAY = 240; // of the sun from its middle
const SUN = SUN_OFFSET.clone().normalize();
const [look, right, up, middle] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
let turn = 0;

function boxShadows(side: number, long: number, far: number, bias: number): void {
  const { shadow } = sun;
  shadow.bias = bias;
  Object.assign(shadow.camera, { left: -side, right: side, top: long, bottom: -long, near: 1, far });
  shadow.camera.updateProjectionMatrix();
}
const boxAhead = (): void => boxShadows(SIDE, LONG, 440, -0.00026);
boxAhead();

/** Moves the box in whole points of the shadow picture, otherwise the edges of shadows crawl. */
function snap(axis: THREE.Vector3, size: number): void {
  const at = middle.dot(axis);
  middle.addScaledVector(axis, Math.round(at / size) * size - at);
}

/** Shadows around a car and in front of the camera, which has to be in its place already. */
export function aimSun(x: number, z: number, y = 0): void {
  camera.getWorldDirection(look);
  const now = Math.atan2(look.z, look.x);
  if (Math.abs(Math.atan2(Math.sin(now - turn), Math.cos(now - turn))) > TURN * 0.7) turn = Math.round(now / TURN) * TURN;
  sun.shadow.camera.up.set(Math.cos(turn), 0, Math.sin(turn));
  middle.set(x, y, z).addScaledVector(sun.shadow.camera.up, LEAD);
  right.crossVectors(sun.shadow.camera.up, SUN).normalize();
  up.crossVectors(SUN, right);
  snap(right, (2 * SIDE) / sun.shadow.mapSize.x);
  snap(up, (2 * LONG) / sun.shadow.mapSize.y);
  sun.target.position.copy(middle);
  sun.position.copy(middle).addScaledVector(SUN, AWAY);
}

let haze: { near: number; far: number } | null = null; // of the map, while nothing is hidden by it

/** Bird's eye view: no haze, and shadows over the whole picture. They are drawn again only when this is called. */
export function clearAir(x: number, z: number, reach: number): void {
  haze ??= { near: fog.near, far: fog.far };
  Object.assign(fog, { near: 9000, far: 9999 });
  boxShadows(reach, reach, reach * 4, -0.0006);
  sun.shadow.camera.up.set(0, 1, 0);
  sun.target.position.set(x, 0, z);
  sun.position.copy(SUN_OFFSET).setLength(reach * 2).add(sun.target.position);
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
}
export function endClearAir(): void {
  if (!haze) return;
  Object.assign(fog, haze);
  haze = null;
  boxAhead();
  renderer.shadowMap.autoUpdate = true;
}

export function setShadows(on: boolean): void {
  sun.castShadow = on;
}

/** Size of the picture on the page. The window size is not the same thing: phones with a notch report it without the area beside the notch. */
export const view = { width: 1, height: 1 };

export function resize(): void {
  const { clientWidth, clientHeight } = renderer.domElement;
  Object.assign(view, { width: clientWidth || innerWidth, height: clientHeight || innerHeight });
  renderer.setSize(view.width, view.height, false);
  camera.aspect = view.width / view.height;
  camera.updateProjectionMatrix();
}

export function render(): void {
  renderer.render(scene, camera);
}
