// What the server answers, see `Sums` in stats/sums.go. A share is null as long as there is nothing to divide by.
export type Num = number | null;
export interface Main {
  visits: number; plays: number; players: number; new: number;
  seconds: Num; median: Num; conversion: Num; loaded: Num; loadMs: Num; size: Num;
  d1: Num; d7: Num; known1: number; known7: number;
  races: Num; firstRace: Num; reloads: Num; broken: Num; videos: Num;
}
export interface Row extends Main { name: string }
export interface RaceRow {
  name: string; mode?: string; began: number; finished: number; left: number; lost: number;
  place: Num; hits: Num; seconds: Num; medals: Num; next: Num; again: Num; menu: Num; metre: Num; ways: number[];
}
export interface Thing { name: string; kind?: string; count: number; plays: number; sum: number }
export interface Fluent { name: string; races: number; fps: Num; slow: Num; bad: Num; auto: Num }
export interface Drive { play: number; track: string; mode: string; car: string; end: 'finished' | 'left' | 'lost'; place: number; hits: number; medals: number; way: number; s: number; then: string }
export interface Person {
  name: string; own: string; device: string; lang: string; site: string; began: number; last: number; plays: number; seconds: number;
  loadMs: Num; fps: Num; count: number; races: Drive[]; places: string[]; buys: number; faults: number;
}
export interface Sums {
  from: string; to: string; today: string; oldest: string; test: number;
  main: Main; before: Main; days: Row[];
  returns: { day: number; known: number; share: Num }[];
  minutes: { name: string; count: number }[];
  langs: Row[]; devices: Row[]; sites: Row[];
  numbers: RaceRow[]; tracks: RaceRow[]; modes: RaceRow[]; cars: RaceRow[]; pairs: RaceRow[];
  places: Thing[]; buys: Thing[]; videos: Thing[]; worlds: Thing[]; friends: Thing[]; pictures: Fluent[]; mistakes: Thing[]; people?: Person[];
}
export interface Ask { from: string; to: string; device: string; site: string; lang: string; who: string }
