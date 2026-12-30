import type { Platform } from '.';
import type { CrazySdk } from './crazy';

// The game on CrazyGames: when it is played, silence, ads. Its rules: https://docs.crazygames.com/requirements/ads/
const PAUSE = 180; // seconds between two ads, they count the same way
const NEVER = ['adsDisabled', 'adsDisabledBasicLaunch', 'adblock']; // answers that will not change until the page is opened again

export function onCrazy({ ad, game, user }: CrazySdk, hush: (why: string, yes: boolean) => void): Platform {
  let last = performance.now() / 1000; // there may have been one before the game
  let shows = true;
  let playing = false;

  const obey = ({ muteAudio }: { muteAudio: boolean }): void => hush('page', muteAudio);
  /** Nothing they do may ever stop the game. */
  const safely = (work: () => void): void => {
    try {
      work();
    } catch {
      // Not today.
    }
  };
  safely(() => {
    obey(game.settings);
    game.addSettingsChangeListener(obey);
    user.addAuthListener(() => location.reload()); // somebody else plays now, with stars and medals of his own
    game.loadingStart();
  });

  const deaf = (e: Event): void => e.stopImmediatePropagation(); // no key may start a race behind an ad

  /** Resolves with true when it was shown to the end. */
  const show = (kind: 'midgame' | 'rewarded'): Promise<boolean> => new Promise((done) => {
    const over = (seen: boolean): void => {
      hush('ad', false);
      document.body.classList.remove('ad');
      removeEventListener('keydown', deaf, true);
      if (seen) last = performance.now() / 1000;
      done(seen);
    };
    document.body.classList.add('ad'); // nothing can be pressed behind it
    addEventListener('keydown', deaf, true);
    try {
      ad.requestAd(kind, {
        adStarted: () => hush('ad', true),
        adFinished: () => over(true),
        adError: ({ code = '' }) => {
          if (NEVER.includes(code)) shows = false;
          over(false);
        },
      });
    } catch {
      over(false);
    }
  });

  return {
    loaded: () => safely(() => game.loadingStop()),
    gameplayStart: () => safely(() => {
      if (!playing) game.gameplayStart();
      playing = true;
    }),
    gameplayStop: () => safely(() => {
      if (playing) game.gameplayStop();
      playing = false;
    }),
    celebrate: () => safely(() => game.happytime()),
    rest: async () => {
      if (shows && performance.now() / 1000 - last >= PAUSE) await show('midgame');
    },
    videos: () => shows,
    rewardedAd: () => show('rewarded'),
  };
}
