/** How well rivals drive. Every league has better ones; cars themselves stay the same. */
export interface Skill {
  speed: number; // share of the top speed they reach
  notices: number; // share of dangers on the road they see in time
  reaction: number; // how many times per second they think about pressing a button
  chase: number; // share of the top speed the two hunters reach
  cuts: number; // how much of the inside of a bend they use, 0..1
  company?: boolean; // the race that teaches: they wait a little further back, and nobody comes after a beginner who gets away
  waits?: number; // share of its speed a rival keeps when a slow player is behind it, see `keepCompany`; 1 waits for nobody
}
/** The balance of cars is measured with these. */
export const USUAL: Skill = { speed: 0.955, notices: 0.6, reaction: 2.2, chase: 0.965, cuts: 0.4 };

export const SKILLS: readonly Skill[] = [
  { speed: 0.94, notices: 0.45, reaction: 1.4, chase: 0.977, cuts: 0.45, waits: 0.62 },
  { speed: 0.955, notices: 0.6, reaction: 2, chase: 0.985, cuts: 0.5, waits: 0.78 },
  { speed: 0.967, notices: 0.7, reaction: 2.5, chase: 0.987, cuts: 0.52 },
  { speed: 0.977, notices: 0.78, reaction: 3, chase: 0.99, cuts: 0.55 },
  { speed: 0.985, notices: 0.85, reaction: 3.5, chase: 0.994, cuts: 0.62 },
  { speed: 0.992, notices: 0.9, reaction: 4, chase: 0.998, cuts: 0.68 },
  { speed: 0.998, notices: 0.95, reaction: 5, chase: 1, cuts: 0.75 },
];
