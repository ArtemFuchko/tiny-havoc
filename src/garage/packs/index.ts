import type { Part } from '../pen';
import { CUTE } from './cute';
import { DRIFTER } from './drifter';
import { FOOD, MONSTERS, SCHOOL, SPORT } from './fun';
import { GENERAL } from './general';
import { BIKERS, CLIMBERS, ROCK, WEST } from './hobbies';
import { BIRTHDAY, HALLOWEEN, NEW_YEAR } from './holidays';
import { MILITARY } from './military';
import { NIGHTRIDER } from './nightrider';
import { PIRATE } from './pirate';
import { REBEL } from './rebel';
import { AUTUMN, SPACE, SPRING, SUMMER } from './seasons';
import { SPEEDSTER } from './speedster';
import { TANK } from './tank';
import { DINOS, FAIRY, JUNGLE, SEA } from './wild';

/** How rare a sticker is. 0 costs a video, or coins for those who do not want one. */
export type Tier = 0 | 1 | 2 | 3 | 4;
export type Drawn = readonly [id: string, name: string, tier: Tier, parts: readonly Part[]];
export interface Pack { id: string; name: string; color: string; stickers: readonly Drawn[] }

/** The first eight belong to the cars, but every sticker fits every car. */
export const PACKS: readonly Pack[] = [
  MILITARY, TANK, DRIFTER, NIGHTRIDER, PIRATE, REBEL, CUTE, SPEEDSTER, GENERAL,
  NEW_YEAR, HALLOWEEN, BIRTHDAY, WEST, SUMMER, AUTUMN, SPRING, SPACE, ROCK, BIKERS, CLIMBERS,
  SEA, DINOS, JUNGLE, FAIRY, FOOD, SPORT, SCHOOL, MONSTERS,
];
