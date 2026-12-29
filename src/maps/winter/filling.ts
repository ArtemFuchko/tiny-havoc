import * as THREE from 'three';
import { add, onTick } from '../world';

// What flies out of the giant present, something else in every race: confetti, balloons, golden stars or a load of rubber balls.
const COLORS = ['#ff3b46', '#ffc42a', '#ffffff', '#3fb8ff', '#ff7ad0', '#4ae06a'];
/** `each` flies when somebody bursts through, `many` are there for all of them; `sinks` m/s² downwards, less than nothing rises; `slows` share of the speed lost in a second. */
interface Kind { shape: () => THREE.BufferGeometry; colors: readonly string[]; many: number; each: number; sinks: number; slows: number; lasts: number; big: number; shiny: boolean; bounces?: boolean }
const star = (): THREE.BufferGeometry => {
  const outline = new THREE.Shape(Array.from({ length: 10 }, (_, i) => new THREE.Vector2(Math.sin((i * Math.PI) / 5), Math.cos((i * Math.PI) / 5)).multiplyScalar(i % 2 ? 0.44 : 1)));
  return new THREE.ExtrudeGeometry(outline, { depth: 0.3, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 1 });
};
const balloon = (): THREE.BufferGeometry => {
  const line = [[0, -1.35], [0.16, -1.34], [0.07, -1.18], [0.5, -0.85], [0.86, -0.3], [0.98, 0.25], [0.8, 0.78], [0.42, 1.1], [0, 1.2]];
  return new THREE.LatheGeometry(line.map(([x, y]) => new THREE.Vector2(x, y)), 14);
};
const KINDS: readonly Kind[] = [
  { shape: () => new THREE.PlaneGeometry(0.62, 0.44), colors: COLORS, many: 260, each: 46, sinks: 11, slows: 1.7, lasts: 3.2, big: 1, shiny: false },
  { shape: balloon, colors: COLORS, many: 90, each: 17, sinks: -5, slows: 1.5, lasts: 4.5, big: 0.95, shiny: true },
  { shape: star, colors: ['#ffc42a', '#ffd95a', '#ffb01c'], many: 110, each: 22, sinks: 9, slows: 1.3, lasts: 3, big: 0.62, shiny: true },
  { shape: () => new THREE.IcosahedronGeometry(1, 2), colors: COLORS, many: 110, each: 22, sinks: 24, slows: 0.6, lasts: 3.4, big: 0.58, shiny: true, bounces: true },
];

interface Bit { at: THREE.Vector3; way: THREE.Vector3; spin: THREE.Euler; age: number; size: number }
type Burst = (at: THREE.Vector3, along: THREE.Vector3, fast: number) => void;

function buildKind({ shape, colors, many, each, sinks, slows, lasts, big, shiny, bounces }: Kind): { burst: Burst; mesh: THREE.InstancedMesh } {
  const paint = shiny ? new THREE.MeshStandardMaterial({ roughness: 0.25, emissive: '#ffffff', emissiveIntensity: 0.06 }) : new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
  const mesh = add(new THREE.InstancedMesh(shape(), paint, many));
  mesh.frustumCulled = false;
  const bits = Array.from({ length: many }, (_, i): Bit => {
    mesh.setColorAt(i, new THREE.Color(colors[i % colors.length]));
    return { at: new THREE.Vector3(0, -999, 0), way: new THREE.Vector3(), spin: new THREE.Euler(), age: 99, size: big * (0.8 + (i % 5) * 0.1) };
  });
  const [matrix, turn, size] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Vector3()];
  let [next, floor] = [0, 0];
  onTick((dt) => {
    if (!mesh.visible) return;
    bits.forEach((bit, i) => {
      if (bit.age > lasts) bit.at.y = -999;
      else {
        bit.age += dt;
        bit.way.multiplyScalar(1 - slows * dt);
        bit.way.y -= sinks * dt;
        bit.at.addScaledVector(bit.way, dt);
        bit.at.x += Math.sin(bit.age * (sinks < 0 ? 3 : 7) + i) * 2 * dt;
        if (bounces && bit.at.y < floor + bit.size && bit.way.y < 0) [bit.at.y, bit.way.y] = [floor + bit.size, -bit.way.y * 0.72];
        if (sinks < 0) bit.spin.set(Math.sin(bit.age * 3 + i) * 0.35, i, Math.cos(bit.age * 2.6 + i) * 0.35);
        else bit.spin.set(bit.age * (4 + (i % 5)), bit.age * (3 + (i % 3)), i);
      }
      mesh.setMatrixAt(i, matrix.compose(bit.at, turn.setFromEuler(bit.spin), size.setScalar(bit.size * Math.min(1, Math.max(0, (lasts - bit.age) * 4)))));
    });
    mesh.instanceMatrix.needsUpdate = true;
  });
  const burst: Burst = (at, along, fast) => {
    floor = at.y - 4;
    for (let k = 0; k < each; k++) {
      const bit = bits[next++ % many] as Bit;
      bit.age = 0;
      bit.at.copy(at).add(new THREE.Vector3((Math.random() - 0.5) * 5, Math.random() * 4 - 1, (Math.random() - 0.5) * 5));
      bit.way.copy(along).multiplyScalar(fast * (0.25 + Math.random() * 0.75)).add(new THREE.Vector3((Math.random() - 0.5) * 22, 3 + Math.random() * 13, (Math.random() - 0.5) * 22));
    }
  };
  return { burst, mesh };
}

/** `burst` throws it, `fill` puts something else into the present. */
export function buildFilling(): { burst: Burst; fill: () => void } {
  const kinds = KINDS.map(buildKind);
  let now = Math.floor(Math.random() * kinds.length);
  const show = (): void => kinds.forEach(({ mesh }, i) => (mesh.visible = i === now));
  show();
  return {
    burst: (...hit) => kinds[now]?.burst(...hit),
    fill: () => {
      now = (now + 1 + Math.floor(Math.random() * (kinds.length - 1))) % kinds.length;
      show();
    },
  };
}
