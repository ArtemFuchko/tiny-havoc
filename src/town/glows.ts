import * as THREE from 'three';
import type { Place, PropName } from '../maps/kit';
import { canvasTexture } from '../maps/textures';
import { LIFT } from './layout';

// Warm light on the snow under every lamp and around every fire, one draw call for all of them. Only the winter town has an evening.
const MOST = 160;
/** Metres that a thing lights up around itself, and its colour. */
const LIGHTS: Partial<Record<PropName, readonly [round: number, color: string]>> = {
  xlamp: [6.5, '#ffb45a'], streetlamp: [6.5, '#ffb45a'], y_gearlamp: [6, '#ffb45a'], xtree: [9, '#ffc26a'], w_fire: [7.5, '#ff8a3a'], t_fire: [6, '#ff8a3a'], r_fire: [7, '#ff8a3a'], w_candle: [3.6, '#ffb45a'], w_lights: [4.6, '#ffc26a'], partylights: [4.6, '#ffc26a'], w_arch: [4.6, '#ffc26a'],
  cabin: [9, '#ffa548'], chalet: [10, '#ffa548'], cottage: [8, '#ffa548'], bakery: [8, '#ffa548'], n_lamp: [6, '#b46aff'], n_bolt: [6, '#b46aff'], n_disco: [7, '#ff6ad8'], i_rink: [8, '#a45cff'], i_flake: [7, '#4fd0ff'], i_stove: [6, '#ff9a3a'], i_igloo: [6, '#ff9ad0'], i_sauna: [7, '#ffa548'], i_station: [6, '#ffa548'], i_cave: [5, '#ffc040'], c_carousel: [6, '#ffb0d8'],
};
const soft = canvasTexture(128, 128, (c, w, h) => {
  const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  for (const [at, much] of [[0, 0.95], [0.25, 0.6], [0.55, 0.22], [1, 0]] as const) g.addColorStop(at, `rgba(255,255,255,${much})`);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
});
export const glows = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: soft, transparent: true, opacity: 0.5, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -3 }), MOST);
glows.frustumCulled = false;
glows.count = 0;
glows.renderOrder = 1;

const [matrix, at, size, flat, color] = [new THREE.Matrix4(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Quaternion(), new THREE.Color()];
/** `lists`: what stands in the town, the nearest to `x`, `z` first when there are too many. */
export function layGlows(lists: readonly ReadonlyMap<PropName, readonly Place[]>[], x: number, z: number): void {
  const all = lists.flatMap((list) => [...list].flatMap(([name, places]) => (LIGHTS[name] ? places.map((place) => ({ place, light: LIGHTS[name] as readonly [number, string] })) : [])));
  all.sort((a, b) => Math.hypot(a.place.x - x, a.place.z - z) - Math.hypot(b.place.x - x, b.place.z - z));
  glows.count = Math.min(MOST, all.length);
  all.slice(0, MOST).forEach(({ place, light: [round, paint] }, i) => {
    glows.setMatrixAt(i, matrix.compose(at.set(place.x, LIFT + 0.1, place.z), flat, size.set(round, 1, round)));
    glows.setColorAt(i, color.set(paint));
  });
  glows.instanceMatrix.needsUpdate = true;
  if (glows.instanceColor) glows.instanceColor.needsUpdate = true;
}
export const noGlows = (): void => void (glows.count = 0);
