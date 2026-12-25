// Takes the small pictures of cars and maps for the menu from the game itself: src/assets/thumbs/*.webp
// Usage: node scripts/thumbs.mjs   (after a car or a map has changed its look)
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

const VIEWS = {
  garage: [[-190, 78, 40], [40, -14, -40]],
  street: [[150, 74, 120], [-40, -8, -30]],
  desk: [[-40, 120, 236], [36, 0, 10]],
};
const server = await createServer({ server: { port: 5197 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
const page = await browser.newPage({ viewport: { width: 480, height: 300 } });
page.on('pageerror', (e) => console.error(e.message));
await page.route('**/thumbs.html', (route) => route.fulfill({ contentType: 'text/html', body: '<canvas id="game" style="position:fixed;inset:0;width:100%;height:100%"></canvas>' }));
await page.goto('http://localhost:5197/thumbs.html');
const pictures = await page.evaluate(async (views) => {
  const THREE = await import('/node_modules/.vite/deps/three.js').catch(() => import('/@id/three'));
  const R = await import('/src/core/renderer.ts');
  const { SPECS } = await import('/src/vehicles/specs.ts');
  const { loadCar } = await import('/src/vehicles/library.ts');
  const { createModel } = await import('/src/vehicles/model.ts');
  const { openMap, mapReady, MAPS } = await import('/src/maps/circuit.ts');
  R.renderer.setPixelRatio(1);
  R.resize();
  const canvas = R.renderer.domElement;
  const shrink = (paint) => {
    const small = document.createElement('canvas');
    [small.width, small.height] = [240, 150];
    const c = small.getContext('2d');
    c.imageSmoothingQuality = 'high';
    paint(c);
    return small.toDataURL('image/webp', 0.82);
  };
  const out = {};
  R.setMood({ haze: '#000000', near: 900, far: 1000, sky: '#ffffff', ground: '#b0a0a0', ambient: 2.4, sun: '#fff2dc', power: 3 });
  const read = () => {
    R.render();
    const full = document.createElement('canvas');
    [full.width, full.height] = [canvas.width, canvas.height];
    const c = full.getContext('2d');
    c.drawImage(canvas, 0, 0);
    return c.getImageData(0, 0, full.width, full.height);
  };
  for (const spec of SPECS) {
    await loadCar(spec);
    const model = createModel(spec, {}, false);
    model.root.traverse((o) => { if (o.material?.transparent) o.visible = false; });
    R.scene.add(model.root);
    R.camera.fov = 18.5;
    R.camera.position.set(12, 6.2, 9.5);
    R.camera.lookAt(0.1, 1.05, 0);
    R.camera.updateProjectionMatrix();
    R.aimSun(0, 0, 0);
    // The same picture on black and on white tells how transparent every point is.
    R.scene.background = new THREE.Color('#000000');
    const black = read();
    R.scene.background = new THREE.Color('#ffffff');
    const white = read();
    for (let i = 0; i < black.data.length; i += 4) {
      const alpha = 255 - Math.max(0, white.data[i + 1] - black.data[i + 1]);
      for (let k = 0; k < 3; k++) black.data[i + k] = alpha ? Math.min(255, (black.data[i + k] * 255) / alpha) : 0;
      black.data[i + 3] = alpha;
    }
    const cut = document.createElement('canvas');
    [cut.width, cut.height] = [black.width, black.height];
    cut.getContext('2d').putImageData(black, 0, 0);
    out[spec.name.toLowerCase()] = shrink((c) => c.drawImage(cut, 0, 0, 240, 150));
    R.scene.remove(model.root);
  }
  for (const map of MAPS) {
    openMap(map);
    await mapReady();
    const [eye, target] = views[map.theme];
    R.camera.fov = 52;
    R.camera.position.set(...eye);
    R.camera.lookAt(...target);
    R.camera.updateProjectionMatrix();
    R.aimSun(...[target[0], target[2], target[1]]);
    R.render();
    out[map.theme] = shrink((c) => c.drawImage(canvas, 0, 0, 240, 150));
  }
  return out;
}, VIEWS);
mkdirSync('src/assets/thumbs', { recursive: true });
for (const [name, data] of Object.entries(pictures)) {
  const file = Buffer.from(data.split(',')[1], 'base64');
  writeFileSync(`src/assets/thumbs/${name}.webp`, file);
  console.log(name, `${(file.length / 1024).toFixed(1)} KB`);
}
await browser.close();
await server.close();
