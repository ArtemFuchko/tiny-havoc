// Races bots against each other with the real game rules and prints how often every car wins.
// Usage: npm run balance -- 400 [garage | street | desk | stadium | winter1 ... winter5]
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

const races = Number(process.argv[2] ?? 200);
const map = process.argv[3] ?? 'garage';
const server = await createServer({ server: { port: 5198 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
page.on('pageerror', (e) => console.error(e.message));
await page.route('**/balance.html', (route) => route.fulfill({ contentType: 'text/html', body: '<canvas id="game"></canvas>' }));
await page.goto('http://localhost:5198/balance.html');
const { table, seconds } = await page.evaluate(async ([count, map]) => {
  const [{ setGrid, stepRace }, { state }, { useTrack }, { buildPickups }, plans] = await Promise.all([import('/src/scenes/rules.ts'), import('/src/core/state.ts'), import('/src/maps/track.ts'), import('/src/weapons/pickups.ts'), import(`/src/maps/plans/${map.replace(/\d/, '')}.ts`)]);
  const world = plans[map.replace(/\d/, '').toUpperCase()];
  useTrack(Array.isArray(world) ? world[Number(map.at(-1)) - 1] : world);
  buildPickups();
  const total = {};
  let time = 0;
  for (let n = 0; n < count; n++) {
    setGrid(null);
    const spins = new Map();
    const stunned = new Set();
    while (state.finishOrder.length < 8 && state.elapsed < 300) {
      stepRace(1 / 40, () => ({ steer: 0, throttle: 0 }));
      for (const r of state.racers) {
        if (r.stun > 0 && !stunned.has(r)) {
          stunned.add(r);
          spins.set(r, (spins.get(r) ?? 0) + 1);
        } else if (r.stun <= 0) stunned.delete(r);
      }
      if (state.finishOrder.length === 1 && !state.first) time += (state.first = state.elapsed);
    }
    state.first = 0;
    state.finishOrder.forEach((r, i) => {
      const t = (total[r.spec.name] ??= { wins: 0, top3: 0, place: 0, last: 0, spins: 0 });
      t.wins += i === 0 ? 1 : 0;
      t.top3 += i < 3 ? 1 : 0;
      t.last += i === 7 ? 1 : 0;
      t.place += i + 1;
      t.spins += spins.get(r) ?? 0;
    });
    if (n % 20 === 0) await new Promise((r) => setTimeout(r));
  }
  const share = (v) => `${((v / count) * 100).toFixed(1)}%`;
  const rows = Object.entries(total).sort((a, b) => b[1].wins - a[1].wins);
  return {
    seconds: (time / count).toFixed(1),
    table: Object.fromEntries(rows.map(([name, t]) => [name, { wins: share(t.wins), top3: share(t.top3), last: share(t.last), 'average place': (t.place / count).toFixed(2), 'spins per race': (t.spins / count).toFixed(2) }])),
  };
}, [races, map]);
console.log(`${map}: ${races} races, winner's time ${seconds} s, fair share of wins is 12.5%`);
console.table(table);
await browser.close();
await server.close();
