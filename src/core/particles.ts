import * as THREE from 'three';
import { scene } from './renderer';

export interface Particle {
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  life: number;
  size: number;
  grow: number; // size added per second
  gravity: number;
  color: THREE.Color;
  alpha: number;
}

const VERTEX = `
attribute float size; attribute vec4 tint; varying vec4 vTint; uniform float scale;
void main() {
  vTint = tint;
  vec4 p = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * p;
  gl_PointSize = min(size * scale / max(-p.z, 0.1), 320.0);
}`;
const FRAGMENT = `
varying vec4 vTint; uniform float core;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = pow(max(0.0, 1.0 - d), 1.4) * vTint.a;
  if (a < 0.01) discard;
  gl_FragColor = vec4(mix(vTint.rgb, vec3(1.0, 0.97, 0.85), core * smoothstep(0.45, 0.0, d)), a);
  #include <colorspace_fragment>
}`;

/** A pool of round soft sprites drawn in one call. */
export class ParticlePool {
  private list: (Particle & { age: number })[] = [];
  private readonly geometry = new THREE.BufferGeometry();
  private readonly material: THREE.ShaderMaterial;
  private readonly position: THREE.BufferAttribute;
  private readonly tint: THREE.BufferAttribute;
  private readonly size: THREE.BufferAttribute;

  constructor(private readonly max: number, glow: boolean) {
    const attribute = (n: number): THREE.BufferAttribute => new THREE.BufferAttribute(new Float32Array(max * n), n).setUsage(THREE.DynamicDrawUsage);
    this.position = attribute(3);
    this.tint = attribute(4);
    this.size = attribute(1);
    this.geometry.setAttribute('position', this.position);
    this.geometry.setAttribute('tint', this.tint);
    this.geometry.setAttribute('size', this.size);
    this.material = new THREE.ShaderMaterial({
      vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false,
      blending: glow ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms: { scale: { value: 1 }, core: { value: glow ? 0.8 : 0 } },
    });
    const points = new THREE.Points(this.geometry, this.material);
    points.frustumCulled = false;
    points.renderOrder = glow ? 3 : 2;
    scene.add(points);
  }

  emit(p: Particle): void {
    if (this.list.length < this.max) this.list.push({ ...p, age: 0 });
  }

  update(dt: number, pixelScale: number): void {
    this.list = this.list.filter((p) => (p.age += dt) < p.life);
    this.material.uniforms.scale!.value = pixelScale;
    this.list.forEach((p, i) => {
      p.vy -= p.gravity * dt;
      p.x += p.vx * dt;
      p.y = Math.max(0.05, p.y + p.vy * dt);
      p.z += p.vz * dt;
      p.size += p.grow * dt;
      this.position.setXYZ(i, p.x, p.y, p.z);
      this.tint.setXYZW(i, p.color.r, p.color.g, p.color.b, p.alpha * (1 - p.age / p.life));
      this.size.setX(i, p.size);
    });
    this.geometry.setDrawRange(0, this.list.length);
    for (const a of [this.position, this.tint, this.size]) a.needsUpdate = true;
  }

  clear(): void {
    this.list = [];
  }
}
