// A drive over a track, written down ten times a second, and how it becomes a text that is short enough for a link.
export interface Drive { time: number; path: number[]; ways: number[]; ups: number[] } // metres and offset, the way beside the main road, how high over the road; lengths in decimetres
export const EVERY = 0.1; // seconds

const STEP = 3; // only every third place goes into the text, those in between are found again on a smooth curve
const EDITION = 1;
const LONGEST = 3000; // places, five minutes
const HIGHEST_WAY = 40;

/** Small numbers take one byte, larger ones more; the sign lies in the lowest bit. */
function write(bytes: number[], value: number): void {
  let rest = value < 0 ? -value * 2 - 1 : value * 2;
  for (; rest > 127; rest = Math.floor(rest / 128)) bytes.push((rest % 128) + 128);
  bytes.push(rest);
}
function reader(bytes: Uint8Array): () => number {
  let at = 0;
  return () => {
    let [value, size] = [0, 1];
    for (;;) {
      const byte = bytes[at++];
      if (byte === undefined || size > 2 ** 35) throw new Error('This is no drive');
      value += (byte % 128) * size;
      if (byte < 128) return value % 2 ? -(value + 1) / 2 : value / 2;
      size *= 128;
    }
  };
}
/** For lists in which the same number comes again and again: the number, then how often. */
function writeRuns(bytes: number[], list: readonly number[]): void {
  for (let i = 0, end = 0; i < list.length; i = end) {
    for (end = i; end < list.length && list[end] === list[i]; end++);
    write(bytes, list[i] as number);
    write(bytes, end - i);
  }
}
function readRuns(next: () => number, length: number): number[] {
  const list: number[] = [];
  while (list.length < length) {
    const [value, times] = [next(), next()];
    if (times < 1 || list.length + times > length) throw new Error('This is no drive');
    for (let i = 0; i < times; i++) list.push(value);
  }
  return list;
}

const knots = (length: number): number[] => Array.from({ length: Math.ceil((length - 1) / STEP) + 1 }, (_, i) => Math.min(i * STEP, length - 1));
const changes = (list: readonly number[]): number[] => list.map((value, i) => value - (list[i - 1] ?? 0));
const sums = (list: readonly number[]): number[] => { let sum = 0; return list.map((value) => (sum += value)); };

export function packDrive({ time, path, ways, ups }: Drive): string {
  const at = knots(ways.length);
  const bytes = [EDITION];
  write(bytes, Math.round(time * 100));
  write(bytes, ways.length);
  changes(changes(at.map((i) => path[i * 2] ?? 0))).forEach((value) => write(bytes, value));
  changes(at.map((i) => path[i * 2 + 1] ?? 0)).forEach((value) => write(bytes, value));
  writeRuns(bytes, changes(at.map((i) => ups[i] ?? 0)));
  writeRuns(bytes, ways);
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** The value at `share` between `b` and `c` on a curve through all four. */
const curve = (a: number, b: number, c: number, d: number, share: number): number => b + 0.5 * share * (c - a + share * (2 * a - 5 * b + 4 * c - d + share * (3 * (b - c) + d - a)));

/** Gives nothing for a text that is no drive: links come from anywhere. */
export function unpackDrive(text: string): Drive | null {
  try {
    const bytes = Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (letter) => letter.charCodeAt(0));
    if (bytes[0] !== EDITION) return null;
    const next = reader(bytes.subarray(1));
    const [time, length] = [next() / 100, next()];
    if (length < 2 || length > LONGEST || time <= 0) return null;
    const at = knots(length);
    const list = (): number[] => at.map(next);
    const [metres, offsets] = [sums(sums(list())), sums(list())];
    const heights = sums(readRuns(next, at.length));
    const ways = readRuns(next, length);
    if (ways.some((way) => way < 0 || way > HIGHEST_WAY)) return null;
    const drive: Drive = { time, path: [], ways, ups: [] };
    for (let i = 0; i < length; i++) {
      const knot = Math.min(Math.floor(i / STEP), at.length - 2);
      const [from, to] = [at[knot] as number, at[knot + 1] as number];
      const share = (i - from) / (to - from);
      const [here, there] = [ways[from], ways[to]];
      const before = ways[at[knot - 1] ?? -1] === here ? knot - 1 : -1; // the place before, on the same road
      const after = ways[at[knot + 2] ?? -1] === there ? knot + 2 : -1;
      // Metres of two roads have nothing to do with each other: where the car changes from one to the other it goes on as fast as on the road it is on.
      const between = (values: readonly number[]): number => {
        const [b, c] = [values[knot] as number, values[knot + 1] as number];
        const [a, d] = [values[before], values[after]];
        if (here === there) return Math.round(curve(a ?? 2 * b - c, b, c, d ?? 2 * c - b, share));
        return Math.round(ways[i] === here ? b + (b - (a ?? b)) * share : c - ((d ?? c) - c) * (1 - share));
      };
      drive.path.push(between(metres), between(offsets));
      drive.ups.push(Math.max(0, between(heights)));
    }
    return drive;
  } catch {
    return null;
  }
}
