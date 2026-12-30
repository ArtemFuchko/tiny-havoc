import type { ThingId } from './things';

// Where a thing of the town may stand. Pure data. Most of them stand on the ground of the yard, none inside the garage.
export type Box = readonly [left: number, right: number, back: number, front: number];
/** A place that is not the bare ground: the line of the fence, the way of the car, the outside of the garage. */
export type On = 'edge' | 'drive' | 'wall';
export interface Rule {
  post?: boolean; // may stand in the line of the fence, between its boards
  drive?: boolean; // may stand over the way of the car
  wall?: boolean; // may stand close to the garage, under the edge of its roof
  water?: boolean; // may stand in water and over it
}
const POST: Rule = { post: true };
const RULES: Partial<Record<ThingId, Rule>> = {
  c_arch: { drive: true }, s_arch: { drive: true }, partylights: { drive: true, wall: true }, y_rosearch: { drive: true }, y_bulbs: { drive: true, wall: true }, y_bridge: { water: true }, p_pier: { water: true }, y_gearlamp: POST, w_candle: POST, w_lights: { drive: true, wall: true }, w_arch: { drive: true }, w_bridge: { water: true }, j_lights: { drive: true, wall: true }, j_arch: { drive: true }, j_bridge: { water: true }, a_raft: { water: true }, j_torch: POST, canelamp: POST,
  streetlamp: POST, n_lamp: POST, xlamp: POST, t_flag: POST, mailbox: POST, d_traffic: POST, cane: POST, c_lollies: POST, n_bolt: POST,
};
export const ruleOf = (id: ThingId): Rule => RULES[id] ?? {};

/** What really touches the ground, for things that are wider higher up: others may stand under a crown, a cloth or the arm of a crane. */
const FEET: Partial<Record<ThingId, Box>> = {
  t_crane: [-1.3, 1.3, -1.3, 1.3], t_flag: [-0.6, 0.6, -0.6, 0.6], p_sail: [-0.2, 0.5, -0.6, 0.6], c_parasol: [-0.5, 0.8, -1.7, 1.7], d_lift: [-0.7, 0.7, -2.1, 2.1], r_tower: [-1.4, 1.8, -1.4, 1.4],
  m_drop: [-0.7, 0.8, -0.9, 0.9], tree: [-0.6, 0.9, -0.8, 0.8], sapling: [-0.4, 0.7, -0.4, 0.4], e_ufo: [-1.7, 1.7, -1.2, 1.9], e_robot: [-0.4, 0.6, -0.8, 1.3], lookout: [-0.9, 1.1, -1.1, 0.9],
  palm: [-0.7, 0.8, -0.8, 0.8], jungletree: [-1.1, 1.1, -1.1, 1.1], a_treecamp: [-1.4, 2.3, -1.2, 1.2],
};
export const footOf = (id: ThingId, box: Box): Box => FEET[id] ?? box;
