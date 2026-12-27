import { expect, test, type Page } from '@playwright/test';

const SLOW = 120_000; // CI draws on the CPU and moves a car by 40 ms of race per frame, so a few metres can take a minute

type Snap = { running: boolean; progress: number };
const snap = (page: Page): Promise<Snap> => page.evaluate(() => (window as unknown as { __havoc: () => Snap }).__havoc());

// Without a graphics card HIGH would take minutes, so the tests play with AUTO.
// Whoever has raced before chooses a track, a new player would go straight into the race that teaches.
test.beforeEach(({ page }) => page.addInitScript(() => {
  localStorage.setItem('tiny-havoc-quality', 'auto');
  if (!localStorage.getItem('tiny-havoc-career')) localStorage.setItem('tiny-havoc-career', JSON.stringify({ races: 7, lastGift: 7 }));
}));

test('a new player gets the best picture', async ({ context }, info) => {
  test.skip(info.project.name === 'mobile', 'one screen size is enough');
  const page = await context.newPage();
  await page.goto('/?track=garage&car=military');
  await expect(page.locator('[data-quality=high]')).toHaveAttribute('aria-pressed', 'true', { timeout: SLOW });
});

test('the first race teaches and brings a present', async ({ context }, info) => {
  test.skip(info.project.name === 'mobile', 'one screen size is enough');
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => localStorage.setItem('tiny-havoc-quality', 'auto'));
  await page.goto('/?car=tank');
  await expect(page.locator('#start')).toBeEnabled({ timeout: SLOW });
  await page.locator('#start').click(); // no choice of tracks before the first race
  await expect(page.locator('#overlay')).toBeHidden({ timeout: SLOW });
  await expect(page.locator('#lesson')).toContainText('steer', { timeout: SLOW });
  expect(errors).toEqual([]);
});

test('game loads, starts and the car drives', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

  await page.goto('/?track=garage&car=military');
  if (info.project.name === 'mobile') {
    // An upright phone gets the "rotate" screen instead of the game.
    await expect(page.locator('#rotate')).toBeVisible();
    await page.setViewportSize({ width: 844, height: 390 });
  }
  await expect(page.locator('#rotate')).toBeHidden();
  await expect(page.locator('#start')).toBeInViewport({ ratio: 1 });
  await page.locator('#start').click();
  await expect(page.locator('#go')).toBeInViewport({ ratio: 1 });
  await page.locator('#go').click();
  await expect(page.locator('#overlay')).toBeHidden({ timeout: SLOW });
  expect((await snap(page)).running).toBe(true);
  const before = await snap(page);
  await expect(page.locator('#countdown')).toBeHidden({ timeout: SLOW }); // wait for the actual race start

  // Phones accelerate by themselves, desktop holds W.
  if (info.project.name === 'desktop') await page.keyboard.down('KeyW');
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

test('leaving during the countdown takes the numbers away', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile', 'one screen size is enough');
  await page.goto('/?track=garage&car=military');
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
  await page.locator('#go').click();
  await expect(page.locator('#pause')).toBeVisible({ timeout: SLOW });
  await expect(page.locator('#countdown')).toBeVisible();
  await page.locator('#leave').click();
  await expect(page.locator('#overlay')).toBeVisible();
  await expect(page.locator('#countdown')).toBeHidden();
});

test('every visit brings another car and another map', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile', 'one screen size is enough');
  const seen: string[][] = [];
  for (let visit = 0; visit < 3; visit++) {
    await page.goto('/?all');
    const car = await page.locator('#overlay').getAttribute('data-car');
    await page.locator('#start').click();
    const map = await page.locator('.pad.active').getAttribute('aria-label');
    seen.push([car ?? '', map ?? '']);
  }
  for (const [i, [car, map]] of seen.entries()) {
    expect(car).toBeTruthy();
    expect(map).toBeTruthy();
    expect(car).not.toBe(seen[i - 1]?.[0]);
    expect(map).not.toBe(seen[i - 1]?.[1]);
  }
});

test('the game speaks the language of the device', async ({ browser }, info) => {
  test.skip(info.project.name === 'mobile', 'one screen size is enough');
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
  test.skip(info.project.name === 'mobile', 'one screen size is enough');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.addInitScript(() => localStorage.setItem('tiny-havoc-medals', JSON.stringify({ Cute: { 'First Snow': { race: 5 } } })));
  await page.goto('/?track=first&car=tank');
  await page.locator('#start').click();
  await expect(page.locator('.pad')).toHaveCount(5);
  await expect(page.locator('#world-all b')).toHaveText('2/480');
  // A medal opens the next track and the next mode, with any car. The track of the day is always open.
  await expect(page.locator('.pad:not(.locked)').nth(1)).toHaveAttribute('aria-label', 'Frozen River');
  await page.locator('.mode.hunt').click();
  await expect(page.locator('#world-goals li')).toHaveCount(3);
  await page.locator('#go').click();
  await expect(page.locator('#overlay')).toBeHidden({ timeout: SLOW });
  await expect(page.locator('#lap')).toHaveText('1:15');
  await page.keyboard.down('KeyW');
  await expect.poll(async () => (await snap(page)).progress, { timeout: SLOW }).toBeGreaterThan(1);
  await page.screenshot({ path: info.outputPath('winter.png') });
  expect(errors).toEqual([]);
});

test('cups, tasks of the day and a surprise box', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile', 'one screen size is enough');
  await page.addInitScript(() => {
    if (!localStorage.getItem('tiny-havoc-career')?.includes('cups')) localStorage.setItem('tiny-havoc-career', JSON.stringify({ cups: { Tank: 50, Cute: 15 }, best: 1, boxes: 1, races: 7 }));
  });
  await page.goto('/?track=garage&car=tank');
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

test('stars build a garage and put things around it', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile', 'one screen size is enough');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.addInitScript(() => {
    if (!localStorage.getItem('tiny-havoc')) localStorage.setItem('tiny-havoc', JSON.stringify({ coins: 190, tested: true }));
    // Stars that went into the garage before the town come back.
    if (!localStorage.getItem('tiny-havoc-town')) localStorage.setItem('tiny-havoc-home', JSON.stringify({ fixed: ['junk'] }));
  });
  await page.goto('/?car=tank');
  await expect(page.locator('[data-tab=home]')).toHaveClass(/waiting/, { timeout: SLOW });
  await expect(page.locator('#coins')).toHaveText('250');
  await page.locator('[data-tab=home]').click();
  await page.locator('#info .main').click(); // the walls
  await expect(page.locator('#coins')).toHaveText('150');
  await page.locator('[data-shelf=garden]').click();
  await page.locator('[data-thing=sapling]').click();
  await page.locator('[data-act=turn]').click();
  await page.locator('#info .main').click();
  await expect(page.locator('#coins')).toHaveText('125');
  await page.reload();
  await page.locator('[data-tab=home]').click();
  await expect(page.locator('#info .about')).toContainText('1 of 30');
  await expect(page.locator('.town-thing.step')).toHaveAttribute('aria-label', 'BUILD: Gate');
  expect(errors).toEqual([]);
});

test('old pieces of fence come back as stars, a fence has levels', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile', 'one screen size is enough');
  await page.addInitScript(() => {
    if (localStorage.getItem('tiny-havoc-town')) return;
    localStorage.setItem('tiny-havoc', JSON.stringify({ coins: 1000, tested: true }));
    const things = [{ id: 't_fence', x: -4, z: -4, turn: 0 }, { id: 'tree', x: 2, z: 4, turn: 0 }]; // a fence inside the garage
    localStorage.setItem('tiny-havoc-town', JSON.stringify({ plots: { Tank: { stage: 3, things } }, stock: {}, had: ['t_fence', 'tree'] }));
  });
  await page.goto('/?car=tank');
  await expect(page.locator('#start')).toBeEnabled({ timeout: SLOW });
  await page.locator('[data-tab=home]').click();
  await expect(page.locator('#info')).toContainText('60 stars came back');
  await expect(page.locator('#coins')).toHaveText('1060');
  await page.locator('.town-thing.step').click(); // more land
  await page.locator('#info .main').click();
  await expect(page.locator('#coins')).toHaveText('660');
  await page.locator('.town-thing.fence').click();
  await page.locator('#info .main').click();
  await expect(page.locator('#coins')).toHaveText('510');
  const tank = await page.evaluate(() => (JSON.parse(localStorage.getItem('tiny-havoc-town') ?? '{}') as { plots: Record<string, { land: number; fence: number; things: { id: string }[] }> }).plots.Tank);
  expect([tank?.land, tank?.fence]).toEqual([1, 1]);
  expect(tank?.things.map(({ id }) => id)).toEqual(['tree']);
  await expect(page.locator('.town-thing.top')).toContainText('0/50');
});

test('a computer needs no mouse', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile', 'phones have no keys');
  await page.goto('/?track=garage&car=military');
  await expect(page.locator('#start')).toBeEnabled({ timeout: SLOW });
  await page.locator('#overlay [data-open-help]').click();
  await expect(page.locator('#help kbd').first()).toBeVisible();
  await page.keyboard.press('Space');
  await expect(page.locator('#help')).toBeHidden();
  await page.keyboard.press('Digit4');
  await expect(page.locator('.town-thing.step')).toBeVisible();
  await page.keyboard.press('Digit3');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#overlay')).toHaveAttribute('data-car', 'Cute'); // along the street
  await expect(page.locator('#start')).toBeEnabled({ timeout: SLOW });
  await page.keyboard.press('Space');
  await expect(page.locator('#world')).toBeVisible();
  await page.keyboard.press('Space');
  await expect(page.locator('#overlay')).toBeHidden({ timeout: SLOW });
  await page.keyboard.press('Escape');
  await expect(page.locator('#pause')).toBeVisible();
  await page.keyboard.press('Space');
  await expect(page.locator('#pause')).toBeHidden();
  expect((await snap(page)).running).toBe(true);
});

test('style and the hall of triumph', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile', 'one screen size is enough');
  await page.setViewportSize({ width: 844, height: 390 });
  await page.addInitScript(() => {
    if (localStorage.getItem('tiny-havoc-medals')) return;
    localStorage.setItem('tiny-havoc-career', JSON.stringify({ races: 3 }));
    localStorage.setItem('tiny-havoc-golden', JSON.stringify({ winter: { caught: ['Tank'] } }));
    localStorage.setItem('tiny-havoc-medals', JSON.stringify({ Tank: { 'First Snow': { race: 7, hunt: 3 } } }));
  });
  await page.goto('/?car=tank&map=first');
  await expect(page.locator('#start')).toBeEnabled({ timeout: SLOW });
  await page.locator('[data-tab=style]').click();
  await expect(page.locator('#wardrobe')).toBeVisible();
  await page.locator('#options .option').nth(3).click();
  await expect(page.locator('#options .option').nth(3)).toHaveClass(/active/);
  await page.locator('#rider').click(); // the golden penguin leaves the roof
  await expect(page.locator('#rider')).toHaveClass(/off/);
  await expect(page.locator('[data-tab=hall]')).toHaveClass(/waiting/);
  await page.locator('[data-tab=hall]').click();
  await expect(page.locator('#info .statue')).toHaveText('Wooden statue');
  await expect(page.locator('[data-tab=hall]')).not.toHaveClass(/waiting/, { timeout: SLOW * 2 }); // unveiled
  await page.locator('#next').click();
  await expect(page.locator('#info .statue')).toHaveText('A statue waits under the cloth');
  await page.locator('[data-tab=town]').click();
  await expect(page.locator('#overlay')).toHaveAttribute('data-open', 'town');
});

test('a track drawn on the desk can be raced', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile', 'one screen size is enough');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/?track=school&car=military&build');
  await page.locator('[data-tab=maps]').click();
  await page.locator('.option.build').click();
  await expect(page.locator('#builder')).toBeVisible({ timeout: SLOW });
  // A book lands in the middle of the picture, on the free part of the desk.
  await page.locator('.thing').first().click();
  await page.locator('[data-act=ok]').click();
  await page.locator('[data-act=new]').click();
  const { width, height } = page.viewportSize() ?? { width: 1280, height: 720 };
  const at = (x: number, y: number): [number, number] => [x * width, y * height];
  await page.mouse.move(...at(0.2, 0.62));
  await page.mouse.down();
  for (const [x, y] of [[0.44, 0.62], [0.48, 0.7], [0.44, 0.78], [0.2, 0.78], [0.16, 0.7], [0.2, 0.63]] as const) await page.mouse.move(...at(x, y), { steps: 5 });
  await page.mouse.up();
  await expect(page.locator('#builder-hint')).toContainText('LOOKS GOOD');
  await page.locator('[data-act=ok]').click();
  await expect(page.locator('#builder-hint')).toHaveText('School desk 1');
  await page.locator('[data-act=race]').click();
  await expect(page.locator('#countdown')).toBeVisible({ timeout: SLOW });
  expect((await snap(page)).running).toBe(true);
  expect(errors).toEqual([]);
  // It is still there after the page has been opened again.
  await page.goto('/?track=school&car=military&build');
  await page.locator('[data-tab=maps]').click();
  await page.locator('.flip.down').click();
  await expect(page.locator('#options .active')).toHaveAttribute('aria-label', 'School desk 1');
  // Five tracks, two of them from the time when players typed the names. A new one takes the number that is missing.
  await page.evaluate(() => {
    const world = JSON.parse(localStorage.getItem('tiny-havoc-desk') ?? '{}');
    const [{ drawn, plan }] = world.tracks;
    world.tracks = ['School desk 1', 'My road', 'School desk 5', 'School desk 2', 'Another'].map((name) => ({ drawn, plan: { ...plan, name } }));
    localStorage.setItem('tiny-havoc-desk', JSON.stringify(world));
  });
  await page.goto('/?track=school&car=military&build');
  await page.locator('[data-tab=maps]').click();
  await page.locator('.option.build').click();
  await expect(page.locator('#builder')).toBeVisible({ timeout: SLOW });
  const chips = page.locator('#builder-tracks .chip');
  await expect(chips).toHaveText(['1', '2', '3', '4', '5']);
  await chips.nth(2).click();
  await expect(page.locator('#builder-hint')).toHaveText('School desk 3');
  await page.locator('[data-act=delete]').click();
  await expect(chips).toHaveText(['1', '2', '4', '5']);
  await page.locator('[data-act=new]').click();
  await expect(chips).toHaveText(['1', '2', '3', '4', '5']);
  await expect(page.locator('#builder-tracks .chip.active')).toHaveText('3');
});

for (const [track, title] of [['frozen', 'the tunnel under the ice works'], ['gift', 'the giant present works'], ['blizzard', 'the cup with its avalanche works'], ['snowy', 'the hidden snowy street still works'], ['school', 'the hidden school desk still works'], ['stadium', 'the hidden stadium still works']] as const) {
  test(title, async ({ page }, info) => {
    test.skip(info.project.name === 'mobile', 'one screen size is enough');
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.goto(`/?track=${track}`);
    await page.locator('#start').click(); // waits until the models have arrived
    await page.locator('#go').click();
    await expect(page.locator('#overlay')).toBeHidden({ timeout: SLOW });
    await page.keyboard.down('KeyW');
    await expect.poll(async () => (await snap(page)).progress, { timeout: SLOW }).toBeGreaterThan(3);
    await page.screenshot({ path: info.outputPath(`${track}.png`) });
    expect(errors).toEqual([]);
  });
}
