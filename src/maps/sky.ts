import * as THREE from 'three';
import { scene } from '../core/renderer';
import { canvasTexture, seeded } from './textures';

/** Gradient sky with painted clouds on a dome, plus hazy hills on the horizon. */
export function buildSky(): void {
  const map = canvasTexture(2048, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#2f86d6');
    g.addColorStop(0.6, '#7cc1ec');
    g.addColorStop(1, '#cfe9f2');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    const random = seeded(29);
    for (let i = 0; i < 17; i++) {
      const x = random() * w;
      const y = h * (0.5 + random() * 0.36);
      const s = 0.45 + random() * 0.75;
      for (let k = 0; k < 14; k++) {
        const px = x + (random() - 0.5) * 210 * s;
        const py = y - random() * 26 * s;
        const r = (20 + random() * 26) * s;
        for (const dx of [-w, 0, w]) {
          const puff = c.createRadialGradient(px + dx, py, 0, px + dx, py, r);
          puff.addColorStop(0, 'rgba(255,255,255,.55)');
          puff.addColorStop(1, 'rgba(255,255,255,0)');
          c.fillStyle = puff;
          c.fillRect(px + dx - r, py - r, r * 2, r * 2);
        }
      }
    }
  });
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(800, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshBasicMaterial({ map, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false }),
  );
  dome.position.y = -60;
  dome.renderOrder = -1;
  scene.add(dome);

  const random = seeded(5);
  const count = 46;
  const hills = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 7, 1), new THREE.MeshLambertMaterial({ color: '#4d7a58', flatShading: true }), count);
  const m = new THREE.Matrix4();
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const size = 55 + random() * 55;
    const height = 34 + random() * 62;
    m.makeRotationY(random() * 6).scale(new THREE.Vector3(size, height, size)).setPosition(Math.cos(a) * 410, height / 2 - 4, Math.sin(a) * 310);
    hills.setMatrixAt(i, m);
  }
  hills.frustumCulled = false;
  scene.add(hills);
}
