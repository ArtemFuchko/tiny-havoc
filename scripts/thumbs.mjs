// Takes the small pictures of cars and of things for the garages from the game itself: src/assets/thumbs/*.webp
// Usage: node scripts/thumbs.mjs [town | prizes]   (after something has changed its look; `town` takes only the things for the garages of the town and the shops,
// `prizes` the large ones of the same things for the screen of a present: src/assets/prizes/*.webp). More names behind it take only these.
import { mkdirSync, writeFileSync } from 'node:fs';
import { bytes, inStudio } from './studio.mjs';

const [only, ...names] = process.argv.slice(2);
const large = only === 'prizes';
await inStudio(...(large ? [1200, 750] : [480, 300]), async (page) => {
  const pictures = await page.evaluate(async ([only, names]) => {
    const { SPECS, carAlone, propAlone, outlined } = window.studio;
    const [{ setOf }, { THINGS }, { STAGES }, { topOf }, { SHOPS }] = await Promise.all(['maps/kit', 'town/things', 'town/plots', 'town/tops', 'town/shops'].map((file) => import(`/src/${file}.ts`)));
    const shrink = (source) => {
      const small = Object.assign(document.createElement('canvas'), { width: 240, height: 150 });
      const c = small.getContext('2d');
      c.imageSmoothingQuality = 'high';
      c.drawImage(source, 0, 0, 240, 150);
      return small.toDataURL('image/webp', 0.82);
    };
    const out = {};
    const [size, line, prefix] = only === 'prizes' ? [560, 19, ''] : [128, 4.5, 'town_'];
    const parts = only === 'prizes' ? [] : [...Object.values(SHOPS).flat().map((s) => s.id), ...SPECS.flatMap(({ name }) => [...STAGES.map(({ id }) => `${name.toLowerCase()}_${id}`), topOf(name).id, `f_${name.toLowerCase()}`, `g_${name.toLowerCase()}`])];
    for (const id of [...THINGS.map((t) => t.id), ...parts].filter((id) => !names.length || names.includes(id))) out[prefix + id] = outlined(await propAlone(setOf(id), id, -62, id === 'starmat' ? 1.9 : 0.95), size, line).toDataURL('image/webp', 0.82);
    if (only) return out;
    for (const { name } of SPECS) {
      const file = name.toLowerCase();
      out[file] = shrink(await carAlone(name, [12, 6.2, 9.5], [0.1, 1.05, 0], 18.5));
      out[`tab_${file}`] = outlined(await carAlone(name, [14, 6.4, 6.2], [0.1, 1.3, 0], 21), 208, 8.5).toDataURL('image/webp', 0.82); // the line is as thick as in art/icons
    }
    return out;
  }, [only, names]);
  const folder = `src/assets/${large ? 'prizes' : 'thumbs'}`;
  mkdirSync(folder, { recursive: true });
  for (const [name, data] of Object.entries(pictures)) {
    writeFileSync(`${folder}/${name}.webp`, bytes(data));
    console.log(name, `${(bytes(data).length / 1024).toFixed(1)} KB`);
  }
});
