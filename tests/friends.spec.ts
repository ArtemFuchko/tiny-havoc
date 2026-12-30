import { expect, test } from '@playwright/test';

// Duels with friends and photos of the car.
const SLOW = 120_000;
/** Somebody has driven First Snow in 1:02.18 with a turquoise Pirate. When the road of this track is drawn anew (`road` in its plan) a link of a new drive has to stand here. */
const LINK = '1~Pirate~winter1-3~Sava~12a7b8~~~AZRh3AmXAroCTDp0TFIkAAABAQIBCFCCAUoIALUB1QIEAQMCFRvCAvgBBAAA2wE9AQAIGAF_cV5aPgwhCwIBAgABAgECBSgoD1MjAConAChYDDUrBgMAAAUCAgwSdY8BRioMGIYBCC0DAQEBAAABAgEAAgYuFAYGNR0CDxsPAQECAQAABQQDpwzwC1IqCgQAAQASCwo4AwcLMwkCAQAoHAEEAQAXKQAaEAMPKw0CAgEAAAMkMAUAGw8ABSMKPBIIBhs5CSI8DTkRAgIAAnZVJj84YxZHGD8UNyAxNg8uJQMhnAEABA42MgULBAIDAAAEA-cBGxIIDwMXDw4CBwgSCAwCBQV-JQkIJhQdCyoYBhQYAwEGBgQCBAICAgIEAwQGBBcTAAEgHgAGCQkDAgIBAQEEN5cCtwIAGMwBpgKEARcHCgABAgIAAAIAAAAGAAAUAgsJAwwYEAQSGgwCCgwJHakDJT44JC4oFhIYHjYSFwYODwsBAAICAxAKCwcAAQEFAxAADw8JAgQDAwYUCgQGBQcF7QGtAZ4DAAgUABMLCQgMAgUPEQIKCBtRbU1NZY8BAAAAAAAAAAAAAAAAAACAAjwCBQI1AgCaAQBYAmoAsAYIDADeAQ';

test('a friend comes with a link and drives beside the player', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`/?car=cute#duel=${LINK}`);
  await expect(page.locator('#duel-title')).toHaveText('Sava challenges you!', { timeout: SLOW });
  await expect(page.locator('#duel-track')).toContainText('1:02.18');
  await expect(page.locator('#duel-car')).toHaveClass(/real/, { timeout: SLOW }); // a picture of his own car
  expect(page.url()).not.toContain('duel');
  await page.locator('#duel-go').click();
  await expect(page.locator('#overlay')).toBeHidden({ timeout: SLOW });
  await expect(page.locator('body')).toHaveAttribute('data-mode', 'ghost');
  await expect(page.locator('.tag.friend b')).toHaveText('Sava', { timeout: SLOW });
  expect(errors).toEqual([]);
});

test('a broken link opens the usual menu, and the car can be photographed', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('tiny-havoc-career', JSON.stringify({ races: 7, lastGift: 7, greeted: new Date().toLocaleDateString('sv') })));
  await page.goto('/?car=tank#duel=1~Tank~winter1-3~%3Cb%3E~~~~nonsense');
  await expect(page.locator('#start')).toBeEnabled({ timeout: SLOW });
  await expect(page.locator('#duel')).toBeHidden();
  await page.locator('[data-tab=style]').click();
  await page.locator('#camera').click();
  await expect(page.locator('#photo')).toBeVisible({ timeout: SLOW });
  const picture = page.waitForEvent('download');
  await page.locator('#photo-send').click();
  expect((await picture).suggestedFilename()).toBe('tiny-havoc-tank.jpg');
  await page.locator('#photo-back').click();
  await expect(page.locator('#photo')).toBeHidden();
});
