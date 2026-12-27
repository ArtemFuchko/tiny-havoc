// Writes the drawings of all stickers to a file that art/icons/stamps.py turns into toys: node scripts/stickers.mjs /tmp/stickers.json
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
const { PACKS } = await server.ssrLoadModule('/src/garage/packs/index.ts');
const { GOLDEN } = await server.ssrLoadModule('/src/garage/packs/golden.ts');
const all = Object.fromEntries([...PACKS, { stickers: GOLDEN }].flatMap(({ stickers }) => stickers.map(([id, , , parts]) => [id, parts])));
writeFileSync(process.argv[2] ?? '/tmp/stickers.json', JSON.stringify(all));
console.log(Object.keys(all).length, 'stickers');
await server.close();
