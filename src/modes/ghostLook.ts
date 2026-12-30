import { BackSide, Color, ShaderMaterial } from 'three';

// How the ghost looks: one bright colour no road has (ice is blue, asphalt grey, yards brown), light rims and an ink line around it.
// Nearly solid, otherwise the road shines through and hides it again.
export const GHOST_COLOUR = '#ff2fa8';

const seen = { value: 1 };
/** 0 to 1: how much of it can be seen. */
export const fadeGhost = (share: number): void => void (seen.value = share);

export const ghostSkin = new ShaderMaterial({
  uniforms: { seen, paint: { value: new Color(GHOST_COLOUR) } },
  vertexShader: `varying vec3 n; varying vec3 eye;
void main() { vec4 at = modelViewMatrix * vec4(position, 1.); n = normalMatrix * normal; eye = -at.xyz; gl_Position = projectionMatrix * at; }`,
  fragmentShader: `uniform vec3 paint; uniform float seen; varying vec3 n; varying vec3 eye;
void main() {
  vec3 m = normalize(n); float rim = pow(1. - abs(dot(m, normalize(eye))), 2.);
  gl_FragColor = vec4(mix(paint * (.82 + .45 * max(m.y, 0.)), vec3(1., .86, .97), rim * .85), .9 * seen);
  #include <colorspace_fragment>
}`,
  transparent: true,
});

/** The ink line: the same shape a little larger on the screen, seen from inside. Far away it gets thinner, otherwise only ink is left. */
const edge = (ink: string): ShaderMaterial => new ShaderMaterial({
  uniforms: { seen, ink: { value: new Color(ink) } },
  vertexShader: `void main() {
  vec4 at = projectionMatrix * modelViewMatrix * vec4(position, 1.); vec2 out_ = (projectionMatrix * vec4(normalMatrix * normal, 0.)).xy;
  at.xy += normalize(out_ + 1e-5) * min(.0045 * at.w, .055); gl_Position = at;
}`,
  fragmentShader: `uniform vec3 ink; uniform float seen; void main() { gl_FragColor = vec4(ink, seen);
  #include <colorspace_fragment>
}`,
  side: BackSide,
  transparent: true,
});
export const ghostEdge = edge('#2b0a2e');
/** Around the car of a friend, which keeps its own paint. */
export const friendEdge = edge(GHOST_COLOUR);
