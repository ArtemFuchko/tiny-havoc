import * as THREE from 'three';
import { renderer } from '../../core/renderer';
import { state } from '../../core/state';
import { loadProps, put, type PropName, type Props } from '../../maps/kit';
import { empty, within } from '../../maps/world';
import { FRAMES, type Frame } from './layouts';
import { drawLight, paintLight } from './light';
import { isGone, lampOf, pose, shakeOf } from './moves';
import { HIGH, spotsOf, type Spot } from './places';

// The whole screen shows that the super is ready, every car in its own way: real models stand around the picture, a lamp runs around them.
const LINE = 0.045; // the ink line around every part
const ROUND = 2.8; // seconds for the lamp to run around once
interface Kind { spots: Spot[]; meshes: { mesh: THREE.InstancedMesh; own: THREE.Matrix4 }[] }

const scene = new THREE.Scene();
const parts = new THREE.Group();
const key = new THREE.DirectionalLight('#fff4e0', 2.1);
key.position.set(-5, 9, 9);
const lamp = new THREE.PointLight('#ffffff', 34, 9, 1.4);
scene.add(parts, lamp, key, new THREE.HemisphereLight('#ffffff', '#8d84b0', 1.25));
const camera = new THREE.OrthographicCamera(-1, 1, HIGH / 2, -HIGH / 2, 0.1, 60);
camera.position.z = 30;
/** The models look along +x, the player looks at the screen. */
const FACE = new THREE.Matrix4().makeRotationY(-Math.PI / 2);
const ink = new THREE.ShaderMaterial({
  uniforms: { ink: { value: new THREE.Color('#221c26') } },
  vertexShader: `void main() {
    vec4 at = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
    vec2 out_ = (mat3(modelViewMatrix) * mat3(instanceMatrix) * normal).xy;
    at.xy += normalize(out_ + 1e-5) * ${LINE};
    gl_Position = projectionMatrix * at;
  }`,
  fragmentShader: 'uniform vec3 ink; void main() { gl_FragColor = vec4(ink, 1.0);\n#include <colorspace_fragment>\n}',
  side: THREE.BackSide,
});
const shining = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: THREE.DoubleSide });
const calm = matchMedia('(prefers-reduced-motion: reduce)');

let wanted = '';
let frame: Frame | null = null;
let props: Props | null = null;
let kinds: Kind[] = [];
let aspect = 0;
let [time, age, gone] = [0, 0, Infinity]; // of the light and the parts, since the super is ready, since it was used

/** Asks for the models of this car before the race. */
export function prepareCharge(car: string): void {
  if (car === wanted) return;
  [wanted, frame, aspect] = [car, null, 0];
  const next = FRAMES[car];
  if (!next) return;
  void loadProps([next.set]).then((loaded) => {
    if (car === wanted) [frame, props] = [next, loaded];
  });
}

/** Puts the parts around a screen of this shape. */
function build(now: Frame, models: Props): void {
  empty(parts);
  paintLight(now.light);
  lamp.color.set(now.light[1]);
  const things = new Map<PropName, Spot[]>();
  for (const spot of spotsOf(now, aspect)) things.set(spot.thing, [...(things.get(spot.thing) ?? []), spot]);
  kinds = [...things].map(([thing, spots]) => ({ spots, meshes: within(parts, () => put(models, thing, spots.map(() => FACE))).flatMap((mesh) => {
    const own = new THREE.Matrix4();
    mesh.getMatrixAt(0, own);
    mesh.frustumCulled = false;
    const glows = mesh.userData.glows as boolean;
    if (glows) {
      mesh.material = shining;
      return [{ mesh, own }]; // light has no ink line
    }
    const paint = mesh.material as THREE.MeshStandardMaterial;
    if (now.burns) Object.assign(paint, { color: new THREE.Color('#b8b8b8'), emissive: new THREE.Color('#ffffff'), emissiveMap: paint.map, emissiveIntensity: 0.3 });
    const line = new THREE.InstancedMesh(mesh.geometry as THREE.BufferGeometry, ink, spots.length);
    line.instanceMatrix = mesh.instanceMatrix; // it goes wherever its part goes
    line.frustumCulled = false;
    line.userData.shared = true;
    parts.add(line);
    return [{ mesh, own }];
  }) }));
}

/** Where the lamp is: it runs around just inside the edges. */
function moveLamp(): void {
  const [w, h] = [(HIGH * aspect) / 2 - 1, HIGH / 2 - 1];
  const a = (time / ROUND) * Math.PI * 2;
  const far = Math.min(w / Math.max(1e-3, Math.abs(Math.cos(a))), h / Math.max(1e-3, Math.abs(Math.sin(a))));
  lamp.position.set(Math.cos(a) * far, Math.sin(a) * far, 3.2);
}

const matrix = new THREE.Matrix4();
const size = new THREE.Vector2();

/** Call it after the picture of the race: the frame stands on top of it. */
export function drawCharge(dt: number): void {
  const { player } = state;
  const ready = !!player && state.running && player.superMeter >= 1 && player.confused <= 0 && !player.finished; // charmed: the hearts have its place
  if (ready && gone > 0) [age, gone] = [0, 0];
  if (!ready) gone += dt;
  if (!frame || !props || isGone(gone)) return;
  renderer.getDrawingBufferSize(size);
  if (Math.abs(size.x / size.y - aspect) > 0.01) {
    aspect = size.x / size.y;
    build(frame, props);
  }
  time += dt;
  age = calm.matches ? 9 : age + dt;
  const moving = calm.matches ? 0 : time;
  for (const { spots, meshes } of kinds) {
    spots.forEach((spot, i) => {
      pose(matrix, spot, frame as Frame, age, gone, moving);
      for (const { mesh, own } of meshes) mesh.setMatrixAt(i, own.clone().premultiply(matrix));
    });
    for (const { mesh } of meshes) mesh.instanceMatrix.needsUpdate = true;
  }
  shining.color.setScalar(lampOf(frame, age, moving));
  moveLamp();
  const shake = calm.matches ? 0 : shakeOf(frame, age);
  Object.assign(camera, { left: (-HIGH * aspect) / 2, right: (HIGH * aspect) / 2 });
  camera.position.set(Math.sin(time * 97) * shake, Math.cos(time * 83) * shake, 30);
  camera.updateProjectionMatrix();

  renderer.autoClear = false;
  drawLight(aspect, moving, age, Math.min(1, age * 5) * (gone > 0 ? Math.max(0, 1 - gone * 3) : 1));
  renderer.clearDepth();
  renderer.render(scene, camera);
  renderer.autoClear = true;
}
