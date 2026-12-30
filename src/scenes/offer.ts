import { VIDEO_COINS, coins, rewardVideo, videoWait, type VideoPrize } from '../garage/profile';
import { t } from '../i18n';
import { platform } from '../platform';
import { note } from '../platform/stats';

// Buttons of the card on the right: paying with stars or with a video.
type Size = 'mid' | 'short';
let busy = false; // a video is playing
let alarm = 0;

export function payButton(text: string, size: Size, able: boolean, onPress: () => void): HTMLButtonElement {
  const button = document.createElement('button');
  button.className = `plate ${size}`;
  button.innerHTML = `<span>${text}</span>`;
  button.disabled = !able || busy;
  button.onclick = onPress;
  return button;
}

/** Shows a video and gives what it was watched for. `refresh` draws the card again: while it plays, and when the next one is possible. */
export function watchButton(reward: string, size: Size, prize: VideoPrize, refresh: () => void, onWatched = refresh): HTMLButtonElement {
  const wait = videoWait();
  clearTimeout(alarm);
  const button = payButton(`<i class="play"></i>${wait ? t('{n} MIN', { n: Math.ceil(wait / 60) }) : reward}`, size, !wait, () => {
    busy = true;
    refresh();
    note('video', { step: 'asked', prize: prize === 'coins' ? prize : prize.sticker });
    void platform.rewardedAd().then((watched) => {
      busy = false;
      note('video', { step: watched ? 'watched' : 'broken off', prize: prize === 'coins' ? prize : prize.sticker });
      if (watched) rewardVideo(prize);
      (watched ? onWatched : refresh)();
    });
  });
  if (wait) alarm = window.setTimeout(() => button.isConnected && refresh(), wait * 1000 + 100); // the button wakes up by itself
  return button;
}

/** Pays when there are enough stars, otherwise says how many are missing and offers a video, where there are any. */
export function offerFor(card: HTMLElement, head: string, price: number, word: string, pay: () => void, refresh: () => void): void {
  const missing = price - coins();
  card.innerHTML = `${head}${missing > 0 ? `<p class="missing">${t('You need {stars} more', { stars: `<i class="coin"></i>${missing}` })}</p>` : ''}<div class="offer"></div>`;
  (card.lastElementChild as HTMLElement).append(missing > 0 && platform.videos() ? watchButton(`+${VIDEO_COINS}<i class="coin"></i>`, 'mid', 'coins', refresh) : payButton(`${word}<i class="coin"></i>${price}`, 'mid', missing <= 0, pay));
}
