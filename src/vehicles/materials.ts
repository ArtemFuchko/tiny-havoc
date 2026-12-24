import * as THREE from 'three';
import { reflections } from '../core/renderer';
import { contactTexture } from '../maps/textures';
import { metalGrain, plasticGrain } from './paintwork';

export const standard = (color: string, roughness: number, metalness = 0, shine = 0.5): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, envMap: reflections, envMapIntensity: shine });
export const lacquer = (extra: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ roughness: 0.34, envMap: reflections, envMapIntensity: 0.55, ...extra });
export const lamp = (color: string, power: number): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: power, roughness: 0.3 });

export function textured(material: THREE.MeshStandardMaterial, map: THREE.Texture): THREE.MeshStandardMaterial {
  material.map = map;
  return material;
}

/** Materials every car uses. */
export const SHARED = {
  glass: standard('#1a1f2b', 0.12, 0.2, 0.9),
  trim: textured(standard('#34343d', 0.62), plasticGrain),
  chrome: textured(standard('#d2d5dd', 0.3, 0.85, 0.9), metalGrain),
  taillight: lamp('#ff2318', 0.9),
  rubber: textured(standard('#2c2b32', 0.85, 0, 0.25), plasticGrain),
  rim: textured(standard('#686672', 0.45, 0.5, 0.7), metalGrain),
  shadow: new THREE.MeshBasicMaterial({ map: contactTexture(), transparent: true, opacity: 0.6, depthWrite: false }),
};
