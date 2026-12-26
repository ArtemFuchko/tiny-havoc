import * as THREE from 'three';
import { camera } from '../../core/renderer';
import { add, onTick } from '../world';

// Northern lights: curtains of light that hang in the sky and wave slowly. They travel with the camera like the sky.
const HIGH = 330;
const LOW = 60; // metres over the camera where they begin
const FAR = 780;
const [ACROSS, UP] = [90, 6];

function curtain(color: string, i: number): THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> {
  const from = i * 2.2 - 1.2;
  const wide = 2.5 - i * 0.3; // radians of the sky
  const position: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  for (let k = 0; k <= ACROSS; k++) for (let j = 0; j <= UP; j++) {
    const u = k / ACROSS;
    const a = from + wide * u;
    const far = FAR - 70 * Math.sin(u * 9 + i * 2) - 30 * Math.sin(u * 23 + i);
    const y = LOW + 46 * Math.sin(u * 7 + i * 1.7) + (HIGH * j) / UP;
    position.push(Math.cos(a) * far, y, Math.sin(a) * far);
    uv.push(u, j / UP);
    if (k < ACROSS && j < UP) {
      const n = k * (UP + 1) + j;
      index.push(n, n + 1, n + UP + 1, n + 1, n + UP + 2, n + UP + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  const material = new THREE.ShaderMaterial({
    uniforms: { time: { value: i * 10 }, color: { value: new THREE.Color(color) } },
    vertexShader: 'varying vec2 place; void main() { place = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      varying vec2 place;
      uniform float time;
      uniform vec3 color;
      void main() {
        float folds = 0.55 + 0.25 * sin(place.x * 70.0 + sin(place.x * 11.0 + time * 0.35) * 4.0 + time * 0.5) + 0.2 * sin(place.x * 173.0 - time * 0.8);
        float ends = smoothstep(0.0, 0.18, place.x) * smoothstep(1.0, 0.82, place.x);
        float height = smoothstep(0.0, 0.1, place.y) * pow(1.0 - place.y, 1.5);
        float breath = 0.75 + 0.25 * sin(time * 0.27 + place.x * 6.0);
        gl_FragColor = vec4(mix(color, vec3(0.55, 0.4, 1.0), place.y * 0.6), folds * ends * height * breath * 0.95);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
  const mesh = add(new THREE.Mesh(geometry, material));
  mesh.renderOrder = -3.5; // before the mountains
  mesh.frustumCulled = false;
  return mesh;
}

export function buildAurora(colors: readonly string[]): void {
  const curtains = colors.map(curtain);
  onTick((dt) => {
    for (const { position, material } of curtains) {
      position.copy(camera.position);
      (material.uniforms.time as THREE.IUniform<number>).value += dt;
    }
  });
}
