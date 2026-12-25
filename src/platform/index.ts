import { testAd } from './testAd';

// Platform layer: the game calls these hooks, each platform (plain web, CrazyGames) implements them.
export interface Platform {
  gameplayStart(): void;
  gameplayStop(): void;
  /** Shows a video the player has asked for. Resolves with true only when it was watched to the end. */
  rewardedAd(): Promise<boolean>;
}

const web: Platform = { gameplayStart() {}, gameplayStop() {}, rewardedAd: testAd };

export const platform: Platform = web; // CrazyGames SDK goes here
