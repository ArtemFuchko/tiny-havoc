import * as THREE from 'three';

// Snow that lies by itself on everything that looks up: a look of a painted prop with one more layer, nothing has to be modelled again. Thick caps and icicles come from `art/`.
const SHOW = `
#include <normal_fragment_maps>
{
  float lump = sin(snowPlace.x * 5.1 + sin(snowPlace.z * 3.7) * 1.6) * sin(snowPlace.z * 4.6 + sin(snowPlace.x * 3.1) * 1.4) * 0.5 + sin(snowPlace.x * 13.0 + snowPlace.y * 9.0) * sin(snowPlace.z * 12.0 - snowPlace.y * 7.0) * 0.22;
  float lies = snowUp + lump * 0.16;
  float high = smoothstep(0.12, 0.3, snowPlace.y - snowFloor); // floors and carpets stay clean
  float cover = smoothstep(0.62, 0.70, lies) * high;
  float rim = smoothstep(0.52, 0.62, lies) * (1.0 - cover) * high;
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.62, 0.68, 0.92), rim * 0.55);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.90, 1.0) * (0.95 + lump * 0.08), cover);
  roughnessFactor = mix(roughnessFactor, 0.95, cover);
  metalnessFactor *= 1.0 - cover;
  normal = normalize(mix(normal, snowFacing, cover * 0.8));
}`;

/** A copy of a painted look with snow on it, from a little above the height of `floor`. Call it after `addGrain`. */
export function snowed(paint: THREE.MeshStandardMaterial, floor: number): THREE.MeshStandardMaterial {
  const look = paint.clone();
  const before = paint.onBeforeCompile.bind(paint);
  look.onBeforeCompile = (shader, renderer) => {
    before(shader, renderer);
    shader.uniforms.snowFloor = { value: floor };
    shader.vertexShader = `varying float snowUp;\nvarying vec3 snowPlace;\nvarying vec3 snowFacing;\n${shader.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
  snowFacing = normalize(transformedNormal);
  snowUp = inverseTransformDirection(snowFacing, viewMatrix).y;
  vec4 snowAt = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    snowAt = instanceMatrix * snowAt;
  #endif
  snowPlace = (modelMatrix * snowAt).xyz;`)}`;
    shader.fragmentShader = `uniform float snowFloor;\nvarying float snowUp;\nvarying vec3 snowPlace;\nvarying vec3 snowFacing;\n${shader.fragmentShader.replace('#include <normal_fragment_maps>', SHOW)}`;
  };
  look.customProgramCacheKey = () => `${paint.customProgramCacheKey()} snow`;
  look.userData.shared = true;
  return look;
}
