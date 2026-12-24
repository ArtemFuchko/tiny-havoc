import * as THREE from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { damp } from './math';
import { renderer } from './renderer';

// Speed blur: the finished picture is copied and stretched away from the horizon, the player's car stays sharp and its neighbours stay readable.
// Costs nothing while nobody speeds up.
const HORIZON = new THREE.Vector2(0.5, 0.82); // where the road disappears, in shares of the screen from its lower left corner
const CAR = new THREE.Vector2(0.5, 0.4);
const REACH = 0.12; // how far a point at the edge of the screen is stretched

const material = new THREE.ShaderMaterial({
  uniforms: { picture: { value: null }, amount: { value: 0 }, aspect: { value: 1 }, horizon: { value: HORIZON }, car: { value: CAR } },
  vertexShader: 'varying vec2 place; void main() { place = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `
    varying vec2 place;
    uniform sampler2D picture;
    uniform float amount, aspect;
    uniform vec2 horizon, car;
    void main() {
      vec2 way = place - horizon;
      float far = smoothstep(0.06, 0.5, length(way * vec2(aspect * 0.6, 1.0)));
      float free = smoothstep(0.16, 0.62, length((place - car) * vec2(aspect * 0.8, 1.2)));
      vec2 stretch = way * amount * far * free;
      float jitter = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
      vec3 sum = vec3(0.0);
      for (int i = 0; i < 12; i++) sum += texture2D(picture, place - stretch * (float(i) + jitter) / 12.0).rgb;
      gl_FragColor = vec4(sum / 12.0, 1.0);
    }`,
  depthTest: false,
  depthWrite: false,
  toneMapped: false,
});
const quad = new FullScreenQuad(material);
const size = new THREE.Vector2();
const calm = matchMedia('(prefers-reduced-motion: reduce)');

let picture: THREE.FramebufferTexture | null = null;
let rushing = false;
let allowed = true;
let strength = 0;

export const setRush = (on: boolean): void => void (rushing = on);
/** The slowest devices do without it. */
export const allowBlur = (on: boolean): void => void (allowed = on);

/** Call it after the frame has been drawn. */
export function drawBlur(dt: number): void {
  const on = rushing && allowed && !calm.matches;
  strength += ((on ? 1 : 0) - strength) * damp(on ? 6 : 4, dt);
  if (strength < 0.02) return;
  renderer.getDrawingBufferSize(size);
  if (picture?.image.width !== size.x || picture.image.height !== size.y) {
    picture?.dispose();
    picture = new THREE.FramebufferTexture(size.x, size.y);
    picture.minFilter = picture.magFilter = THREE.LinearFilter;
  }
  renderer.copyFramebufferToTexture(picture);
  Object.assign(material.uniforms.picture as THREE.IUniform, { value: picture });
  Object.assign(material.uniforms.amount as THREE.IUniform, { value: strength * REACH });
  Object.assign(material.uniforms.aspect as THREE.IUniform, { value: size.x / size.y });
  quad.render(renderer);
}
