// Finds the nearest of many places quickly: they lie in boxes, and only the boxes around a place are looked at.
const BOX = 60; // metres

export class Near<T> {
  private readonly boxes = new Map<number, { x: number; z: number; what: T }[]>();

  private static key(i: number, k: number): number { return (i + 4096) * 8192 + k + 4096; }

  add(x: number, z: number, what: T): void {
    const key = Near.key(Math.floor(x / BOX), Math.floor(z / BOX));
    const box = this.boxes.get(key);
    if (box) box.push({ x, z, what });
    else this.boxes.set(key, [{ x, z, what }]);
  }

  /** The nearest one within `reach` metres and how far it is; `fits` leaves some out. */
  find(x: number, z: number, reach = Infinity, fits?: (what: T) => boolean): { what: T; far: number } | null {
    const [i, k] = [Math.floor(x / BOX), Math.floor(z / BOX)];
    let best = Math.min(reach, 1e5) ** 2;
    let found: T | null = null;
    // Ring after ring around the place, until nothing nearer can come any more.
    for (let ring = 0; ring < 60 && Math.max(0, ring - 1) ** 2 * BOX ** 2 < best; ring++) {
      for (let a = -ring; a <= ring; a++) for (let b = -ring; b <= ring; b += Math.abs(a) === ring ? 1 : 2 * ring || 1) {
        for (const place of this.boxes.get(Near.key(i + a, k + b)) ?? []) {
          const d = (x - place.x) ** 2 + (z - place.z) ** 2;
          if (d < best && (!fits || fits(place.what))) [best, found] = [d, place.what];
        }
      }
    }
    return found === null ? null : { what: found, far: Math.sqrt(best) };
  }
}
