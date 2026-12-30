import { expect, test, type Page } from '@playwright/test';

const SLOW = 120_000; // CI draws on the CPU and moves a car by 40 ms of race per frame, so a few metres can take a minute

type Snap = { running: boolean; progress: number };
const snap = (page: Page): Promise<Snap> => page.evaluate(() => (window as unknown as { __havoc: () => Snap }).__havoc());

/** The garage of a car is behind the town. */
async function openYard(page: Page): Promise<void> {
  await expect(page.locator('#start')).toBeEnabled({ timeout: SLOW });
  await page.locator('[data-tab=town]').click();
  await page.locator('.sign.active').dispatchEvent('click'); // it never stands still
}

// Without a graphics card HIGH would take minutes, so the tests play with AUTO.
// Whoever has raced before chooses a track, a new player would go straight into the race that teaches.
test.beforeEach(({ page }) => page.addInitScript(() => {
  localStorage.setItem('tiny-havoc-quality', 'auto');
  if (!localStorage.getItem('tiny-havoc-career')) localStorage.setItem('tiny-havoc-career', JSON.stringify({ races: 7, lastGift: 7, greeted: new Date().toLocaleDateString('sv') })); // this day has been welcomed
}));

test('the picture of a new player fits his device', async ({ context }) => {
  const page = await context.newPage();
  await page.goto('/?track=tyre&car=military');
  await expect(page.locator('[data-quality=auto]')).toHaveAttribute('aria-pressed', 'true', { timeout: SLOW });
});

test('the first race teaches and brings a present', async ({ context }) => {
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => localStorage.setItem('tiny-havoc-quality', 'auto'));
  await page.goto('/?car=tank');
  await expect(page.locator('#start')).toBeEnabled({ timeout: SLOW });
  await page.locator('#start').click(); // no choice of tracks before the first race
  await expect(page.locator('#overlay')).toBeHidden({ timeout: SLOW });
  await expect(page.locator('#lesson')).toContainText('Steer', { timeout: SLOW });
  expect(errors).toEqual([]);
});

test('game loads, starts and the car drives', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

  await page.goto('/?track=tyre&car=military');
  if (info.project.name === 'mobile') {
    // An upright phone gets the "rotate" screen instead of the game.
    await expect(page.locator('#rotate')).toBeVisible();
    await page.setViewportSize({ width: 844, height: 390 });
  }
  await expect(page.locator('#rotate')).toBeHidden();
  await expect(page.locator('#start')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('#track')).toBeInViewport({ ratio: 1 });
  await page.locator('#start').click(); // one tap and the race begins
  await expect(page.locator('#overlay')).toBeHidden({ timeout: SLOW });
  expect((await snap(page)).running).toBe(true);
  const before = await snap(page);
  await expect(page.locator('#countdown')).toBeHidden({ timeout: SLOW }); // wait for the actual race start

  // The car accelerates by itself.
  await expect.poll(async () => (await snap(page)).progress - before.progress, { timeout: SLOW }).toBeGreaterThan(3);

  // The race stands still on the pause screen.
  await page.locator('#pause-button').click();
  await expect(page.locator('#pause')).toBeVisible();
  const paused = await snap(page);
  await page.waitForTimeout(1000);
  expect((await snap(page)).progress).toBe(paused.progress);
  await page.locator('#resume').click();
  await expect(page.locator('#pause')).toBeHidden();

  await page.screenshot({ path: info.outputPath('gameplay.png') });
  await info.attach('gameplay', { path: info.outputPath('gameplay.png'), contentType: 'image/png' });
  expect(errors).toEqual([]);
});

test('leaving during the countdown takes the numbers away', async ({ page }) => {
  await page.goto('/?track=tyre&car=military');
  await expect(page.locator('#start')).toBeEnabled({ timeout: SLOW });
  // The countdown lasts three seconds and CI may need longer for one picture, so the page itself stops the race with the first number.
  await page.evaluate(() => {
    const numbers = document.querySelector('#countdown') as HTMLElement;
    new MutationObserver((_, watcher) => {
      if (numbers.classList.contains('hidden')) return;
      watcher.disconnect();
      document.querySelector<HTMLElement>('#pause-button')?.click();
    }).observe(numbers, { attributes: true, childList: true });
  });
  await page.locator('#start').click();
  await expect(page.locator('#pause')).toBeVisible({ timeout: SLOW });
  await expect(page.locator('#countdown')).toBeVisible();
  await page.locator('#leave').click();
  await expect(page.locator('#overlay')).toBeVisible();
  await expect(page.locator('#countdown')).toBeHidden();
});

test('the last car waits, and NEXT is always a new track', async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('tiny-havoc')) localStorage.setItem('tiny-havoc-career', JSON.stringify({ races: 2, raced: ['First Snow', 'Frozen River'], greeted: new Date().toLocaleDateString('sv') }));
  });
  await page.goto('/');
  const car = await page.locator('#overlay').getAttribute('data-car');
  expect(car).toBeTruthy(); // drawn by chance
  await expect(page.locator('#track b')).toHaveText('Gift Run');
  await expect(page.locator('#track img').first()).toHaveAttribute('src', /mode_hunt/); // a new mode on the way
  await page.reload();
  await expect(page.locator('#overlay')).toHaveAttribute('data-car', car ?? '');
  await page.locator('#next').click();
  const other = await page.locator('#overlay').getAttribute('data-car');
  expect(other).not.toBe(car);
  await page.reload();
  await expect(page.locator('#overlay')).toHaveAttribute('data-car', other ?? '');
});

test('a new day shows what waits', async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem('came')) return;
    sessionStorage.setItem('came', 'yes');
    localStorage.setItem('tiny-havoc-career', JSON.stringify({ races: 7, lastGift: 7, giftDay: '2026-01-01' })); // the last race was on another day
  });
  await page.goto('/');
  await expect(page.locator('#new-day')).toBeVisible({ timeout: SLOW });
  await expect(page.locator('#day-tasks li')).toHaveCount(3);
  await page.locator('#day-later').click();
  await page.reload();
  await expect(page.locator('#start')).toBeEnabled({ timeout: SLOW });
  await expect(page.locator('#new-day')).toBeHidden(); // once a day
});

test('the game speaks the language of the device', async ({ browser }) => {
  const telegram = `#tgWebAppData=${encodeURIComponent(`user=${encodeURIComponent('{"id":1,"language_code":"de"}')}`)}`;
  for (const [locale, address, word] of [['uk-UA', '/', 'ГРАТИ'], ['pt-BR', '/', 'JOGAR'], ['ar', '/', 'PLAY'], ['uk-UA', `/${telegram}`, 'SPIELEN']] as const) {
    const context = await browser.newContext({ locale, viewport: { width: 640, height: 360 } });
    const page = await context.newPage();
    await page.goto(address);
    await expect(page.locator('#start')).toHaveText(word, { timeout: SLOW });
    if (word === 'ГРАТИ') { // another one can be chosen, and it stays
      await page.locator('[data-open-settings]').first().click();
      await page.locator('#open-languages').click();
      await page.locator('[data-lang=ja]').click();
      await expect(page.locator('#start')).toHaveText('プレイ', { timeout: SLOW });
      await page.reload();
      await expect(page.locator('html')).toHaveAttribute('lang', 'ja', { timeout: SLOW });
    }
    await context.close();
  }
});

test('a world has five tracks and four modes', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.addInitScript(() => localStorage.setItem('tiny-havoc-medals', JSON.stringify({ Cute: { 'First Snow': { race: 5 } } })));
  await page.goto('/?track=first&car=tank');
  await expect(page.locator('#track b')).toHaveText('First Snow');
  await page.locator('#track').click();
  await expect(page.locator('.pad')).toHaveCount(5);
  await expect(page.locator('#world-all b')).toHaveText('2/480');
  // A race opens the next track, a medal the next mode, with any car. The track of the day is always open.
  await expect(page.locator('.pad:not(.locked)').nth(1)).toHaveAttribute('aria-label', 'Frozen River');
  await page.locator('.mode.hunt').click();
  await expect(page.locator('#world-goals li')).toHaveCount(3);
  await page.locator('#world-back').click(); // the menu keeps what was chosen
  await expect(page.locator('#track img').first()).toHaveAttribute('src', /mode_hunt/);
  await page.locator('#start').click();
  await expect(page.locator('#overlay')).toBeHidden({ timeout: SLOW });
  await expect(page.locator('#lap')).toHaveText('1:15');
  await page.keyboard.down('KeyW');
  await expect.poll(async () => (await snap(page)).progress, { timeout: SLOW }).toBeGreaterThan(1);
  await page.screenshot({ path: info.outputPath('winter.png') });
  expect(errors).toEqual([]);
});

test('cups, tasks of the day and a surprise box', async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('tiny-havoc-career')?.includes('cups')) localStorage.setItem('tiny-havoc-career', JSON.stringify({ cups: { Tank: 50, Cute: 15 }, best: 1, boxes: 1, races: 7, greeted: new Date().toLocaleDateString('sv') }));
  });
  await page.goto('/?track=first&car=tank');
  await expect(page.locator('#league-button b')).toHaveText('65', { timeout: SLOW });
  await page.locator('#league-button').click();
  await expect(page.locator('#league-name')).toHaveText('Wooden league');
  await expect(page.locator('#today li')).toHaveCount(3);
  await expect(page.locator('#week .way b')).toContainText('0 / ');
  await page.locator('#open-box').click();
  await page.locator('#gift-go').click();
  await expect(page.locator('#gift-prize')).toBeVisible();
  await page.locator('#gift-go').click();
  await expect(page.locator('#gift')).toBeHidden();
  const saved = await page.evaluate(() => [localStorage.getItem('tiny-havoc-career') ?? '', localStorage.getItem('tiny-havoc') ?? ''].map((text) => JSON.parse(text)));
  expect(saved[0].boxes).toBe(0);
  expect(saved[1].coins > 10_000 || saved[1].owned.length === 1).toBe(true);
});

test('stars build a garage and put things around it', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.addInitScript(() => {
    if (!localStorage.getItem('tiny-havoc')) localStorage.setItem('tiny-havoc', JSON.stringify({ coins: 190, tested: true }));
    // Stars that went into the garage before the town come back.
    if (!localStorage.getItem('tiny-havoc-town')) localStorage.setItem('tiny-havoc-home', JSON.stringify({ fixed: ['junk'] }));
  });
  await page.goto('/?car=tank');
  await expect(page.locator('#coins')).toHaveText('250', { timeout: SLOW });
  await expect(page.locator('[data-tab=town]')).not.toHaveClass(/waiting/); // enough stars for something is no reason to call
  await openYard(page);
  await page.locator('#info .main').click(); // the walls
  await expect(page.locator('#coins')).toHaveText('150');
  await page.locator('[data-shelf=garden]').click();
  await page.locator('[data-thing=sapling]').click();
  await page.locator('[data-act=turn]').click();
  await page.locator('#info .main').click();
  await expect(page.locator('#coins')).toHaveText('125');
  await page.reload();
  await openYard(page);
  await expect(page.locator('#info .about')).toContainText('1 of 150');
  await expect(page.locator('.town-thing.step')).toHaveAttribute('aria-label', 'BUILD: Gate');
  expect(errors).toEqual([]);
});

test('old pieces of fence come back as stars, a fence has levels, a path is drawn', async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('tiny-havoc-town')) return;
    localStorage.setItem('tiny-havoc', JSON.stringify({ coins: 1000, tested: true }));
    const things = [{ id: 't_fence', x: -4, z: -4, turn: 0 }, { id: 'tree', x: 2, z: 4, turn: 0 }, { id: 'sapling', x: -4.5, z: -4, turn: 0 }]; // two of them inside the garage
    localStorage.setItem('tiny-havoc-town', JSON.stringify({ plots: { Tank: { stage: 3, things } }, stock: {}, had: ['t_fence', 'tree'] }));
  });
  await page.goto('/?car=tank');
  await expect(page.locator('#start')).toBeEnabled({ timeout: SLOW });
  await openYard(page);
  await expect(page.locator('#info')).toContainText('60 stars came back');
  await expect(page.locator('#coins')).toHaveText('1060');
  await page.locator('.town-thing.step').click(); // more land
  await page.locator('#info .main').click();
  await expect(page.locator('#coins')).toHaveText('660');
  await page.locator('.town-thing.fence').click();
  await page.locator('#info .main').click();
  await expect(page.locator('#coins')).toHaveText('510');
  const tank = await page.evaluate(() => (JSON.parse(localStorage.getItem('tiny-havoc-town') ?? '{}') as { plots: Record<string, { land: number; fence: number; things: { id: string; x: number; z: number }[] }> }).plots.Tank);
  expect(tank?.things.find(({ id }) => id === 'sapling')?.z).toBeGreaterThan(-0.7); // nothing stays inside a garage
  expect([tank?.land, tank?.fence]).toEqual([1, 1]);
  expect(tank?.things.map(({ id }) => id)).toEqual(['tree', 'sapling']);
  await expect(page.locator('.town-thing.top')).toContainText('0/50');
  // A brush is bought once, then the ground is drawn with it and one stroke can be taken back.
  await page.locator('[data-shelf=draw]').click();
  await page.locator('[data-brush=slabs]').click();
  await page.locator('#info .main').click();
  await expect(page.locator('#coins')).toHaveText('460');
  await page.waitForTimeout(1500); // the camera rises
  await page.mouse.move(560, 330);
  await page.mouse.down();
  await page.mouse.move(700, 400, { steps: 8 });
  await page.mouse.up();
  const drawing = (): Promise<string | undefined> => page.evaluate(() => (JSON.parse(localStorage.getItem('tiny-havoc-town') ?? '{}') as { plots: Record<string, { soil?: string }> }).plots.Tank?.soil);
  await expect.poll(async () => (await drawing())?.includes('.1')).toBe(true);
  await page.locator('[data-act=undo]').click();
  await expect.poll(drawing).toBeUndefined();
});

test('every world has its own town, shops bring stars', async ({ page }) => {
  test.slow(); // the whole town in sight, drawn on a CPU
  await page.addInitScript(() => {
    if (localStorage.getItem('tiny-havoc-town')) return;
    localStorage.setItem('tiny-havoc', JSON.stringify({ coins: 1000, tested: true }));
    localStorage.setItem('tiny-havoc-town', JSON.stringify({ plots: { Tank: { stage: 1, things: [], levels: true, rules: 2 } }, stock: {}, had: [] }));
  });
  await page.goto('/?car=tank');
  await expect(page.locator('#start')).toBeEnabled({ timeout: SLOW });
  await page.locator('[data-tab=town]').click();
  await expect(page.locator('#town-name b')).toHaveText('YARD TOWN');
  await page.locator('[data-shop=shop_tyres]').click();
  await page.locator('#info .main').click();
  await expect(page.locator('#coins')).toHaveText('700');
  await page.locator('[data-shop=shop_tyres]').dispatchEvent('click'); // the first stars wait at once, their sign never stands still
  await expect(page.locator('#coins')).toHaveText('715');
  await expect(page.locator('[data-shop=shop_tyres]')).toHaveCount(0);
  // The jungle is still closed and says for a moment what it needs.
  expect(await page.evaluate(() => {
    document.querySelector<HTMLElement>('#next')?.click();
    return document.querySelector('#town-name')?.textContent;
  })).toContain('30 medals');
  await page.locator('#previous').click();
  await expect(page.locator('#town-name b')).toHaveText('WINTER TOWN');
  // Nothing has come along, and without a medal the plot is not there yet.
  await page.locator('.sign.active').dispatchEvent('click'); // it never stands still
  await expect(page.locator('#info')).toContainText('Win a medal with Tank');
  await expect(page.locator('.town-thing')).toHaveCount(0);
});

test('the town of the jungle grows a flower and sells its own things', async ({ page }) => {
  test.slow();
  await page.addInitScript(() => {
    if (localStorage.getItem('tiny-havoc-town-jungle')) return;
    localStorage.setItem('tiny-havoc', JSON.stringify({ coins: 2000, tested: true }));
    localStorage.setItem('tiny-havoc-place', 'jungle');
    localStorage.setItem('tiny-havoc-medals', JSON.stringify({ Tank: Object.fromEntries(['Mushroom Hop', 'Monkey Toll', 'Coconut Rush'].map((track) => [track, { race: 7, hunt: 7, ghost: 7, knockout: 7 }])) }));
    localStorage.setItem('tiny-havoc-town-jungle', JSON.stringify({ plots: { Tank: { stage: 3, things: [], levels: true, rules: 2 } }, stock: { a_totem: 1 }, had: [], brushes: ['pond'] }));
  });
  await page.goto('/?car=tank');
  await expect(page.locator('#start')).toBeEnabled({ timeout: SLOW });
  await page.locator('[data-tab=town]').click();
  await expect(page.locator('#town-name b')).toHaveText('JUNGLE TOWN');
  await page.locator('[data-shop=shop_juice]').dispatchEvent('click');
  await page.locator('#info .main').click();
  await expect(page.locator('#coins')).toHaveText('1700');
  await page.locator('.sign.active').dispatchEvent('click');
  await page.locator('[data-thing=a_totem]').click();
  await page.locator('#info .main').click();
  const standing = await page.evaluate(() => (JSON.parse(localStorage.getItem('tiny-havoc-town-jungle') ?? '{}') as { plots: Record<string, { things: { id: string }[] }> }).plots.Tank?.things.map(({ id }) => id));
  expect(standing).toEqual(['a_totem']);
  await page.locator('[data-shelf=draw]').click();
  await expect(page.locator('[data-brush]')).toHaveCount(9); // eight brushes and the rubber
});

test('a computer needs no mouse', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('tiny-havoc-place', 'yard')); // the plots of the winter town open with medals
  await page.goto('/?track=tyre&car=military');
  await expect(page.locator('#start')).toBeEnabled({ timeout: SLOW });
  await page.locator('#overlay [data-open-help]').click();
  await expect(page.locator('#help kbd').first()).toBeVisible();
  await page.keyboard.press('Space');
  await expect(page.locator('#help')).toBeHidden();
  await page.keyboard.press('Digit2');
  await page.keyboard.press('Digit4');
  await expect(page.locator('.town-thing.step')).toBeVisible();
  await page.keyboard.press('Digit1');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#overlay')).toHaveAttribute('data-car', 'Cute'); // along the street
  await expect(page.locator('#start')).toBeEnabled({ timeout: SLOW });
  await page.keyboard.press('KeyM');
  await expect(page.locator('#world')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#world')).toBeHidden();
  await page.keyboard.press('Space');
  await expect(page.locator('#overlay')).toBeHidden({ timeout: SLOW });
  await page.keyboard.press('Escape');
  await expect(page.locator('#pause')).toBeVisible();
  await page.keyboard.press('Space');
  await expect(page.locator('#pause')).toBeHidden();
  expect((await snap(page)).running).toBe(true);
});

test('the card of a car ends above PLAY on a low screen', async ({ page }) => {
  await page.setViewportSize({ width: 776, height: 328 }); // a phone with the bars of a browser
  for (const [car, lang] of [['speedster', 'uk'], ['cute', 'uk'], ['tank', 'de']] as const) {
    await page.goto(`/?track=first&car=${car}&lang=${lang}`);
    await expect(page.locator('#start')).toBeEnabled({ timeout: SLOW });
    const low = await page.evaluate(() => {
      const [card, button] = ['#info', '#start'].map((id) => document.querySelector<HTMLElement>(id));
      return card && button ? card.offsetTop + card.offsetHeight - button.offsetTop : 999;
    });
    expect(low, `${car} in ${lang}`).toBeLessThanOrEqual(0);
  }
});

test('nothing covers the tracks of a world on a low screen', async ({ page }) => {
  await page.setViewportSize({ width: 776, height: 328 });
  await page.goto('/?all&track=oil&car=pirate&lang=uk');
  await page.locator('#track').click();
  for (const mode of ['race', 'hunt', 'ghost', 'knockout']) {
    await page.locator(`.mode.${mode}`).click();
    const covered = await page.evaluate(() => {
      const box = (e: Element): DOMRect => e.getBoundingClientRect();
      const front = [...document.querySelectorAll('.mode, #world-goals, #go')].map(box);
      const words = [...document.querySelectorAll('.pad')].flatMap((pad) => [...pad.querySelectorAll('b, span')].map((part) => ({ name: pad.getAttribute('aria-label'), at: box(part) })));
      return words.filter(({ at }) => front.some((f) => Math.min(at.right, f.right) - Math.max(at.left, f.left) > 3 && Math.min(at.bottom, f.bottom) - Math.max(at.top, f.top) > 3)).map(({ name }) => name);
    });
    expect(covered, mode).toEqual([]);
    const over = await page.locator('#world-goals').evaluate((card) => Math.max(...[...card.querySelectorAll('span')].map((s) => s.getBoundingClientRect().right)) - card.getBoundingClientRect().right);
    expect(over, mode).toBeLessThan(0);
  }
});

test('style and the hall of triumph', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.addInitScript(() => {
    if (localStorage.getItem('tiny-havoc-medals')) return;
    localStorage.setItem('tiny-havoc-career', JSON.stringify({ races: 3, greeted: new Date().toLocaleDateString('sv') }));
    localStorage.setItem('tiny-havoc-golden', JSON.stringify({ winter: { caught: ['Tank'] }, yard: { caught: ['Tank'] }, jungle: { caught: ['Tank'] } }));
    localStorage.setItem('tiny-havoc-medals', JSON.stringify({ Tank: { 'First Snow': { race: 7, hunt: 3 } } }));
  });
  await page.goto('/?car=tank&map=first');
  await expect(page.locator('#start')).toBeEnabled({ timeout: SLOW });
  await page.locator('[data-tab=style]').click();
  await expect(page.locator('#wardrobe')).toBeVisible();
  await page.locator('#options .option').nth(3).click();
  await expect(page.locator('#options .option').nth(3)).toHaveClass(/active/);
  await expect(page.locator('.option.sticker')).toHaveCount(0);
  await page.locator('[data-kind=stickers]').click();
  await page.locator('.option.sticker.on-sale').first().click();
  await expect(page.locator('#info .offer .plate').first()).toBeVisible();
  await page.locator('[data-kind=paint]').click();
  await page.locator('#rider').click(); // the golden penguin leaves the roof
  await expect(page.locator('#rider')).toHaveClass(/off/);
  await expect(page.locator('[data-tab=hall]')).toHaveClass(/waiting/);
  await page.locator('[data-tab=hall]').click();
  await expect(page.locator('#info .statue')).toHaveText('A statue waits under the cloth', { timeout: SLOW }); // all cars are seen first, then the camera goes to what is new
  await expect(page.locator('#info .statue')).toHaveText('Wooden statue', { timeout: SLOW * 2 }); // the first cloth flies off by itself
  await expect(page.locator('[data-tab=hall]')).not.toHaveClass(/waiting/);
  await page.locator('#next').click();
  await expect(page.locator('#info .statue')).toHaveText('Medals in Winter make it grow');
  await page.locator('[data-tab=hall]').click();
  await expect(page.locator('#next')).toBeHidden();
  await page.locator('[data-tab=town]').click();
  await expect(page.locator('#overlay')).toHaveAttribute('data-open', 'town');
});

for (const [track, title] of [['frozen', 'the tunnel under the ice works'], ['gift', 'the giant present works'], ['blizzard', 'the cup with its avalanche works'],
  ['scrap', 'the scrap press works'], ['rusty', 'the pipe one can drive on the ceiling of works'], ['oil', 'the bridge without its middle works'], ['wrench', 'the giant truck works'],
  ['mushroom', 'the mushrooms work'], ['monkey', 'the monkeys work'], ['coconut', 'the coconuts work'], ['elephant', 'the elephant and the waterfall work'], ['serpent', 'the giant snake works']] as const) {
  test(title, async ({ page }, info) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.goto(`/?track=${track}`);
    await page.locator('#start').click(); // waits until the models have arrived
    await expect(page.locator('#overlay')).toBeHidden({ timeout: SLOW });
    await page.keyboard.down('KeyW');
    await expect.poll(async () => (await snap(page)).progress, { timeout: SLOW }).toBeGreaterThan(3);
    await page.screenshot({ path: info.outputPath(`${track}.png`) });
    expect(errors).toEqual([]);
  });
}
