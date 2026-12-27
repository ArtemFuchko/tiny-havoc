import { Vector3 } from 'three';

/** `y` goes on over a hole as if there was a road, `solid` tells whether there really is one. `bank` is how much the road rises per metre to the right. */
export interface TrackSample { x: number; y: number; z: number; tx: number; tz: number; slope: number; bank: number; solid: boolean }

/** A place beside the middle of the road. Its side vector is (-tz, tx): positive offsets are on the right. */
export const beside = (p: TrackSample, offset: number, up = 0): Vector3 => new Vector3(p.x - p.tz * offset, p.y + p.bank * offset + up, p.z + p.tx * offset);
