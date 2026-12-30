import type { Num } from './types';

// Numbers as people read them. Nothing to count is a dash, never a zero.
export const NOTHING = '–';
const plain = new Intl.NumberFormat('uk');
const one = new Intl.NumberFormat('uk', { maximumFractionDigits: 1 });

export const whole = (n: Num): string => (n === null ? NOTHING : plain.format(Math.round(n)));
export const tenth = (n: Num): string => (n === null ? NOTHING : one.format(n));
export const percent = (n: Num): string => (n === null ? NOTHING : `${n > 0 && n < 0.1 ? one.format(n * 100) : plain.format(Math.round(n * 100))} %`);
/** Beside a goal every tenth counts: 79,6 % is not yet 80 %. */
export const exact = (n: Num): string => (n === null ? NOTHING : `${one.format(n * 100)} %`);
/** 83 becomes 1:23 */
export const clock = (n: Num): string => (n === null ? NOTHING : `${Math.floor(Math.round(n) / 60)}:${String(Math.round(n) % 60).padStart(2, '0')}`);
export const minutes = (n: Num): string => (n === null ? NOTHING : n < 59.5 ? `${Math.round(n)} с` : `${clock(n)} хв`);
export const seconds = (ms: Num): string => (ms === null ? NOTHING : `${one.format(ms / 1000)} с`);
export const megabytes = (n: Num): string => (n === null ? NOTHING : `${one.format(n)} МБ`);
export const metres = (n: Num): string => (n === null ? NOTHING : `${plain.format(Math.round(n))} м`);

const day = new Intl.DateTimeFormat('uk', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const long = new Intl.DateTimeFormat('uk', { weekday: 'short', day: 'numeric', month: 'long', timeZone: 'UTC' });
export const shortDay = (name: string): string => day.format(new Date(`${name}T00:00Z`));
export const longDay = (name: string): string => long.format(new Date(`${name}T00:00Z`));
