import * as THREE from 'three';
import { reflections } from '../core/renderer';
import { CHROME_PAINT, EMERALD_PAINT, GOLD_PAINT } from '../garage/profile';
import { stickerImage, type StickerId } from '../garage/stickers';
import { contactTexture, glowTexture } from '../maps/textures';
import type { CarKit } from './library';

const LUMA = 'vec3(0.2126, 0.7152, 0.0722)';
/** New paint keeps the painted shadows, light edges and scratches: only the colour under them changes. */
const REPAINT = `
#include <map_fragment>
{
  float paintMask = texture2D(roughnessMap, vRoughnessMapUv).r;
  float was = dot(oldPaint, ${LUMA});
  float now = dot(sampledDiffuseColor.rgb, ${LUMA});
  vec3 shaded = newPaint * min(now / was, 1.0);
  vec3 fresh = mix(shaded, vec3(1.0), clamp(now - was, 0.0, 1.0) * 0.95);
  diffuseColor.rgb = mix(diffuseColor.rgb, fresh, paintMask);
}`;

/** Where the paint is, there is polished metal: hardly rough, and the sky is seen in it. */
const METAL = { '#include <roughnessmap_fragment>': 'roughnessFactor = mix(roughnessFactor, 0.17, texture2D(roughnessMap, vRoughnessMapUv).r);', '#include <metalnessmap_fragment>': 'metalnessFactor = mix(metalnessFactor, 0.82, texture2D(roughnessMap, vRoughnessMapUv).r);' };

/** The painted skin of a car. `paint` replaces the factory colour. */
export function carPaint(kit: CarKit, factory: string, paint?: string): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({
    map: kit.color, roughnessMap: kit.data, metalnessMap: kit.data, roughness: 1, metalness: 1, envMap: reflections, envMapIntensity: 0.55,
  });
  if (!paint) return material;
  const metal = [GOLD_PAINT, CHROME_PAINT, EMERALD_PAINT].includes(paint);
  if (metal) material.envMapIntensity = 1.15;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.oldPaint = { value: new THREE.Color(factory) };
    shader.uniforms.newPaint = { value: new THREE.Color(paint) };
    shader.fragmentShader = `uniform vec3 oldPaint;\nuniform vec3 newPaint;\n${shader.fragmentShader.replace('#include <map_fragment>', REPAINT)}`;
    if (metal) for (const [chunk, more] of Object.entries(METAL)) shader.fragmentShader = shader.fragmentShader.replace(chunk, `${chunk}\n${more}`);
  };
  material.customProgramCacheKey = () => (metal ? 'gilded' : 'repaint');
  return material;
}

/** Lamps, glowing coils and windows: colours are stored in the model. */
export const glowing = new THREE.MeshBasicMaterial({ vertexColors: true });

const decals = new Map<string, THREE.MeshStandardMaterial>();

/** `forward`: the picture looks ahead, so whoever stands in front of the car sees it upright. */
export function stickerMaterial(id: StickerId, forward: boolean): THREE.MeshStandardMaterial {
  const key = `${id}|${forward}`;
  const known = decals.get(key);
  if (known) return known;
  const map = new THREE.CanvasTexture(stickerImage(id));
  map.colorSpace = THREE.SRGBColorSpace;
  map.flipY = false;
  map.anisotropy = 8;
  map.center.set(0.5, 0.5);
  map.rotation = forward ? Math.PI : 0;
  const material = new THREE.MeshStandardMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, roughness: 0.4, envMap: reflections, envMapIntensity: 0.4 });
  decals.set(key, material);
  return material;
}

const ground = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
const shade = new THREE.MeshBasicMaterial({ map: contactTexture(), transparent: true, opacity: 0.7, depthWrite: false });
const neonSpot = glowTexture();
const neons = new Map<string, THREE.MeshBasicMaterial>();

/** Soft dark patch that ties the car to the road. */
export function contactShadow(): THREE.Mesh {
  const mesh = new THREE.Mesh(ground, shade);
  mesh.scale.set(6.4, 1, 4.1);
  mesh.position.y = 0.025;
  return mesh;
}

/** Coloured light on the road under the car. */
export function underglow(color: string): THREE.Mesh {
  const material = neons.get(color) ?? new THREE.MeshBasicMaterial({ map: neonSpot, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  neons.set(color, material);
  const mesh = new THREE.Mesh(ground, material);
  mesh.scale.set(9.5, 1, 6.6);
  mesh.position.y = 0.05;
  return mesh;
}
