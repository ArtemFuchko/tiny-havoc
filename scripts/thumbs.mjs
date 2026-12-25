// Takes the small pictures of cars, maps and things of the desk for the menu from the game itself: src/assets/thumbs/*.webp
// Usage: node scripts/thumbs.mjs [things | home]   (after something has changed its look; `things` takes only those of the desk, `home` those of the player's garage)
import { mkdirSync, writeFileSync } from 'node:fs';
import { bytes, inStudio } from './studio.mjs';

const VIEWS = {
  garage: [[-190, 78, 40], [40, -14, -40]],
  street: [[150, 74, 120], [-40, -8, -30]],
  desk: [[-40, 120, 236], [36, 0, 10]],
};
/** Cards of the garage: set, thing, turn, height of the camera. The walls and the roof have toys from art/icons. */
const HOME = {
  junk: ['homenew', 'homebin', -20, 0.8], floor: ['homesoft', 'tiles', 12], lamps: ['homesoft', 'homelamp', 0, -0.35], bench: ['homenew', 'bench', -62, 0.8], gate: ['homenew', 'gate', -62, 0.6], sofa: ['homesoft', 'sofa', -62, 0.8],
  stage: ['homenew', 'turntable', 0, 1.1], shelf: ['homesoft', 'shelf', -62, 0.7], sign: ['homenew', ['sign', 'sign_on'], -62, 0.4], tank: ['aquarium', 'tank', -62, 0.7],
  ...Object.fromEntries(['orange', 'blue', 'green', 'pink', 'purple'].map((color) => [`fish_${color}`, ['aquarium', `fish_${color}`, 18, 0.35]])),
};
const only = process.argv[2];
await inStudio(480, 300, async (page) => {
  const pictures = await page.evaluate(async ([views, home, only]) => {
    const { SPECS, MAPS, openMap, mapReady, carAlone, propAlone, outlined, look, glass, R } = window.studio;
    const [{ DESK_THINGS }, { setOf }] = await Promise.all([import('/src/builder/catalog.ts'), import('/src/maps/kit.ts')]);
    const shrink = (source) => {
      const small = Object.assign(document.createElement('canvas'), { width: 240, height: 150 });
      const c = small.getContext('2d');
      c.imageSmoothingQuality = 'high';
      c.drawImage(source, 0, 0, 240, 150);
      return small.toDataURL('image/webp', 0.82);
    };
    const out = {};
    if (only !== 'things') for (const [id, thing] of Object.entries(home)) out[`home_${id}`] = outlined(await propAlone(...thing), 144, 5).toDataURL('image/webp', 0.84);
    if (only === 'home') return out;
    for (const { id, prop } of DESK_THINGS) out[`thing_${id}`] = outlined(await propAlone(setOf(prop), prop, id === 'clock' ? -64 : 20), 128, 4.5).toDataURL('image/webp', 0.82);
    if (only) return out;
    for (const { name } of SPECS) {
      const file = name.toLowerCase();
      out[file] = shrink(await carAlone(name, [12, 6.2, 9.5], [0.1, 1.05, 0], 18.5));
      out[`tab_${file}`] = outlined(await carAlone(name, [14, 6.4, 6.2], [0.1, 1.3, 0], 21), 208, 8.5).toDataURL('image/webp', 0.82); // the line is as thick as in art/icons
    }
    for (const map of MAPS) {
      openMap(map);
      await mapReady();
      look(...views[map.theme], 52);
      R.render();
      out[map.theme] = shrink(glass);
    }
    return out;
  }, [VIEWS, HOME, only]);
  mkdirSync('src/assets/thumbs', { recursive: true });
  for (const [name, data] of Object.entries(pictures)) {
    writeFileSync(`src/assets/thumbs/${name}.webp`, bytes(data));
    console.log(name, `${(bytes(data).length / 1024).toFixed(1)} KB`);
  }
});
