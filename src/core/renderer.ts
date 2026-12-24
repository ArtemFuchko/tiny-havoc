import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { el } from '../ui/dom';
import { touchMode } from './input';

const HAZE = '#a9cfe0';
const SUN_OFFSET = new THREE.Vector3(-42, 62, 34);

export const scene = new THREE.Scene();
scene.fog = new THREE.Fog(HAZE, 90, 430);

export const camera = new THREE.PerspectiveCamera(56, 1, 0.3, 900);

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

scene.add(new THREE.HemisphereLight('#d9ecff', '#77704f', 1.5));
const sun = new THREE.DirectionalLight('#ffe9c4', 3);
sun.castShadow = true;
sun.shadow.mapSize.setScalar(touchMode ? 1024 : 2048);
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.04;
Object.assign(sun.shadow.camera, { left: -46, right: 46, top: 46, bottom: -46, near: 1, far: 190 });
scene.add(sun, sun.target);

/** The shadow box follows the action, so shadows stay sharp on a long track. */
export function aimSun(x: number, z: number, y = 0): void {
  sun.target.position.set(x, y, z);
  sun.position.set(x, y, z).add(SUN_OFFSET);
}

export function setShadows(on: boolean): void {
  sun.castShadow = on;
}

export function resize(): void {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}

export function render(): void {
  renderer.render(scene, camera);
}
