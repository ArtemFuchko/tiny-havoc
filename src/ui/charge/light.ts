import * as THREE from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { renderer } from '../../core/renderer';

// Light behind the frame of a ready super: it glows from the edges like coals, a wave of it runs over the screen from the button of the super.
const uniforms = { aspect: { value: 1 }, time: { value: 0 }, age: { value: 0 }, power: { value: 0 }, near: { value: new THREE.Color() }, far: { value: new THREE.Color() } };
const quad = new FullScreenQuad(new THREE.ShaderMaterial({
  uniforms,
  vertexShader: 'varying vec2 place; void main() { place = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `
    varying vec2 place;
    uniform float aspect, time, age, power;
    uniform vec3 near, far;
    float chance(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
    float cloud(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(chance(i), chance(i + vec2(1, 0)), f.x), mix(chance(i + vec2(0, 1)), chance(i + vec2(1, 1)), f.x), f.y);
    }
    void main() {
      vec2 at = place * vec2(aspect, 1.0) * 10.0; // the screen is 10 units high
      vec2 rest = vec2(aspect, 1.0) * 10.0 - at;
      float d = min(min(at.x, rest.x), min(at.y, rest.y) * 1.15);
      if (d > 3.4) discard;
      float air = cloud(at * 0.9 + vec2(0.0, -time * 0.9)) * 0.65 + cloud(at * 2.1 + vec2(time * 0.5, -time * 1.6)) * 0.35;
      float glow = exp(-d * (1.25 - 0.55 * air));
      float run = length(at) - age * 42.0;
      float wave = exp(-run * run * 0.05) * exp(-age * 1.6);
      float lit = glow * (0.6 + 0.45 * air) * (0.88 + 0.12 * sin(time * 5.0)) + wave * exp(-d * 0.55) * 1.3;
      float fade = smoothstep(3.4, 2.2, d) * power;
      vec3 paint = mix(near, far, clamp(lit * 0.55 + wave * 0.6, 0.0, 1.0));
      gl_FragColor = vec4(paint * lit * fade, min(1.0, glow * 1.05) * fade * 0.8); // it darkens what is behind it, then shines
    }`,
  transparent: true,
  blending: THREE.CustomBlending,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneMinusSrcAlphaFactor,
  depthTest: false,
  depthWrite: false,
  toneMapped: false,
}));

export function paintLight([near, far]: readonly [string, string]): void {
  uniforms.near.value.set(near).convertLinearToSRGB();
  uniforms.far.value.set(far).convertLinearToSRGB();
}

/** `age`: seconds since the super is ready, `power` 0 to 1. */
export function drawLight(aspect: number, time: number, age: number, power: number): void {
  Object.assign(uniforms.aspect, { value: aspect });
  uniforms.time.value = time;
  uniforms.age.value = age;
  uniforms.power.value = power;
  quad.render(renderer);
}
