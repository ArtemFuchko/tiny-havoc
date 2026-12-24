import * as THREE from 'three';
import { reflections } from '../core/renderer';
import { contactTexture } from '../maps/textures';

export const standard = (color: string, roughness: number, metalness = 0, shine = 0.5): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, envMap: reflections, envMapIntensity: shine });
export const lacquer = (extra: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ roughness: 0.34, envMap: reflections, envMapIntensity: 0.55, ...extra });
export const lamp = (color: string, power: number): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: power, roughness: 0.3 });

/** Materials every car uses. */
export const SHARED = {
  glass: standard('#1a1f2b', 0.12, 0.2, 0.9),
  trim: standard('#2b2b33', 0.62),
  chrome: standard('#c3c6cf', 0.28, 0.85, 0.9),
  taillight: lamp('#ff2318', 0.9),
  rubber: standard('#24232a', 0.85, 0, 0.25),
  rim: standard('#55535e', 0.45, 0.5, 0.7),
  shadow: new THREE.MeshBasicMaterial({ map: contactTexture(), transparent: true, opacity: 0.6, depthWrite: false }),
};
