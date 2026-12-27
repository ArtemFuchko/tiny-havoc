import * as THREE from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { copyFrame, isSlow } from './lens';
import { PANE } from './paneShader';
import { renderer } from './renderer';
import { KINDS, MOST, wet } from './wet';

// Draws what is on the glass. First all drops go into a small picture as soft balls that melt into each other, one colour channel for each kind;
// then one pass over the screen turns that picture into thick shining stuff that throws a shadow and bends the light behind it.
const ROWS = 288; // of the small picture

const where = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 4), 4).setUsage(THREE.DynamicDrawUsage);
const pull = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 2), 2).setUsage(THREE.DynamicDrawUsage);
const balls = new THREE.InstancedBufferGeometry();
balls.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
balls.setIndex([0, 1, 2, 0, 2, 3]);
balls.setAttribute('where', where);
balls.setAttribute('pull', pull);
const soft = new THREE.ShaderMaterial({
  uniforms: { aspect: { value: 1 } },
  vertexShader: `
    attribute vec4 where;
    attribute vec2 pull;
    uniform float aspect;
    varying vec2 q;
    varying vec4 kind;
    void main() {
      q = position.xy;
      kind = vec4(equal(vec4(where.w), vec4(0.0, 1.0, 2.0, 3.0)));
      float fast = length(pull);
      vec2 along = fast > 0.001 ? pull / fast : vec2(0.0, 1.0);
      vec2 at = where.xy + (vec2(along.y, -along.x) * q.x * (1.0 - min(0.3, fast * 0.25)) + along * q.y * (1.0 + min(0.9, fast * 0.8))) * where.z;
      gl_Position = vec4(at / vec2(aspect, 1.0) * 2.0 - 1.0, 0.0, 1.0);
    }`,
  fragmentShader: `
    varying vec2 q;
    varying vec4 kind;
    void main() {
      float f = max(0.0, 1.0 - dot(q, q));
      gl_FragColor = kind * f * f;
    }`,
  blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor,
  transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
});
const crowd = new THREE.Mesh(balls, soft);
crowd.frustumCulled = false;
const drops = new THREE.Scene().add(crowd);
const eye = new THREE.Camera();
const field = new THREE.WebGLRenderTarget(512, ROWS, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });

const uniforms = {
  field: { value: field.texture }, picture: { value: null as THREE.Texture | null },
  aspect: { value: 1 }, step_: { value: new THREE.Vector2() }, ice: { value: 0 }, wash: { value: 0 }, time: { value: 0 }, see: { value: 1 },
};
const quad = new FullScreenQuad(new THREE.ShaderMaterial({
  uniforms, ...PANE,
  blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
}));
const size = new THREE.Vector2();
const before = new THREE.Color();

/** Ice comes fast, stays a moment and goes back to the edges slowly. */
function iceNow(): number {
  const t = 1 - wet.frost;
  const smooth = (k: number): number => { const v = Math.min(1, Math.max(0, k)); return v * v * (3 - 2 * v); };
  return wet.frost > 0 ? smooth(t / 0.24) * (1 - smooth((t - 0.5) / 0.48)) : 0;
}

function drawField(aspect: number): void {
  const columns = Math.round(ROWS * aspect);
  if (field.width !== columns) field.setSize(columns, ROWS);
  wet.drops.forEach(({ kind, x, y, r, vx, vy }, i) => {
    where.setXYZW(i, x, y, r / 0.6, KINDS.indexOf(kind)); // a ball is seen up to six tenths of its radius
    pull.setXY(i, vx, vy);
  });
  where.needsUpdate = pull.needsUpdate = true;
  balls.instanceCount = wet.drops.length;
  soft.uniforms.aspect!.value = aspect;
  renderer.getClearColor(before);
  const alpha = renderer.getClearAlpha();
  renderer.setRenderTarget(field);
  renderer.setClearColor(0, 0);
  renderer.clear();
  renderer.render(drops, eye);
  renderer.setRenderTarget(null);
  renderer.setClearColor(before, alpha);
}

/** Call it after the lens: what is on the glass lies over the finished picture. */
export function drawPane(dt: number): void {
  if (!wet.drops.length && wet.wash <= 0 && wet.frost <= 0) return;
  renderer.getDrawingBufferSize(size);
  const aspect = size.x / size.y;
  drawField(aspect);
  const clear = wet.wash > 0 || wet.frost > 0 || wet.drops.some(({ kind }) => kind === 'water'); // snow, mud and oil hide what is behind them
  uniforms.see.value = isSlow() ? 0 : 1;
  if (clear && !isSlow()) uniforms.picture.value = copyFrame();
  uniforms.aspect.value = aspect;
  uniforms.step_.value.set(1.4 / field.width, 1.4 / field.height);
  uniforms.ice.value = iceNow();
  uniforms.wash.value = wet.wash;
  uniforms.time.value = (uniforms.time.value + dt) % 100;
  renderer.autoClear = false;
  quad.render(renderer);
  renderer.autoClear = true;
}
