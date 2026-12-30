import { expect, test, type Page } from '@playwright/test';

// The game on CrazyGames, with a stand-in for their module that has the same doors.
const SLOW = 120_000;
const MODULE = `(() => {
  const log = (window.said = []);
  const say = (word) => () => void log.push(word);
  const account = new Map(JSON.parse(localStorage.getItem('account') ?? '[]'));
  const save = () => localStorage.setItem('account', JSON.stringify([...account]));
  const SDK = {
    environment: 'uninitialized',
    init: async () => void (SDK.environment = 'local'),
    ad: { hasAdblock: async () => false, requestAd: (kind, ears) => { log.push(kind); setTimeout(() => ears.adError({ code: 'adsDisabled' }), 50); } },
    game: { gameplayStart: say('play'), gameplayStop: say('stop'), loadingStart: say('loading'), loadingStop: say('loaded'), happytime: say('happy'), inviteLink: () => '', inviteParams: null, settings: { muteAudio: true }, addSettingsChangeListener() {} },
    user: { isUserAccountAvailable: true, systemInfo: { locale: 'pl-PL' }, getUser: async () => null, addAuthListener() {} },
    data: { getItem: (key) => account.get(key) ?? null, setItem: (key, text) => { account.set(key, text); save(); }, removeItem: (key) => { account.delete(key); save(); } },
  };
  window.CrazyGames = { SDK };
})()`;
const said = (page: Page): Promise<string[]> => page.evaluate(() => (window as unknown as { said: string[] }).said);

test('on CrazyGames the account remembers and videos disappear when there are none', async ({ page }) => {
  await page.route('https://sdk.crazygames.com/**', (route) => route.fulfill({ contentType: 'text/javascript', body: MODULE }));
  await page.addInitScript(() => {
    if (!localStorage.getItem('account')) localStorage.setItem('account', JSON.stringify([['tiny-havoc-career', JSON.stringify({ races: 7, lastGift: 7, greeted: new Date().toLocaleDateString('sv') })], ['tiny-havoc', JSON.stringify({ coins: 321 })]]));
  });
  await page.goto('/?useLocalSdk=true&track=first&car=pirate');
  await expect(page.locator('#start')).toBeEnabled({ timeout: SLOW });
  await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
  await expect(page.locator('#coins')).toHaveText('321');
  await expect.poll(() => said(page), { timeout: SLOW }).toEqual(['loading', 'loaded']);
  await page.locator('[data-tab=style]').click();
  await page.locator('[data-kind=stickers]').click();
  await page.locator('.option.sticker:has(.video)').first().click();
  await page.locator('#info .offer .plate').first().click(); // asks for a video, but there are none today
  await expect(page.locator('.option.sticker:has(.video)')).toHaveCount(0);
  await page.locator('[data-tab=cars]').click();
  await page.locator('#start').click();
  await expect(page.locator('#overlay')).toBeHidden({ timeout: SLOW });
  expect(await said(page)).toEqual(['loading', 'loaded', 'rewarded', 'play']);
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual(['account']);
});
