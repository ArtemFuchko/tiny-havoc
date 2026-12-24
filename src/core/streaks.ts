import * as THREE from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { HORIZON } from './lens';
import { renderer } from './renderer';
import { screen } from './screen';

// White speed lines that fly from the horizon past the edges of the screen while the car is boosted.
const uniforms = { aspect: { value: 1 }, time: { value: 0 }, power: { value: 0 }, horizon: { value: HORIZON } };
const quad = new FullScreenQuad(new THREE.ShaderMaterial({
  uniforms,
  vertexShader: 'varying vec2 place; void main() { place = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `
    varying vec2 place;
    uniform float aspect, time, power;
    uniform vec2 horizon;
    float chance(float n) { return fract(sin(n * 91.7) * 47453.5); }
    void main() {
      vec2 way = (place - horizon) * vec2(aspect, 1.0);
      float r = length(way);
      float slice = (atan(way.y, way.x) / 6.28318 + 0.5) * 150.0;
      float id = floor(slice);
      float run = time * (1.7 + chance(id) * 1.3) + chance(id + 40.0) * 7.0; // every line has a speed and a start of its own
      float turn = floor(run);
      float lucky = step(0.42, chance(id * 1.7 + turn * 3.1));
      float head = 0.35 + fract(run) * 1.9;
      float tail = smoothstep(head - 0.7, head, r) * (1.0 - smoothstep(head, head + 0.02, r));
      float thin = 1.0 - smoothstep(0.14, 0.4, abs(fract(slice) - 0.5) * (1.0 + 0.5 / max(r, 0.2)));
      float edge = smoothstep(0.42, 0.9, length((place - vec2(0.5, 0.45)) * vec2(aspect * 0.95, 1.35)));
      gl_FragColor = vec4(vec3(1.0), tail * thin * lucky * edge * power * 0.8);
    }`,
  transparent: true,
  depthTest: false,
  depthWrite: false,
  toneMapped: false,
}));
const size = new THREE.Vector2();
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/** Call it last: the lines lie on top of the picture. */
export function drawStreaks(dt: number): void {
  const power = Math.max(0, screen.rush - 0.45) / 0.55;
  if (power <= 0 || calm.matches) return;
  renderer.getDrawingBufferSize(size);
  uniforms.aspect.value = size.x / size.y;
  uniforms.time.value = (uniforms.time.value + dt) % 600;
  uniforms.power.value = power;
  renderer.autoClear = false;
  quad.render(renderer);
  renderer.autoClear = true;
}
