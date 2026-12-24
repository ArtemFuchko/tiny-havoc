import * as THREE from 'three';
import { el } from '../ui/dom';

const SKY = '#a9c5c6';
const SUN_OFFSET = new THREE.Vector3(-35, 65, 28);

export const scene = new THREE.Scene();
scene.background = new THREE.Color(SKY);
scene.fog = new THREE.Fog(SKY, 100, 260);

export const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 500);

export const renderer = new THREE.WebGLRenderer({ canvas: el<HTMLCanvasElement>('#game'), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

scene.add(new THREE.HemisphereLight('#e9f4f2', '#59634a', 2.1));
const sun = new THREE.DirectionalLight('#fff0d6', 3.2);
sun.castShadow = true;
sun.shadow.mapSize.setScalar(matchMedia('(pointer: coarse)').matches ? 1024 : 2048);
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.03;
Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 180 });
scene.add(sun, sun.target);

/** The shadow box follows the action, so shadows stay sharp on a long track. */
export function aimSun(x: number, z: number): void {
  sun.target.position.set(x, 0, z);
  sun.position.set(x, 0, z).add(SUN_OFFSET);
}
aimSun(0, 0);

export function resize(): void {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}

export function render(): void {
  renderer.render(scene, camera);
}
