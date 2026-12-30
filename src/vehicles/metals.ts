import * as THREE from 'three';
import type { Metal } from '../career/hall';
import type { CarKit } from './library';

// A whole car cast in one material: the statues of the hall, and the figures of snow, cement or moss that stand there before them. The painted lines, edges and shadows of the car stay, only the colour becomes one.
export type Cast = Metal | 'snow' | 'cement' | 'moss';
/** `tint`: what the dark places of a metal are multiplied by. They are never grey: orange in gold, blue in silver, red in bronze. */
/** `top`: what lies on everything that looks up. */
interface Look { color: string; deep: string; rough: number; metal: number; shine: number; grain?: number; clumps?: number; top?: string; tint?: readonly [number, number, number] }
const LOOKS: Record<Cast, Look> = {
  snow: { color: '#d3e2fb', deep: '#5a80cc', rough: 0.95, metal: 0, shine: 0.25, clumps: 0.1, top: '#ffffff', tint: [0.7, 0.84, 1.1] },
  cement: { color: '#a2a8bc', deep: '#4c5068', rough: 0.95, metal: 0, shine: 0.2, clumps: 0.14, top: '#d3d8e6' },
  moss: { color: '#6f7a54', deep: '#2f3a28', rough: 1, metal: 0, shine: 0.1, clumps: 0.22, top: '#86c23a' },
  wood: { color: '#dfa765', deep: '#6e3f1c', rough: 0.65, metal: 0, shine: 0.45, grain: 1.2 },
  bronze: { color: '#d0783e', deep: '#5a240e', rough: 0.34, metal: 1, shine: 1, tint: [1, 0.78, 0.72] },
  silver: { color: '#f2f6ff', deep: '#8c98b4', rough: 0.25, metal: 1, shine: 1.35, tint: [0.8, 0.9, 1.1] },
  gold: { color: '#ffd34a', deep: '#a05a06', rough: 0.18, metal: 1, shine: 1.1, tint: [1, 0.7, 0.3] },
};
const LUMA = 'vec3(0.2126, 0.7152, 0.0722)';

/** The skin of a statue. `usual` is the factory colour, against which light and dark places are measured; `mirror` is what the metal sees. */
export function castIn(kit: CarKit, cast: Cast, usual: string, mirror: THREE.Texture): THREE.MeshStandardMaterial {
  const { color, deep, rough, metal, shine, grain = 0, clumps = 0, top, tint = [1, 1, 1] } = LOOKS[cast];
  const material = new THREE.MeshStandardMaterial({ map: kit.color, roughness: rough, metalness: metal, envMap: mirror, envMapIntensity: shine });
  const { r, g, b } = new THREE.Color(usual);
  const light = Math.max(0.06, r * 0.2126 + g * 0.7152 + b * 0.0722);
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { alloy: { value: new THREE.Color(color) }, deep: { value: new THREE.Color(deep) }, usual: { value: light }, grain: { value: grain }, clumps: { value: clumps }, top: { value: new THREE.Color(top ?? color) }, lies: { value: top ? 1 : 0 }, tint: { value: tint } });
    shader.vertexShader = `varying vec3 vPlace;\n${shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPlace = mat3(modelMatrix) * position;')}`;
    shader.fragmentShader = `uniform vec3 alloy;\nuniform vec3 deep;\nuniform float usual;\nuniform float grain;\nuniform float clumps;\nuniform vec3 top;\nuniform float lies;\nuniform vec3 tint;\nvarying vec3 vPlace;\n${shader.fragmentShader.replace('#include <map_fragment>', `
#include <map_fragment>
{
  float now = dot(sampledDiffuseColor.rgb, ${LUMA});
  float k = smoothstep(0.02, 1.0, clamp(now / usual, 0.0, 1.0) * 0.55 + min(now * 1.6, 0.55));
  vec3 tone = mix(deep, alloy, 0.18 + 0.82 * k);
  float ring = vPlace.y * 13.0 + sin(vPlace.x * 1.9) * 1.3 + sin(vPlace.z * 3.1 + vPlace.x) * 0.9;
  float line = smoothstep(0.55, 0.95, sin(ring * 2.6) * 0.5 + 0.5);
  tone *= 1.0 - grain * 0.34 * line;
  tone *= 1.0 + grain * 0.10 * sin(ring * 0.7 + 1.0);
  vec3 q = vPlace * 7.0;
  tone *= 1.0 + clumps * (sin(q.x + sin(q.y * 1.7) * 1.4) * sin(q.y * 1.3 + sin(q.z * 1.9)) * sin(q.z * 1.1 + q.x * 0.6) + 0.5 * sin(q.x * 3.1 + q.y * 2.3) * sin(q.z * 3.7 - q.y));
  float skyward = dot(normalize(vNormal), (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
  tone = mix(tone, top * (0.75 + 0.25 * k), lies * smoothstep(0.42, 0.78, skyward + clumps * sin(q.x * 1.7) * sin(q.z * 1.9)));
  diffuseColor.rgb = tone;
}`).replace('#include <opaque_fragment>', `
outgoingLight *= mix(tint, vec3(1.0), smoothstep(0.05, 0.70, max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b))));
#include <opaque_fragment>`)}`;
  };
  material.customProgramCacheKey = () => 'statue';
  return material;
}
