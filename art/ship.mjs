// Turns the raw car shapes from art/cars/out into small game files: adds a light version for far cars, packs the numbers.
// Run: node ship.mjs [car ...]
import { readdirSync, mkdirSync, statSync } from 'node:fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { meshopt } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';

const FROM = new URL('./cars/out/', import.meta.url).pathname;
const ASSETS = new URL('../src/assets/', import.meta.url).pathname;
const PROPS = new Set(readdirSync(new URL('./props/', import.meta.url)).map((f) => f.replace('.py', '')));
const FAR_SHARE = 0.2; // triangles left in the far version
const THIN = { tree: 0.17, fir: 0.14, xtree: 0.13, hedge: 0.14, sapling: 0.14, k_bloom: 0.3, n_hedge: 0.34, cottage: 0.15, villa: 0.13, bakery: 0.14, kiosk: 0.13, chalet: 0.13, tyreheap: 0.22, yardblock: 0.4, rimtyre: 0.45, rimtyre_red: 0.45, rimtyre_white: 0.45, lookout: 0.4, yarch: 0.4, bigpipe: 0.26, workshop: 0.21, toolboxes: 0.24, oldtruck: 0.25 }; // three hundred trees stand around the town; tyres need their lugs, phones never see more of them
const NEAR = { tyreheap: 0.7, d_tower: 0.5, d_pad: 0.5, d_rack: 0.7, drifter_walls: 0.6, h_drifter: 0.6, g_drifter: 0.6 }; // rows of tyres with lugs, also from close by
const FAR_ERROR = 0.02;

await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const cars = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(FROM).filter((f) => f.endsWith('.glb') && !f.endsWith('_draft.glb')).map((f) => f.slice(0, -4));

/** Fewer triangles over the same corners, so the far version costs only a second index list. */
function lighter(primitive, share, error = share < FAR_SHARE ? FAR_ERROR * 4 : FAR_ERROR) {
  const index = new Uint32Array(primitive.getIndices().getArray());
  const position = primitive.getAttribute('POSITION').getArray();
  const uv = primitive.getAttribute('TEXCOORD_0').getArray();
  const target = Math.max(36, Math.floor((index.length * share) / 3) * 3);
  const [result] = MeshoptSimplifier.simplifyWithAttributes(index, position, 3, uv, 2, share > FAR_SHARE ? [6, 6] : [1.5, 1.5], null, target, error, ['Prune']);
  return result;
}

for (const car of cars) {
  const TO = `${ASSETS}${PROPS.has(car) ? 'maps' : 'cars'}/`;
  mkdirSync(TO, { recursive: true });
  const doc = await io.read(`${FROM}${car}.glb`);
  const root = doc.getRoot();
  const scene = root.listScenes()[0];
  let near = 0;
  let far = 0;
  for (const node of root.listNodes()) {
    if (node.getName().startsWith('sticker_')) continue;
    for (const primitive of node.getMesh().listPrimitives()) {
      const whole = primitive.getIndices().getCount() / 3;
      const slim = NEAR[node.getName()] && primitive.getMaterial().getName() === 'paint' && lighter(primitive, NEAR[node.getName()], 0.004);
      const count = slim ? slim.length / 3 : whole;
      near += count;
      if (primitive.getMaterial().getName() !== 'paint') {
        far += count;
        continue;
      }
      const index = lighter(primitive, THIN[node.getName()] ?? FAR_SHARE);
      far += index.length / 3;
      const twin = doc.createPrimitive().setMaterial(primitive.getMaterial())
        .setIndices(doc.createAccessor().setType('SCALAR').setArray(index).setBuffer(root.listBuffers()[0]));
      for (const name of primitive.listSemantics()) twin.setAttribute(name, primitive.getAttribute(name));
      if (slim) primitive.setIndices(doc.createAccessor().setType('SCALAR').setArray(slim).setBuffer(root.listBuffers()[0]));
      scene.addChild(doc.createNode(`${node.getName()}_far`).setMesh(doc.createMesh(`${node.getName()}_far`).addPrimitive(twin)));
    }
  }
  await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'high', quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12, quantizeColor: 8 }));
  await io.write(`${TO}${car}.glb`, doc);
  console.log(`${car}: ${near} triangles, far ${far}, ${(statSync(`${TO}${car}.glb`).size / 1024).toFixed(0)} KB`);
}
