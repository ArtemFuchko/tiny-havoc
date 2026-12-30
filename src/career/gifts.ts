import { SPECS } from '../vehicles/specs';
import { stockOf, thingsOf } from '../town/plots';
import { thingsHere, type Thing } from '../town/things';
import { townNow } from '../town/which';
import { saveCareer, career } from './store';
import { today } from './tasks';

// Presents after a race, whatever the place was: one after each of the first races, later after every third and after the first one of a day. Big things are only for stars.
const EVERY_RACE = 5; // so many races in the beginning bring one each
const THEN = 3;
const BIG = 200; // stars
const OTHER_CAR = 0.22; // share of presents for a car that has not been driven for long

const has = (thing: Thing): boolean => stockOf(thing.id) > 0 || SPECS.some(({ name }) => thingsOf(name).some(({ id }) => id === thing.id));
const weight = (thing: Thing): number => (thing.shelf === 'own' ? 5 : 2) * (has(thing) ? 0.25 : 1);

function choose(car: string): { id: Thing['id']; car: string } {
  const others = SPECS.map(({ name }) => name).filter((name) => name !== car && !career.cars.includes(name));
  const forCar = others.length && career.races > 2 && Math.random() < OTHER_CAR ? others[Math.floor(Math.random() * others.length)] ?? car : car;
  const list = thingsHere().filter((t) => t.price < BIG && !t.medals && t.shelf !== 'event' && (!t.car ? career.races > 1 : t.car === forCar)); // the very first one belongs to the car alone
  let left = Math.random() * list.reduce((sum, t) => sum + weight(t), 0);
  return { id: (list.find((t) => (left -= weight(t)) < 0) ?? (list[0] as Thing)).id, car: forCar };
}

/** Counts a finished race and tells whether a present waits now. */
export function countGift(car: string, map: string): boolean {
  career.races++;
  if (!career.raced.includes(map)) career.raced.push(map);
  const due = career.races <= EVERY_RACE || career.races - career.lastGift >= THEN || career.giftDay !== today();
  if (due) {
    career.gifts.push({ ...choose(car), town: townNow() });
    Object.assign(career, { lastGift: career.races, giftDay: today() });
  }
  saveCareer();
  return due;
}

const anew = new URLSearchParams(location.search).has('first'); // for testing
let taught = false;
/** Whoever has never raced starts with a race that explains the buttons. */
export const isBeginner = (): boolean => !taught && (anew || (!career.races && !Object.keys(career.cups).length));
export const lessonOver = (): void => void (taught = true);
