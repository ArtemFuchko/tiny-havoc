import * as THREE from 'three';

// A little party for everything new: it grows out of the ground, coloured paper flies.
const CONFETTI = 80;
const COLORS = ['#ff4a3a', '#ffd23a', '#4ad06a', '#4aa8ff', '#ff6fc0', '#ffffff'];
const LONG = 2.2; // seconds
const GROW = 0.5;
export const paper = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.24, 0.15), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false }), CONFETTI);
paper.frustumCulled = false;
paper.visible = false;
for (let i = 0; i < CONFETTI; i++) paper.setColorAt(i, new THREE.Color(COLORS[i % COLORS.length]));
const throws = Array.from({ length: CONFETTI }, () => new THREE.Vector3());
let flying = Infinity;
let growing: THREE.Object3D | null = null;

/** `what` has its origin on the ground under it. */
export function celebrate(what: THREE.Object3D | null, x: number, y: number, z: number, loud = true): void {
  growing = what;
  growing?.scale.setScalar(0.01);
  flying = 0;
  if (!loud) return void (paper.visible = false);
  paper.position.set(x, y + 1, z);
  throws.forEach((v) => v.set((Math.random() - 0.5) * 9, 5 + Math.random() * 7, (Math.random() - 0.5) * 9));
  paper.visible = true;
}
/** Whatever was still growing is whole at once. */
export function endParty(): void {
  growing?.scale.setScalar(1);
  growing = null;
  paper.visible = false;
}

const [matrix, turn, spin, size, at] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Euler(), new THREE.Vector3(), new THREE.Vector3()];
export function updateParty(dt: number): void {
  if (!growing && !paper.visible) return;
  flying += dt;
  if (growing) {
    const t = Math.min(1, flying / GROW);
    growing.scale.setScalar(t < 1 ? Math.max(0.01, 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2) : 1); // a little too far and back
    if (t >= 1) growing = null;
  }
  if (!paper.visible) return;
  paper.visible = flying < LONG;
  throws.forEach((v, i) => {
    at.set(v.x * flying * 0.6, Math.max(-0.9, v.y * flying - 6 * flying * flying), v.z * flying * 0.6);
    turn.setFromEuler(spin.set(flying * (4 + (i % 5)), i, flying * (3 + (i % 3))));
    paper.setMatrixAt(i, matrix.compose(at, turn, size.setScalar(Math.min(1, (LONG - flying) * 2))));
  });
  paper.instanceMatrix.needsUpdate = true;
}
