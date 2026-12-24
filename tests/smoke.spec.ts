import { expect, test } from '@playwright/test';

type Snap = { running: boolean; progress: number; player: { x: number; y: number } | null };
const snap = (page: import('@playwright/test').Page) =>
  page.evaluate(() => (window as unknown as { __havoc: () => Snap }).__havoc());

test('game loads, starts and the car drives', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

  await page.goto('/');
  await expect(page.locator('#start')).toBeVisible();
  await page.locator('#start').click();
  await expect(page.locator('#overlay')).toBeHidden();
  expect((await snap(page)).running).toBe(true);
  const before = await snap(page);
  await expect(page.locator('#countdown')).toBeHidden({ timeout: 30000 }); // wait for the actual race start

  // Phones accelerate by themselves, desktop holds W.
  if (info.project.name === 'desktop') await page.keyboard.down('KeyW');
  await expect.poll(async () => (await snap(page)).progress - before.progress, { timeout: 20000 }).toBeGreaterThan(3);

  await page.screenshot({ path: info.outputPath('gameplay.png') });
  await info.attach('gameplay', { path: info.outputPath('gameplay.png'), contentType: 'image/png' });
  expect(errors).toEqual([]);
});
