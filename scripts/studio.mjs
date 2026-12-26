// Opens the game without its page in a hidden browser, for scripts that take pictures of cars and maps.
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

/** Runs `work(page)` with `window.studio` ready: the renderer, maps, `carAlone()`, `propAlone()` and `outlined()`. */
export async function inStudio(width, height, work) {
  const server = await createServer({ server: { port: 5197 }, logLevel: 'error' });
  await server.listen();
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const page = await browser.newPage({ viewport: { width, height } });
  page.on('pageerror', (e) => console.error(e.message));
  await page.route('**/studio.html', (route) => route.fulfill({ contentType: 'text/html', body: '<canvas id="game" style="position:fixed;inset:0;width:100%;height:100%"></canvas>' }));
  await page.goto('http://localhost:5197/studio.html');
  const font = readFileSync('node_modules/@fontsource/kanit/files/kanit-latin-800-italic.woff2').toString('base64');
  await page.evaluate(async (font) => {
    document.fonts.add(await new FontFace('Kanit', `url(data:font/woff2;base64,${font})`, { weight: '800', style: 'italic' }).load());
    const THREE = await import('/node_modules/.vite/deps/three.js').catch(() => import('/@id/three'));
    const R = await import('/src/core/renderer.ts');
    const { SPECS } = await import('/src/vehicles/specs.ts');
    const { loadCar } = await import('/src/vehicles/library.ts');
    const { createModel } = await import('/src/vehicles/model.ts');
    const circuit = await import('/src/maps/circuit.ts');
    const kit = await import('/src/maps/kit.ts');
    const { within } = await import('/src/maps/world.ts');
    R.renderer.setPixelRatio(1);
    R.resize();
    const glass = R.renderer.domElement;
    const read = (color) => {
      R.scene.background = new THREE.Color(color);
      R.render();
      const full = Object.assign(document.createElement('canvas'), { width: glass.width, height: glass.height });
      const c = full.getContext('2d');
      c.drawImage(glass, 0, 0);
      return c.getImageData(0, 0, full.width, full.height);
    };
    const look = (eye, target, fov) => {
      R.camera.fov = fov;
      R.camera.position.set(...eye);
      R.camera.lookAt(...target);
      R.camera.updateProjectionMatrix();
      R.aimSun(target[0], target[2], target[1]);
    };
    /** Something cut out of its background. The same picture on black and on white tells how transparent every point is. */
    const alone = (object, eye, target, fov) => {
      object.traverse((o) => { if (o.material?.transparent) o.visible = false; });
      R.scene.add(object);
      R.setMood({ haze: '#000000', near: 900, far: 1000, sky: '#ffffff', ground: '#b0a0a0', ambient: 2.4, sun: '#fff2dc', power: 3 });
      look(eye, target, fov);
      R.aimSun(0, 0, 0);
      const [black, white] = [read('#000000'), read('#ffffff')];
      R.scene.remove(object);
      for (let i = 0; i < black.data.length; i += 4) {
        const alpha = 255 - Math.max(0, white.data[i + 1] - black.data[i + 1]);
        for (let k = 0; k < 3; k++) black.data[i + k] = alpha ? Math.min(255, (black.data[i + k] * 255) / alpha) : 0;
        black.data[i + 3] = alpha;
      }
      const cut = Object.assign(document.createElement('canvas'), { width: black.width, height: black.height });
      cut.getContext('2d').putImageData(black, 0, 0);
      return cut;
    };
    const carAlone = async (name, eye, target, fov) => {
      const spec = SPECS.find((s) => s.name === name);
      await loadCar(spec);
      return alone(createModel(spec, {}, false).root, eye, target, fov);
    };
    const sharp = new Set();
    /** A prop from art/props, as large as the picture allows; `up` is how high the camera stands. */
    const propAlone = async (set, name, turn, up = 1.5) => {
      const props = await kit.loadProps([set]);
      kit.sharpen([name].flat());
      await new Promise((r) => setTimeout(r, sharp.has(set) ? 0 : 900)); // the large picture is on its way
      sharp.clear();
      sharp.add(set);
      const group = new THREE.Group();
      within(group, () => [name].flat().forEach((one) => kit.put(props, one, [kit.spot(0, 0, 0, 4, turn)])));
      const box = new THREE.Box3().setFromObject(group);
      const [middle, reach] = [box.getCenter(new THREE.Vector3()), box.getSize(new THREE.Vector3()).length()];
      return alone(group, [middle.x + reach * 0.9, middle.y + reach * up, middle.z + reach * 1.9], middle.toArray(), 25);
    };
    /** The cut picture in the middle of a square with a thick ink line around it. */
    const outlined = (cut, size, line) => {
      const { data, width, height } = cut.getContext('2d').getImageData(0, 0, cut.width, cut.height);
      let [x0, y0, x1, y1] = [width, height, 0, 0];
      for (let i = 3; i < data.length; i += 4) if (data[i] > 60) {
        const [x, y] = [((i - 3) / 4) % width, Math.floor((i - 3) / 4 / width)];
        [x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y)];
      }
      const k = (size - 2 * line - 3) / Math.max(x1 - x0, y1 - y0);
      const place = [size / 2 - ((x0 + x1) / 2) * k, size / 2 - ((y0 + y1) / 2) * k, width * k, height * k];
      const out = Object.assign(document.createElement('canvas'), { width: size, height: size });
      const c = out.getContext('2d');
      c.imageSmoothingQuality = 'high';
      for (let i = 0; i < 48; i++) c.drawImage(cut, place[0] + Math.cos((i / 48) * Math.PI * 2) * line, place[1] + Math.sin((i / 48) * Math.PI * 2) * line, place[2], place[3]);
      c.globalCompositeOperation = 'source-in';
      c.fillStyle = '#221c26';
      c.fillRect(0, 0, size, size);
      c.globalCompositeOperation = 'source-over';
      c.drawImage(cut, ...place);
      return out;
    };
    window.studio = { THREE, R, SPECS, glass, look, carAlone, propAlone, outlined, ...circuit };
  }, font);
  try {
    await work(page);
  } finally {
    await browser.close();
    await server.close();
  }
}

/** Data address of a picture to bytes for a file. */
export const bytes = (data) => Buffer.from(data.split(',')[1], 'base64');
