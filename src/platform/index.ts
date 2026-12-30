import { hush } from '../audio/mixer';
import { crazy } from './crazy';
import { onCrazy } from './onCrazy';
import { testAd } from './testAd';

// What the place around the game can do. The game calls these hooks, every place answers in its own way; most of them do nothing.
export interface Platform {
  /** The menu is there. */
  loaded(): void;
  gameplayStart(): void;
  gameplayStop(): void;
  /** Something that does not happen often: a new league, a golden animal, a new world. */
  celebrate(): void;
  /** Between two races, perhaps with an ad. Resolves when the next one may begin, whatever has happened. */
  rest(): Promise<void>;
  /** Are there videos at all? Where there are none no button asks for one. */
  videos(): boolean;
  /** Shows a video the player has asked for. Resolves with true only when it was watched to the end. */
  rewardedAd(): Promise<boolean>;
}

const tryOut = new URLSearchParams(location.search).has('ads'); // `?ads`: a pause of five seconds stands in for a video
const web: Platform = { loaded() {}, gameplayStart() {}, gameplayStop() {}, celebrate() {}, rest: async () => undefined, videos: () => tryOut, rewardedAd: testAd };

export const platform: Platform = crazy ? onCrazy(crazy, hush) : web;
