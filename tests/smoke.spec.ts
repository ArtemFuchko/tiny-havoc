import { expect, test, type Page } from '@playwright/test';

const SLOW = 120_000; // CI draws on the CPU and moves a car by 40 ms of race per frame, so a few metres can take a minute

type Snap = { running: boolean; progress: number };
const snap = (page: Page): Promise<Snap> => page.evaluate(() => (window as unknown as { __havoc: () => Snap }).__havoc());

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
  await expect(page.locator('#overlay')).toBeHidden();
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

test('every visit brings another car and another map', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile', 'one screen size is enough');
  const seen: string[][] = [];
  for (let visit = 0; visit < 3; visit++) {
    await page.goto('/');
    const car = await page.locator('.option.active').getAttribute('aria-label');
    await page.locator('[data-tab=maps]').click();
    const map = await page.locator('.option.active').getAttribute('aria-label');
    seen.push([car ?? '', map ?? '']);
  }
  for (const [i, [car, map]] of seen.entries()) {
    expect(car).toBeTruthy();
    expect(map).toBeTruthy();
    expect(car).not.toBe(seen[i - 1]?.[0]);
    expect(map).not.toBe(seen[i - 1]?.[1]);
  }
});

for (const [track, title] of [['snowy', 'the snowy street works'], ['school', 'the school desk works'], ['stadium', 'the hidden stadium still works']] as const) {
  test(title, async ({ page }, info) => {
    test.skip(info.project.name === 'mobile', 'one screen size is enough');
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.goto(`/?track=${track}`);
    await page.locator('#start').click(); // waits until the models have arrived
    await page.keyboard.down('KeyW');
    await expect.poll(async () => (await snap(page)).progress, { timeout: SLOW }).toBeGreaterThan(3);
    await page.screenshot({ path: info.outputPath(`${track}.png`) });
    expect(errors).toEqual([]);
  });
}
