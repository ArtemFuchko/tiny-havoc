export const TRACK_WIDTH = 26;
export const CURB_WIDTH = 1.7;
export const RAIL = 17.6; // guardrail distance from the centre line; nothing solid may stand closer
export const WALL = RAIL - 1.7; // how far a car centre can get
export const GRASS = TRACK_WIDTH / 2 + CURB_WIDTH; // past this the car slows down

/** `y` goes on over a hole as if there was a road, `solid` tells whether there really is one. `bank` is how much the road rises per metre to the right. */
export interface TrackSample { x: number; y: number; z: number; tx: number; tz: number; slope: number; bank: number; solid: boolean }
