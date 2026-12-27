import { t } from '../i18n';
const SECONDS = 5;

/** The game's own page has no ads. This short pause stands in for one, so the shop can be tried out. */
export function testAd(): Promise<boolean> {
  const screen = document.createElement('div');
  screen.id = 'test-ad';
  document.body.append(screen);
  return new Promise((done) => {
    let left = SECONDS;
    const tick = (): void => {
      if (left === 0) {
        screen.remove();
        done(true);
        return;
      }
      screen.innerHTML = `<b>${left}</b><p>${t('A video will play here on CrazyGames')}</p>`;
      left--;
      setTimeout(tick, 1000);
    };
    tick();
  });
}
