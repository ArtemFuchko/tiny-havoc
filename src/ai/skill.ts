/** How well rivals drive. Every league has better ones; cars themselves stay the same. */
export interface Skill {
  speed: number; // share of the top speed they reach
  notices: number; // share of dangers on the road they see in time
  reaction: number; // how many times per second they think about pressing a button
}
/** The balance of cars is measured with these. */
export const USUAL: Skill = { speed: 0.955, notices: 0.6, reaction: 2.2 };

export const SKILLS: readonly Skill[] = [
  { speed: 0.94, notices: 0.45, reaction: 1.4 },
  { speed: 0.955, notices: 0.6, reaction: 2 },
  { speed: 0.967, notices: 0.7, reaction: 2.5 },
  { speed: 0.977, notices: 0.78, reaction: 3 },
  { speed: 0.985, notices: 0.85, reaction: 3.5 },
  { speed: 0.992, notices: 0.9, reaction: 4 },
  { speed: 0.998, notices: 0.95, reaction: 5 },
];
