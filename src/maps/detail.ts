import * as THREE from 'three';
import { canvasTexture, seeded } from './textures';

// Big props are painted once for their whole size, so close to the camera they look soft.
// This lays fine grain, scratches and old stains over their paint, always at the same real size.
const TILE = 9; // metres per picture

let grain: THREE.CanvasTexture | null = null;
/** Middle grey changes nothing, darker and lighter spots do. Red is the fine part, green the wide one. */
const grainPicture = (): THREE.CanvasTexture => canvasTexture(512, 512, (c, w, h) => {
  const random = seeded(71);
  c.fillStyle = 'rgb(128,128,128)';
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) {
    const v = random() > 0.5 ? 176 : 84;
    c.fillStyle = `rgba(${v},128,128,${0.12 + random() * 0.3})`;
    c.fillRect(random() * w, random() * h, 1 + random() * 3, 1 + random() * 3);
  }
  for (let i = 0; i < 90; i++) {
    const [x, y, a, long] = [random() * w, random() * h, random() * 6.28, 8 + random() * 60];
    c.strokeStyle = `rgba(${random() > 0.35 ? 235 : 50},128,128,${0.25 + random() * 0.45})`;
    c.lineWidth = 0.7 + random() * 1.3;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + Math.cos(a) * long * 0.5 + 4, y + Math.sin(a) * long * 0.5, x + Math.cos(a) * long, y + Math.sin(a) * long);
    c.stroke();
  }
  c.globalCompositeOperation = 'lighter'; // the wide part is painted into green only
  for (let i = 0; i < 46; i++) {
    const [x, y, r] = [random() * w, random() * h, 30 + random() * 90];
    for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
      const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
      g.addColorStop(0, 'rgba(0,34,0,1)');
      g.addColorStop(1, 'rgba(0,0,0,1)');
      c.fillStyle = g;
      c.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
    }
  }
});

const VERTEX = `
#include <begin_vertex>
{
  vec3 span = vec3(1.0);
  #ifdef USE_INSTANCING
    span = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
  #endif
  grainPlace = position * span;
  grainSide = abs(normal);
}`;
const FRAGMENT = `
#include <map_fragment>
{
  vec3 side = pow(grainSide, vec3(4.0));
  side /= side.x + side.y + side.z;
  vec3 at = grainPlace / ${TILE.toFixed(1)};
  float fine = dot(vec3(texture2D(grain, at.zy).r, texture2D(grain, at.xz).r, texture2D(grain, at.xy).r), side) - 0.5;
  float wide = dot(vec3(texture2D(grain, at.zy * 0.23).g, texture2D(grain, at.xz * 0.23).g, texture2D(grain, at.xy * 0.23).g), side) - 0.62;
  diffuseColor.rgb *= clamp(1.0 + fine * 0.85 + wide * 0.7, 0.55, 1.45);
}`;

export function addGrain(material: THREE.MeshStandardMaterial): THREE.MeshStandardMaterial {
  if (!grain) {
    grain = grainPicture();
    grain.colorSpace = THREE.NoColorSpace;
  }
  const value = grain;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.grain = { value };
    shader.vertexShader = `varying vec3 grainPlace;\nvarying vec3 grainSide;\n${shader.vertexShader.replace('#include <begin_vertex>', VERTEX)}`;
    shader.fragmentShader = `uniform sampler2D grain;\nvarying vec3 grainPlace;\nvarying vec3 grainSide;\n${shader.fragmentShader.replace('#include <map_fragment>', FRAGMENT)}`;
  };
  material.customProgramCacheKey = () => 'grain';
  return material;
}
