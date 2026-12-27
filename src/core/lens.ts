import * as THREE from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { renderer } from './renderer';
import { screen } from './screen';

// Effects that bend or repaint the finished picture: speed blur, faded colours, ripples of a swap.
// The frame is copied and drawn again; nothing is done while there is nothing to show.
export const HORIZON = new THREE.Vector2(0.5, 0.82); // where the road disappears, in shares of the screen from its lower left corner
const CAR = new THREE.Vector2(0.5, 0.4); // the player's car stays sharp and its neighbours stay readable
const REACH = 0.12; // how far a point at the edge of the screen is stretched

const uniforms = {
  picture: { value: null as THREE.Texture | null }, aspect: { value: 1 }, horizon: { value: HORIZON }, car: { value: CAR },
  blur: { value: 0 }, grey: { value: 0 }, swap: { value: 0 },
};
const quad = new FullScreenQuad(new THREE.ShaderMaterial({
  uniforms,
  vertexShader: 'varying vec2 place; void main() { place = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `
    varying vec2 place;
    uniform sampler2D picture;
    uniform float blur, aspect, grey, swap;
    uniform vec2 horizon, car;
    vec3 stretched() {
      vec2 way = place - horizon;
      float far = smoothstep(0.06, 0.5, length(way * vec2(aspect * 0.6, 1.0)));
      float free = smoothstep(0.16, 0.62, length((place - car) * vec2(aspect * 0.8, 1.2)));
      vec2 stretch = way * blur * far * free;
      float jitter = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
      vec3 sum = vec3(0.0);
      for (int i = 0; i < 12; i++) sum += texture2D(picture, place - stretch * (float(i) + jitter) / 12.0).rgb;
      return sum / 12.0;
    }
    // Rings run outwards and pull the colours apart.
    vec3 rippled() {
      vec2 out_ = (place - 0.5) * vec2(aspect, 1.0);
      float d = length(out_);
      float ring = 1.0 - swap;
      float wave = sin((d - ring * 1.5) * 24.0) * exp(-pow((d - ring * 1.3) * 3.0, 2.0)) * swap;
      vec2 push = out_ / max(d, 0.001) * wave * 0.05;
      vec2 split = (place - 0.5) * swap * swap * 0.05;
      return vec3(texture2D(picture, place + push + split).r, texture2D(picture, place + push).g, texture2D(picture, place + push - split).b);
    }
    void main() {
      vec3 color = swap > 0.0 ? rippled() : blur > 0.001 ? stretched() : texture2D(picture, place).rgb;
      float light = dot(color, vec3(0.3, 0.59, 0.11));
      color = mix(color, vec3(light) * vec3(0.94, 0.97, 1.06), grey * 0.88);
      color *= 1.0 - grey * 0.5 * smoothstep(0.35, 1.0, length((place - 0.5) * vec2(aspect * 0.7, 1.2)));
      gl_FragColor = vec4(color, 1.0);
    }`,
  depthTest: false,
  depthWrite: false,
  toneMapped: false,
}));
const size = new THREE.Vector2();
const calm = matchMedia('(prefers-reduced-motion: reduce)');

let picture: THREE.FramebufferTexture | null = null;

/** Slower devices get the blur only while the car is boosted, the slowest ones do without the lens. */
export type LensLevel = 'full' | 'boost' | 'off';
let level: LensLevel = 'full';
export const setLens = (next: LensLevel): void => void (level = next);
/** The slowest devices get no copy of the frame. */
export const isSlow = (): boolean => level === 'off';
const lensOn = (): boolean => level !== 'off' && !calm.matches;

/** What has been drawn so far, as a picture that can be drawn again. */
export function copyFrame(): THREE.FramebufferTexture {
  renderer.getDrawingBufferSize(size);
  if (picture?.image.width !== size.x || picture.image.height !== size.y) {
    picture?.dispose();
    picture = new THREE.FramebufferTexture(size.x, size.y);
    picture.minFilter = picture.magFilter = THREE.LinearFilter;
  }
  renderer.copyFramebufferToTexture(picture);
  return picture;
}

/** Call it after the frame has been drawn. */
export function drawLens(): void {
  const moving = lensOn();
  const cut = level === 'boost' ? 0.35 : 0; // what is left of the blur without the part for the usual top speed
  const blur = moving ? Math.max(0, screen.rush - cut) / (1 - cut) : 0;
  const grey = level === 'off' ? 0 : screen.grey;
  const swap = moving ? screen.swap : 0;
  if (blur < 0.02 && grey < 0.02 && swap <= 0) return;
  uniforms.picture.value = copyFrame();
  uniforms.aspect.value = size.x / size.y;
  uniforms.blur.value = blur * REACH;
  uniforms.grey.value = grey;
  uniforms.swap.value = swap;
  quad.render(renderer);
}
