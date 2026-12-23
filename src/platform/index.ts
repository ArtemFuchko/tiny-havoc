// Platform layer: the game calls these hooks, each platform (plain web, CrazyGames) implements them.
export interface Platform {
  gameplayStart(): void;
  gameplayStop(): void;
}

const web: Platform = { gameplayStart() {}, gameplayStop() {} };

export const platform: Platform = web; // CrazyGames SDK goes here
