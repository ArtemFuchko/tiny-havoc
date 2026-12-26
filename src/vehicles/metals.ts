import * as THREE from 'three';
import { reflections } from '../core/renderer';
import type { Metal } from '../career/hall';
import type { CarKit } from './library';

// A whole car cast in one material: the statues of the hall. The painted lines, edges and shadows of the car stay, only the colour becomes one.
interface Look { color: string; deep: string; rough: number; metal: number; grain: number }
const LOOKS: Record<Metal, Look> = {
  wood: { color: '#dfa768', deep: '#7c461c', rough: 0.72, metal: 0, grain: 1 },
  bronze: { color: '#c4602c', deep: '#3a1408', rough: 0.3, metal: 0.8, grain: 0 },
  silver: { color: '#e6ecf8', deep: '#4c5468', rough: 0.24, metal: 0.85, grain: 0 },
  gold: { color: '#ffc02a', deep: '#8a4604', rough: 0.2, metal: 0.8, grain: 0 },
};
const LUMA = 'vec3(0.2126, 0.7152, 0.0722)';

/** The skin of a statue. `usual` is the factory colour, against which light and dark places are measured. */
export function castIn(kit: CarKit, metal: Metal, usual: string): THREE.MeshStandardMaterial {
  const { color, deep, rough, metal: shine, grain } = LOOKS[metal];
  const material = new THREE.MeshStandardMaterial({ map: kit.color, roughness: rough, metalness: shine, envMap: reflections, envMapIntensity: shine ? 1.15 : 0.5 });
  const { r, g, b } = new THREE.Color(usual);
  const light = Math.max(0.06, r * 0.2126 + g * 0.7152 + b * 0.0722);
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { alloy: { value: new THREE.Color(color) }, deep: { value: new THREE.Color(deep) }, usual: { value: light }, grain: { value: grain } });
    shader.vertexShader = `varying vec3 vPlace;\n${shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPlace = position;')}`;
    shader.fragmentShader = `uniform vec3 alloy;\nuniform vec3 deep;\nuniform float usual;\nuniform float grain;\nvarying vec3 vPlace;\n${shader.fragmentShader.replace('#include <map_fragment>', `
#include <map_fragment>
{
  float now = dot(sampledDiffuseColor.rgb, ${LUMA});
  float k = smoothstep(0.02, 1.0, clamp(now / usual, 0.0, 1.0) * 0.55 + min(now * 1.6, 0.55));
  vec3 tone = mix(deep, alloy, 0.18 + 0.82 * k);
  float ring = vPlace.y * 13.0 + sin(vPlace.x * 1.9) * 1.3 + sin(vPlace.z * 3.1 + vPlace.x) * 0.9;
  float line = smoothstep(0.55, 0.95, sin(ring * 2.6) * 0.5 + 0.5);
  tone *= 1.0 - grain * 0.34 * line;
  tone *= 1.0 + grain * 0.10 * sin(ring * 0.7 + 1.0);
  diffuseColor.rgb = tone;
}`)}`;
  };
  material.customProgramCacheKey = () => 'statue';
  return material;
}
