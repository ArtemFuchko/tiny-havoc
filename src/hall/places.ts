// Where statues stand in the room, metres from its middle: +x is the open front, z goes to the left for somebody who looks in.
export interface Spot { x: number; y: number; z: number; turn: number } // `turn` in degrees, 0 looks out of the room
const [FLOOR, STEP] = [0.05, 0.86];
/** The chosen one comes first. The more statues, the more places are used, and they always look like a full room. */
const FRONT: Spot = { x: 1.5, y: FLOOR, z: 0, turn: 38 };
const SIDES: readonly Spot[] = [{ x: 0.2, y: FLOOR, z: -7.6, turn: 62 }, { x: 0.2, y: FLOOR, z: 7.6, turn: -62 }];
const BACK: readonly Spot[] = [{ x: -4.6, y: STEP, z: -3.7, turn: 74 }, { x: -4.6, y: STEP, z: 3.7, turn: -74 }, { x: -4.6, y: STEP, z: -9.6, turn: 66 }, { x: -4.6, y: STEP, z: 9.6, turn: -66 }];
const LAST: Spot = { x: 4.2, y: FLOOR, z: -11, turn: 50 };
export const SPOTS: readonly Spot[] = [FRONT, ...SIDES, ...BACK, LAST];
export const PLINTH = 0.82; // its height
/** Where the player's own car stops when it has pulled off a cloth. */
export const GUEST: Spot = { x: 5.6, y: FLOOR, z: 5.6, turn: 205 };
/** The golden drum calls all penguins to a parade. */
export const DRUM: Spot = { x: 5.4, y: FLOOR, z: -4.6, turn: 20 };
