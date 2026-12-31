import * as THREE from 'three';
import { loadPicture } from '../core/models';
import { sooner } from '../core/queue';
import { reflections } from '../core/renderer';

// Roads, ground and walls photographed from models by `art/ground`: their paint and, if there is one, their relief. Every picture is asked for once and stays in memory.
export interface Finish { roughness?: number; metalness?: number; relief?: number; shine?: number; glow?: number; color?: string; side?: THREE.Side; repeat?: readonly [u: number, v: number] }

const pictures = new Map<string, Promise<THREE.Texture>>();
const looks = new Map<string, THREE.MeshStandardMaterial>();
const coming = new Set<Promise<unknown>>();

function picture(file: string, isColor: boolean): Promise<THREE.Texture> {
  sooner(`surfaces/${file}`);
  const known = pictures.get(file) ?? loadPicture(`surfaces/${file}`, isColor).then((texture) => {
    texture.flipY = true; // v goes up, along the road
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.needsUpdate = true;
    return texture;
  });
  pictures.set(file, known);
  known.catch(() => pictures.delete(file));
  return known;
}

/** Resolves when all surfaces that were asked for have arrived. */
export const groundReady = (): Promise<unknown> => Promise.all(coming);

/** The material is there at once, its pictures follow. `relief` 0 does without the second picture. */
export function ground(name: string, finish: Finish = {}): THREE.MeshStandardMaterial {
  const key = name + JSON.stringify(finish);
  const known = looks.get(key);
  if (known) return known;
  const { roughness = 0.8, metalness = 0, relief = 1, shine = 0, glow = 0, color = '#ffffff', side = THREE.FrontSide, repeat } = finish;
  const look = new THREE.MeshStandardMaterial({ color, roughness, metalness, side });
  if (shine) Object.assign(look, { envMap: reflections, envMapIntensity: shine });
  look.userData.shared = true;
  looks.set(key, look);
  const own = (texture: THREE.Texture): THREE.Texture => {
    if (!repeat) return texture;
    const copy = texture.clone();
    copy.repeat.set(...repeat);
    return copy;
  };
  const files: Promise<unknown>[] = [picture(`${name}_color`, true).then((map) => {
    look.map = own(map);
    if (glow) Object.assign(look, { emissiveMap: look.map, emissiveIntensity: glow, emissive: new THREE.Color('#ffffff') });
  })];
  if (relief) files.push(picture(`${name}_normal`, false).then((map) => {
    look.normalScale.setScalar(relief);
    return (look.normalMap = own(map));
  }));
  const all = Promise.all(files).then(() => {
    look.needsUpdate = true;
    coming.delete(all);
  });
  coming.add(all);
  all.catch(() => [coming.delete(all), looks.delete(key)]);
  return look;
}
