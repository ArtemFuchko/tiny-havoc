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
const THIN = {
  bloom_pot: 0.5, bloom_head: 0.45, bloom_stem: 0.45, ladybird: 0.4, jungletree: 0.12, palm: 0.13, bananas: 0.16, hibiscusbush: 0.16, hut: 0.07, stilthouse: 0.07, bamboos: 0.045, giantfern: 0.14, canelamp: 0.18, fencepost: 0.28, idol: 0.16, treehouse: 0.1, flower_arch: 0.12, nutgate: 0.13, shroom_stem: 0.12, nut: 0.16, elephant_body: 0.16, monkey: 0.16, toll_tree: 0.13,
  tree: 0.17, fir: 0.14, xtree: 0.13, hedge: 0.14, sapling: 0.14, k_bloom: 0.3, n_hedge: 0.34, cottage: 0.15, villa: 0.13, bakery: 0.14, kiosk: 0.13, chalet: 0.13, tyreheap: 0.22, yardblock: 0.4, rimtyre: 0.45, rimtyre_red: 0.45, rimtyre_white: 0.45, lookout: 0.4, yarch: 0.4, bigpipe: 0.26, workshop: 0.21, toolboxes: 0.24, oldtruck: 0.25 }; // three hundred trees stand around the town; tyres need their lugs, phones never see more of them
/** Plants that stand by the hundred get a third version for the far end of a town or a wood. */
const LOW = { jungletree: 0.05, palm: 0.04, bananas: 0.04, hibiscusbush: 0.04, giantfern: 0.04, bamboos: 0.03, idol: 0.04, canelamp: 0.045 };
const NEAR = { tyreheap: 0.7, d_tower: 0.5, d_pad: 0.5, d_rack: 0.7, drifter_walls: 0.6, h_drifter: 0.6, g_drifter: 0.6 }; // rows of tyres with lugs, also from close by
const FAR_ERROR = 0.02;

await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const cars = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(FROM).filter((f) => f.endsWith('.glb') && !f.endsWith('_draft.glb')).map((f) => f.slice(0, -4));

/** Fewer triangles over the same corners, so the far version costs only a second index list. */
function lighter(primitive, share, error = share < 0.045 ? 0.5 : share < 0.05 ? 0.3 : share < FAR_SHARE ? FAR_ERROR * 4 : FAR_ERROR) {
  const index = new Uint32Array(primitive.getIndices().getArray());
  const position = primitive.getAttribute('POSITION').getArray();
  const uv = primitive.getAttribute('TEXCOORD_0').getArray();
  const target = Math.max(36, Math.floor((index.length * share) / 3) * 3);
  // Too much freedom can leave nothing at all, then less of it.
  for (let limit = error; ; limit /= 2) {
    const [result] = MeshoptSimplifier.simplifyWithAttributes(index, position, 3, uv, 2, share > FAR_SHARE ? [6, 6] : share < 0.045 ? [0.15, 0.15] : share < 0.05 ? [0.4, 0.4] : [1.5, 1.5], null, target, limit, ['Prune']);
    if (result.length >= 36 || limit < 0.001) return result;
  }
}

/** Crowns under hundreds of leaves: from far away a leaf is two triangles instead of six, and only a share of them is left. Simplifying them away would show the dark body behind. */
const LEAVES = { jungletree: 0.55, hibiscusbush: 0.6 };
function leafless(primitive, share) {
  const index = primitive.getIndices().getArray();
  const home = new Map(); // which piece a corner belongs to
  const find = (v) => { while (home.get(v) !== undefined && home.get(v) !== v) v = home.get(v); return v; };
  for (let i = 0; i < index.length; i += 3) for (const v of [index[i + 1], index[i + 2]]) home.set(find(v), find(index[i]));
  const pieces = new Map();
  for (let i = 0; i < index.length; i += 3) pieces.set(find(index[i]), [...(pieces.get(find(index[i])) ?? []), [index[i], index[i + 1], index[i + 2]]]);
  const position = primitive.getAttribute('POSITION').getArray();
  const far = (a, b) => Math.hypot(...[0, 1, 2].map((k) => position[a * 3 + k] - position[b * 3 + k]));
  const [rest, leaves] = [[], []];
  let count = 0;
  for (const faces of pieces.values()) {
    const middle = faces.length === 6 && faces[0].find((v) => faces.every((f) => f.includes(v)));
    if (!middle && middle !== 0) {
      rest.push(...faces.flat());
      continue;
    }
    if ((count++ * 0.618) % 1 > share) continue;
    const next = new Map(faces.map((f) => { const at = f.indexOf(middle); return [f[(at + 1) % 3], f[(at + 2) % 3]]; }));
    const around = [[...next.keys()][0]];
    while (around.length < 6) around.push(next.get(around.at(-1)));
    const from = [0, 1, 2].reduce((best, i) => (far(around[i], around[i + 3]) > far(around[best], around[best + 3]) ? i : best), 0);
    const at = (i) => around[(from + i) % 6];
    leaves.push(at(0), at(2), at(4), at(2), at(3), at(4));
  }
  return { rest: new Uint32Array(rest), leaves };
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
      const light = (share, leafy) => {
        if (!LEAVES[node.getName()]) return lighter(primitive, share);
        const { rest, leaves } = leafless(primitive, LEAVES[node.getName()] * leafy);
        const bare = doc.createPrimitive().setIndices(doc.createAccessor().setType('SCALAR').setArray(rest));
        for (const name of ['POSITION', 'TEXCOORD_0']) bare.setAttribute(name, primitive.getAttribute(name));
        const index = new Uint32Array([...lighter(bare, share), ...leaves]);
        bare.dispose();
        return index;
      };
      const index = light(THIN[node.getName()] ?? FAR_SHARE, 1);
      far += index.length / 3;
      const copy = (index, kind) => {
        const twin = doc.createPrimitive().setMaterial(primitive.getMaterial())
          .setIndices(doc.createAccessor().setType('SCALAR').setArray(index).setBuffer(root.listBuffers()[0]));
        for (const name of primitive.listSemantics()) twin.setAttribute(name, primitive.getAttribute(name));
        scene.addChild(doc.createNode(`${node.getName()}_${kind}`).setMesh(doc.createMesh(`${node.getName()}_${kind}`).addPrimitive(twin)));
      };
      copy(index, 'far');
      if (LOW[node.getName()]) copy(light(LOW[node.getName()], 0.45), 'low');
      if (slim) primitive.setIndices(doc.createAccessor().setType('SCALAR').setArray(slim).setBuffer(root.listBuffers()[0]));
    }
  }
  await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'high', quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12, quantizeColor: 8 }));
  await io.write(`${TO}${car}.glb`, doc);
  console.log(`${car}: ${near} triangles, far ${far}, ${(statSync(`${TO}${car}.glb`).size / 1024).toFixed(0)} KB`);
}
