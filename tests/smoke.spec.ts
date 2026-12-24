import { expect, test } from '@playwright/test';

type Snap = { running: boolean; score: number; hp: number; player: { x: number; y: number } | null };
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
  await expect(page.locator('#countdown')).toBeHidden({ timeout: 15000 }); // wait for the actual race start

  const before = (await snap(page)).player;
  if (info.project.name === 'mobile') {
    const up = page.locator('#mobile button[data-key="up"]');
    await up.dispatchEvent('pointerdown');
    await page.waitForTimeout(500);
    await up.dispatchEvent('pointerup');
  } else {
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(500);
    await page.keyboard.up('KeyW');
  }
  const after = (await snap(page)).player;
  expect(before && after && Math.hypot(after.x - before.x, after.y - before.y)).toBeGreaterThan(0.5);

  await page.screenshot({ path: info.outputPath('gameplay.png') });
  await info.attach('gameplay', { path: info.outputPath('gameplay.png'), contentType: 'image/png' });
  expect(errors).toEqual([]);
});
