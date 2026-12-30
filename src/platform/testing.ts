import { crazy } from './crazy';
import { keep, recall } from './keep';

/** `?all` opens everything in this browser and gives stars to try it out; never on CrazyGames. */
const KEY = 'tiny-havoc-all';
const allowed = crazy?.environment !== 'crazygames';
if (allowed && new URLSearchParams(location.search).has('all')) keep(KEY, '1');
export const testing = allowed && recall(KEY) === '1';
