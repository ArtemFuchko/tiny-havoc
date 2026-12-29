import { plan } from './track';

// Snowmen that stand on the road like skittles, ten in a triangle. A car knocks them over, soon after they pop up out of the snow again. Pure data: where they are and how long ago each has been hit.
export const PIN = { size: 0.86, wide: 0.95, rows: 4, along: 9, across: 4.4, aside: 9.6, lies: 2.4 };
export interface Pin { metres: number; offset: number; row: number; bowl: number; since: number; fast: number; side: number } // `since` it was hit in seconds, -1 stands; `fast` and `side` tell where it flies

export let pins: Pin[] = [];

/** All of them stand. */
export function setPins(): void {
  pins = (plan.bowls ?? []).flatMap(({ at, side }, bowl) => Array.from({ length: PIN.rows }, (_, row) => Array.from({ length: row + 1 }, (_, i): Pin => ({
    metres: at + row * PIN.along, offset: side * PIN.aside + (i - row / 2) * PIN.across, row, bowl, since: -1, fast: 0, side: 0,
  }))).flat());
}
