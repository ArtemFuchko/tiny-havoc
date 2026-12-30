import type { TownId } from '../town/plans';
import type { ThingId } from '../town/things';

// What the player has reached: cups of every car, today's tasks, boxes that wait. Lives in the browser, next to the profile.
export interface Career {
  cups: Record<string, number>; // by car
  best: number; // highest league so far, its box is given once
  wins: number; // since the last box for wins
  boxes: number; // not opened yet
  day: string; // of the tasks below
  done: Record<string, number>; // progress of a task
  cars: string[]; // driven today
  races: number; // finished in all
  raced: string[]; // tracks where one was finished
  greeted: string; // the last day that has been welcomed
  lastGift: number; // the race that brought the last present
  giftDay: string;
  gifts: { id: ThingId; car: string; town?: TownId }[]; // not opened yet, and the town they belong to
  week: number; // of the event below
  weekDone: number;
  weekCars: string[]; // that were in the top 3 this week
}

const KEY = 'tiny-havoc-career';
const fresh = (): Career => ({ cups: {}, best: 0, wins: 0, boxes: 0, day: '', done: {}, cars: [], races: 0, raced: [], greeted: '', lastGift: 0, giftDay: '', gifts: [], week: 0, weekDone: 0, weekCars: [] });

function load(): Career {
  try {
    return { ...fresh(), ...(JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Career>) };
  } catch {
    return fresh();
  }
}

export const career = load();
export function saveCareer(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(career));
  } catch {
    // Not saved, still counts until the page is closed.
  }
}
