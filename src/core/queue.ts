// Files do not all come at once: what can be seen first, then what a race needs, then the rest. On a slow network this decides how long a player waits for the menu.
/** NOW: it can be seen. SOON: for the race behind PLAY. LATER: nobody misses it yet. AHEAD: for the race after this one, and pictures twice as sharp. */
export const [NOW, SOON, LATER, AHEAD] = [0, 1, 2, 3];
const LANES = 8; // so many files of one turn come side by side, the bar grows evenly then
const TRIES = 6; // a weak signal loses files
const REST = 1000; // milliseconds before the second try, twice as long before every further one
const LONGEST = 8000;

interface File { name: string; turn: number; start: () => void }
const waiting: File[] = [];
const coming = new Set<File>();
let turn = NOW;

/** Whatever `work` asks for at once gets this turn. */
export function inTurn<T>(which: number, work: () => T): T {
  const before = turn;
  turn = Math.max(which, before);
  try {
    return work();
  } finally {
    turn = before;
  }
}

let held = false;
function next(): void {
  waiting.sort((a, b) => a.turn - b.turn);
  for (;;) {
    const first = waiting.find((file) => !held || file.turn !== LATER);
    if (!first) return;
    const ahead = [...coming].filter((file) => file.turn <= first.turn);
    if (ahead.length >= LANES || ahead.some((file) => file.turn < first.turn)) return;
    waiting.splice(waiting.indexOf(first), 1);
    coming.add(first);
    first.start();
  }
}
/** During a race nothing is unpacked that can wait, a race must not stutter. */
export function hold(on: boolean): void {
  held = on;
  next();
}

const pause = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));
async function insist<T>(load: () => Promise<T>): Promise<T> {
  for (let tries = 1; ; tries++) {
    try {
      return await load();
    } catch (problem) {
      if (tries >= TRIES) throw problem;
      await pause(Math.min(LONGEST, REST * 2 ** (tries - 1)));
    }
  }
}

let arrived = 0;
/** Loads a file when it is its turn. */
export function enqueue<T>(name: string, load: () => Promise<T>): Promise<T> {
  return new Promise<T>((done, fail) => {
    const file: File = { name, turn, start: () => void insist(load).then(done, fail).finally(() => {
      coming.delete(file);
      arrived++;
      next();
    }) };
    waiting.push(file);
    next();
  });
}

/** Everything up to this turn is wanted now. */
export function hurry(which: number): void {
  for (const file of [...waiting, ...coming]) if (file.turn <= which) file.turn = NOW;
  next();
}
/** A model that was asked for before is wanted again: it comes no later than the turn of whoever asks now. Without it a race could wait for something that waits for the end of the race. */
export function sooner(name: string): void {
  for (const file of [...waiting, ...coming]) if (file.name === name || file.name.startsWith(`${name}_`)) file.turn = Math.min(file.turn, turn);
  next();
}

/** Files are arriving that somebody will see soon. Those for the next race only come as far as the browser. */
export const isUnpacking = (): boolean => [...coming].some((file) => file.turn !== AHEAD);

/** How much of what somebody waits for is there, from 0 to 1, counted from `since` = `counted()`. */
export const counted = (): number => arrived;
export function share(since = 0): number {
  const missing = [...waiting, ...coming].filter((file) => file.turn === NOW).length;
  return missing ? (arrived - since) / (arrived - since + missing) : 1;
}
