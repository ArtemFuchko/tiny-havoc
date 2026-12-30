import type { WorldId } from '../career/worlds';
import { t, type Text } from '../i18n';
import type { PropName } from '../maps/kit';
import type { TownId } from './plans';
import { townNow } from './which';
import { footOf, ruleOf, type Box, type Rule } from './zones';

// Everything that can stand around a garage. Pure data: id (the model), name, price, its box on the ground in metres (front, back, sides), its height.
export type ThingId = PropName;
/** Where a thing is sold: only for one car, for the garden, for the workshop, from a world, or nowhere because it is the prize of an event. */
export type Shelf = 'own' | 'garden' | 'garage' | WorldId | 'event';
export interface Thing {
  id: ThingId;
  name: Text;
  price: number;
  shelf: Shelf;
  towns: readonly TownId[]; // where it is sold; what stands in one town is not in the other
  car?: string; // only this car can have it
  medals?: number; // of its world, before it can be bought
  box: Box; // looking along +x, like the model
  foot: Box; // the part of it that touches the ground
  rule: Rule; // where it may stand
  high: number;
  size: number; // of the model
  flat?: boolean; // other things may stand on it
}
type Row = readonly [id: ThingId, name: Text, price: number, left: number, right: number, back: number, front: number, high: number];

const OWN: Record<string, readonly Row[]> = {
  Tank: [
    ['t_fire', 'Fire barrel', 90, -0.7, 0.7, -0.7, 0.7, 2.8], ['t_flag', 'Gear flag', 120, -0.6, 0.6, -2.3, 0.6, 4.7],
    ['t_scrap', 'Scrap heap', 220, -1.5, 1.9, -2, 1.8, 2.3], ['t_crane', 'Mace crane', 420, -1.3, 2.7, -1.3, 1.3, 5.3],
  ],
  Pirate: [
    ['p_chest', 'Treasure chest', 90, -0.8, 1.3, -1, 1, 2], ['p_cannon', 'Old cannon', 120, -1, 1.6, -1.5, 0.8, 1.9], ['p_sail', 'Sail', 150, -0.2, 0.6, -1.7, 1.7, 4.6],
    ['p_pier', 'Pier', 180, -1.5, 1.5, -2.2, 2.2, 1.6], ['p_pool', 'Pond with a boat', 340, -2.6, 3, -2.5, 2.5, 2], ['p_light', 'Lighthouse', 420, -1.6, 1.6, -1.6, 1.6, 6],
  ],
  Nightrider: [
    ['n_lamp', 'Neon lamp', 60, -0.5, 0.5, -0.6, 0.6, 4.9], ['n_bolt', 'Neon bolt', 110, -0.5, 0.6, -1.2, 1.1, 3.9], ['n_dj', 'DJ desk', 160, -0.8, 0.8, -1.7, 1.7, 1.3],
    ['n_speakers', 'Loudspeakers', 200, -0.7, 0.7, -1.7, 1.7, 2.7], ['n_disco', 'Disco ball', 260, -0.9, 0.9, -0.9, 0.9, 4], ['n_lift', 'Glowing lift', 420, -1.7, 2.2, -1.7, 1.7, 3.2],
  ],
  Cute: [
    ['c_lollies', 'Lollipops', 60, -0.6, 0.6, -1.4, 1.4, 2.7], ['c_parasol', 'Table with a parasol', 130, -1.7, 1.7, -1.7, 1.7, 3.4], ['c_arch', 'Heart arch', 170, -0.9, 0.9, -2.5, 2.4, 4],
    ['c_icecream', 'Ice cream stand', 260, -0.9, 1.9, -1.5, 2.1, 5.6], ['c_choco', 'Chocolate fountain', 340, -2.2, 2.2, -2.2, 2.2, 2.9], ['c_carousel', 'Carousel', 460, -2.5, 2.5, -2.5, 2.5, 5.6],
  ],
  Drifter: [
    ['d_traffic', 'Traffic light', 80, -0.5, 0.6, -0.5, 0.5, 3.8], ['d_drinks', 'Cold drinks', 140, -0.6, 0.8, -0.9, 0.9, 3.4], ['d_rack', 'Rack of wheels', 160, -0.5, 0.5, -1.4, 1.4, 2.9],
    ['d_tower', 'Tyre tower', 220, -0.9, 1.7, -1.7, 1.6, 4.6], ['d_pad', 'Drift circle', 300, -2.5, 2.5, -2.5, 2.5, 1.2], ['d_lift', 'Car lift', 400, -1.2, 1.2, -2.2, 2.2, 3.9],
  ],
  Speedster: [
    ['s_drums', 'Oil drums', 90, -1.1, 2.6, -2.3, 1.3, 1.4], ['s_pump', 'Fuel pump', 140, -0.7, 0.8, -1.1, 0.8, 4], ['s_arch', 'Finish arch', 180, -0.6, 0.6, -2.5, 2.5, 4],
    ['s_podium', 'Star podium', 240, -1.7, 1.7, -1.7, 1.7, 2.9], ['s_turbo', 'Giant turbo', 320, -1, 1, -1.5, 1.2, 2.8], ['s_rocket', 'Rocket', 460, -2, 2, -1.9, 1.9, 5.3],
  ],
  Rebel: [
    ['r_crates', 'Camping boxes', 80, -1, 1.2, -1.4, 1.3, 2], ['r_kayak', 'Kayak', 120, -0.6, 0.8, -2, 2, 1], ['r_hammock', 'Hammock', 150, -0.6, 0.6, -2.2, 2.2, 2.4],
    ['r_fire', 'Campfire', 200, -1.6, 1.5, -1.6, 1.6, 2.1], ['r_tent', 'Tent', 280, -2.3, 2.5, -2, 2, 2.4], ['r_tower', 'Watch tower', 420, -1.8, 1.8, -1.8, 1.8, 6.6],
  ],
  Military: [
    ['m_sacks', 'Sandbags', 70, -0.8, 0.5, -1.6, 1.6, 2.1], ['m_drop', 'Supply drop', 160, -1.5, 1.5, -1.6, 1.6, 3.9], ['m_light', 'Searchlight', 180, -0.9, 0.9, -1, 1, 3.5],
    ['m_radar', 'Radar', 240, -0.7, 1.4, -1.6, 1.7, 3.4], ['m_tent', 'Army tent', 300, -2.1, 2.7, -1.7, 2, 4], ['m_drone', 'Drone', 420, -2.2, 2.2, -2.2, 2.2, 1.8],
  ],
};
/** Goes together with what is drawn on the ground, see `brushes`. */
const KIT: readonly Row[] = [
  ['y_gearlamp', 'Gear lamp', 90, -0.5, 0.5, -0.6, 0.6, 4.3], ['y_bulbs', 'String of lights', 110, -0.4, 0.4, -2.35, 2.35, 3.1], ['y_bed', 'Flowers in a tyre', 120, -1.3, 1.3, -1.3, 1.3, 1.6],
  ['y_bridge', 'Little bridge', 160, -2.7, 2.7, -1.2, 1.2, 2], ['y_picnic', 'Picnic table', 170, -1.5, 1.5, -1.5, 1.5, 3.6], ['y_rosearch', 'Rose arch', 190, -0.7, 0.7, -2.6, 2.6, 4],
  ['y_mound', 'Little hill', 150, -2.7, 2.8, -2.4, 2.4, 1.4], ['y_hill', 'Hill with stairs', 280, -2.9, 3.2, -3, 3, 4.2], ['y_fountain', 'Fountain of parts', 360, -2.3, 2.3, -2.3, 2.3, 3.2],
];
const GARDEN: readonly Row[] = [
  ['sapling', 'Little tree', 25, -0.7, 0.7, -0.7, 0.7, 3.3], ['hedge', 'Hedge', 30, -0.6, 0.7, -1.3, 1.3, 1.2], ['planter', 'Flowers', 40, -0.5, 0.5, -1.1, 1.1, 1],
  ['tree', 'Big tree', 70, -1.2, 1.2, -1.2, 1.2, 5.8], ['streetlamp', 'Street lamp', 80, -0.5, 0.5, -0.5, 0.5, 5],
  ['fountain', 'Fountain', 380, -2.5, 2.5, -2.5, 2.5, 3.3],
];
const ANYWHERE: readonly Row[] = [['mailbox', 'Letter box', 45, -0.6, 0.7, -0.4, 0.5, 2], ['parkbench', 'Bench', 55, -0.6, 0.6, -1.1, 1.1, 1.6]];
/** The garden of the winter town. */
const ICY: readonly Row[] = [
  ['w_candle', 'Ice candle', 70, -0.6, 0.6, -0.6, 0.6, 1.5], ['w_lights', 'Winter lights', 110, -0.4, 0.4, -2.4, 2.4, 2.9], ['w_fire', 'Warm fire', 140, -1.8, 1.8, -1.8, 1.8, 1.5],
  ['w_bridge', 'Snowy bridge', 160, -2.8, 2.8, -1.2, 1.2, 2], ['w_mound', 'Heap of snow', 120, -2.3, 2.2, -2.1, 2, 1.4], ['w_arch', 'Arch of lights', 190, -0.6, 0.6, -2.8, 2.8, 4],
  ['w_bear', 'Ice bear', 220, -1.3, 1.4, -1.3, 1.3, 2.8], ['w_igloo', 'Igloo', 260, -2.3, 2.5, -2.4, 2.5, 2.1], ['w_slide', 'Ice slide', 300, -3.1, 3.4, -1.7, 1.7, 3.2], ['w_fountain', 'Frozen fountain', 340, -2.6, 2.6, -2.6, 2.6, 3.1],
];
/** Two for every car that only the winter has. */
const OWN_ICY: Record<string, readonly Row[]> = {
  Tank: [['i_plough', 'Snow plough', 380, -2.5, 2.9, -1.9, 1.9, 3.1], ['i_fort', 'Iron fort', 440, -2.7, 2.7, -2.6, 2.6, 4.4]],
  Pirate: [['i_cave', 'Treasure cave', 360, -2.5, 2.6, -2.8, 2.8, 3], ['i_ship', 'Frozen ship', 460, -2.9, 2.9, -2.4, 2.4, 4.6]],
  Nightrider: [['i_flake', 'Neon snowflake', 280, -1.3, 1.3, -1.3, 1.3, 4.3], ['i_rink', 'Neon rink', 420, -3, 3, -3, 3, 1.5]],
  Cute: [['i_cocoa', 'Cocoa fountain', 340, -2, 2, -2.4, 2.4, 2.9], ['i_igloo', 'Pink igloo', 400, -2.4, 2.6, -2.5, 2.6, 2.3]],
  Drifter: [['i_snowgun', 'Snowball cannon', 340, -2, 2.2, -1.7, 1.8, 2.9], ['i_circle', 'Ice circle', 400, -2.9, 2.9, -2.9, 2.9, 0.4]],
  Speedster: [['i_stove', 'Turbo stove', 300, -1.8, 1.8, -1.7, 1.7, 3.2], ['i_ramp', 'Rocket ramp', 420, -2.8, 3, -1.5, 1.5, 2.8]],
  Rebel: [['i_sleigh', 'Forest sleigh', 300, -1, 1.4, -2.5, 2.6, 2.5], ['i_sauna', 'Sauna', 440, -2.6, 2.5, -2.9, 2.7, 3.9]],
  Military: [['i_station', 'Radio hut', 380, -2.2, 2.1, -2.4, 2.5, 4.3], ['i_hangar', 'Little hangar', 420, -2.8, 2.6, -2.8, 2.8, 3.6]],
};
/** The garden of the jungle town. */
const JUNGLY: readonly Row[] = [
  ['hibiscusbush', 'Hibiscus', 40, -1.2, 1.2, -1.3, 1.4, 1.9], ['palm', 'Palm', 70, -0.9, 1.3, -0.9, 0.9, 5.2],
  ['j_torch', 'Bamboo torch', 70, -0.5, 0.6, -0.6, 0.45, 2.8], ['j_lights', 'Flower lights', 110, -0.45, 0.45, -2.45, 2.45, 3.3], ['j_drums', 'Jungle drums', 140, -1.2, 1, -1.3, 1.4, 1.8],
  ['j_bridge', 'Rope bridge', 160, -2.7, 2.8, -1.4, 1.4, 1.7], ['j_table', 'Coconut bar', 170, -1.7, 1.7, -1.7, 1.7, 3.7], ['j_arch', 'Hibiscus arch', 190, -0.75, 0.8, -2.85, 2.85, 4.3],
  ['j_hill', 'Hill with a palm', 220, -2.5, 2.6, -2.3, 2.4, 4.6], ['j_swing', 'Leaf swing', 240, -1.1, 1.3, -2.4, 2.4, 3.4], ['j_slide', 'Elephant slide', 300, -3.1, 3.1, -2, 2.1, 3.4], ['j_fountain', 'Frog fountain', 340, -2.6, 2.6, -2.6, 2.6, 3],
];
/** Two for every car that only the jungle has. */
const OWN_JUNGLY: Record<string, readonly Row[]> = {
  Tank: [['a_catapult', 'Coconut catapult', 380, -2.9, 2.8, -2.4, 2.3, 3.2], ['a_totem', 'Iron totem', 440, -1.9, 1.9, -2, 2, 5.5]],
  Pirate: [['a_raft', 'Raft', 360, -2.6, 2.6, -2, 2, 4.5], ['a_skull', 'Skull rock', 460, -2.7, 2.3, -2.3, 2.5, 4]],
  Nightrider: [['a_glowshroom', 'Glowing mushrooms', 280, -1.9, 1.9, -2, 2, 3.5], ['a_djbar', 'Music bar', 420, -2.4, 2.4, -3.2, 3.2, 4.2]],
  Cute: [['a_flamingo', 'Flamingo', 340, -2, 2, -2, 2, 4.1], ['a_petalbed', 'Bed of petals', 400, -2.1, 2.2, -2.2, 2.2, 3.9]],
  Drifter: [['a_tyreswing', 'Tyre swing', 340, -2.5, 2.4, -1.8, 2, 5.1], ['a_cobra', 'Cobra ramp', 420, -2.6, 2.5, -2.3, 2.3, 3.8]],
  Speedster: [['a_jetcanoe', 'Jet canoe', 340, -2.8, 2.8, -1.7, 1.7, 2.1], ['a_volcano', 'Volcano', 440, -2.7, 2.7, -2.7, 2.7, 4.1]],
  Rebel: [['a_croc', 'Crocodile bench', 300, -2.8, 2.6, -1.3, 1.5, 1.6], ['a_treecamp', 'Tree camp', 460, -2.2, 2.3, -1.9, 1.9, 6]],
  Military: [['a_hideout', 'Hide-out', 380, -2.6, 2.6, -2.8, 2.6, 3.6], ['a_copter', 'Old helicopter', 440, -3, 2.6, -2.4, 1.6, 2.8]],
};
const GARAGE: readonly Row[] = [
  ['roadcone', 'Road cone', 15, -0.4, 0.4, -0.4, 0.4, 1.1], ['starmat', 'Star mat', 50, -1, 1, -1.5, 1.5, 0.1], ['partylights', 'Party lights', 75, -0.1, 0.3, -2.2, 2.2, 2.6], ['workbench', 'Workbench', 130, -0.6, 0.5, -1.4, 1.4, 2.4],
];
const EVENTS: readonly Row[] = [
  ['e_robot', 'Tin robot', 500, -0.6, 0.7, -1.6, 1.3, 4.1], ['e_balloon', 'Hot-air balloon', 500, -1.4, 1.4, -1.4, 1.4, 6.4], ['e_ufo', 'Flying saucer', 500, -2.2, 2.2, -2.2, 2.2, 4.1],
  ['e_arcade', 'Arcade machine', 500, -0.8, 1, -0.9, 0.9, 3], ['e_duck', 'Bath duck', 500, -1.8, 1.8, -1.8, 1.8, 3.3], ['e_dino', 'Dinosaur', 500, -2.4, 2.5, -0.9, 0.9, 3.9],
];
/** From the worlds, the number in front is how many medals of that world they need. */
const FROM: Record<TownId, readonly (readonly [medals: number, size: number, ...row: Row])[]> = {
  winter: [
    [2, 0.6, 'gift_red', 'Red present', 40, -0.8, 0.9, -0.8, 0.9, 1.3], [5, 0.7, 'cane', 'Candy cane', 60, -0.7, 0.7, -0.9, 0.7, 2.9], [9, 0.6, 'gift_violet', 'Violet present', 50, -0.6, 0.7, -0.6, 0.7, 1.8],
    [20, 0.75, 'snowman', 'Snowman', 120, -1.1, 1.2, -1.3, 1.3, 3.4], [28, 0.7, 'sled', 'Sledge', 140, -1.8, 2.1, -0.8, 0.9, 0.8],
    [38, 0.85, 'xlamp', 'Frosty lamp', 110, -0.7, 0.7, -0.7, 0.7, 4.5], [50, 0.8, 'xtree', 'Christmas tree', 260, -1.7, 1.7, -1.8, 1.8, 5.6],
  ],
  yard: [
    [2, 0.75, 'yardblock', 'Striped block', 40, -0.7, 0.9, -1.1, 1.1, 1.6], [9, 0.65, 'woodcrates', 'Wooden crates', 60, -0.7, 0.6, -1.1, 1.1, 1.9],
    [14, 0.6, 'tyreheap', 'Heap of tyres', 90, -1.2, 1.2, -2.2, 1.2, 1.6], [20, 0.7, 'toolboxes', 'Tool boxes', 120, -0.9, 0.9, -1.6, 1.5, 1.9], [28, 0.55, 'bigpipe', 'Rusty pipe', 160, -1.1, 1.7, -1.9, 1.9, 2],
    [38, 0.6, 'lookout', 'Look-out', 220, -1.4, 1.4, -1.4, 1.4, 5.1], [50, 0.62, 'oldtruck', 'Old truck', 300, -2.8, 2, -1.3, 1.3, 2.1],
  ],
  jungle: [
    [2, 0.8, 'giantfern', 'Fern', 40, -1, 1, -1, 1, 1], [9, 1.2, 'canelamp', 'Cane lamp', 80, -0.5, 1.1, -0.5, 0.6, 3.9],
    [14, 1.5, 'monkey_dance', 'Dancing monkey', 110, -0.8, 0.6, -0.9, 0.9, 2.1], [20, 0.95, 'idol', 'Stone head', 140, -0.9, 1.2, -1.3, 1.5, 2.6], [28, 1.05, 'bananas', 'Banana bush', 120, -1.6, 1.6, -1.5, 1.7, 2.3],
    [38, 0.85, 'jungletree', 'Jungle tree', 220, -1.6, 1.6, -1.6, 1.6, 5.8], [50, 0.85, 'treehouse', 'Tree house', 300, -2, 2.3, -1.9, 2, 5.1],
  ],
};

const ALL: readonly TownId[] = ['winter', 'yard', 'jungle'];
const thing = (shelf: Shelf, [id, name, price, left, right, back, front, high]: Row, more: Partial<Thing> = {}): Thing =>
  ({ id, name, price, shelf, towns: ALL, box: [left, right, back, front], foot: footOf(id, [left, right, back, front]), rule: ruleOf(id), high, size: 1, ...(id === 'starmat' ? { flat: true } : {}), ...more });

export const THINGS: readonly Thing[] = [
  ...Object.entries(OWN).flatMap(([car, rows]) => rows.map((row) => thing('own', row, { car }))),
  ...Object.entries(OWN_ICY).flatMap(([car, rows]) => rows.map((row) => thing('own', row, { car, towns: ['winter'] }))),
  ...[...KIT, ...GARDEN].map((row) => thing('garden', row, { towns: ['yard'] })),
  ...Object.entries(OWN_JUNGLY).flatMap(([car, rows]) => rows.map((row) => thing('own', row, { car, towns: ['jungle'] }))),
  ...ICY.map((row) => thing('garden', row, { towns: ['winter'] })),
  ...JUNGLY.map((row) => thing('garden', row, { towns: ['jungle'] })),
  ...ANYWHERE.map((row) => thing('garden', row)),
  ...GARAGE.map((row) => thing('garage', row)),
  ...EVENTS.map((row) => thing('event', row)),
  ...Object.entries(FROM).flatMap(([world, rows]) => rows.map(([medals, size, ...row]) => thing(world as TownId, row, { medals, size, towns: [world as TownId] }))),
];
const byId = new Map(THINGS.map((t) => [t.id as string, t]));
export const thingOf = (id: string): Thing | undefined => byId.get(id);
/** What the town of the player sells. */
export const thingsHere = (): Thing[] => THINGS.filter(({ towns }) => towns.includes(townNow()));
export const ownThings = (car: string): Thing[] => thingsHere().filter((t) => t.car === car);
/** The name of a prize in the language of the player. */
export const prizeName = (id: string): string => t(thingOf(id)?.name ?? 'Surprise box');
