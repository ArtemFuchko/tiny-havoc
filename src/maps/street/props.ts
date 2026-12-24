import { loadProps, put, spot, type Place, type PropName, type Props } from '../kit';
import { beside } from '../sweep';
import { plan, pointAt, routeInfo } from '../track';
import { LAMPS, snowAt } from './ground';
import { FAR_CURB_Z, FRONT_Z, LAMP_SIZE, STREET_Y } from './town';

/** Stands in the snow at this place, `deep` metres under its surface. */
const on = (x: number, z: number, size: number, turn = 0, lean = 0, roll = 0, deep = 0.3): Place => spot(x, snowAt(x, z) - deep, z, size, turn, lean, roll);

const things = (): Partial<Record<PropName, readonly Place[]>> => ({
  bluecar: [spot(150, STREET_Y, -232, 36)],
  hydrant: [on(134, 134, 13, 100), on(-118, -118, 12, -60)],
  cone: [on(-92, -14, 7, 20), on(-150, -36, 7, 70, 0, 6), on(114, 118, 7, 10), on(-272, 96, 8, 0), on(286, -86, 8, 40)],
  coffee: [on(40, 74, 10, 150), on(-168, 28, 11, 30), on(292, 66, 12, 200)],
  bin: [on(-226, 128, 12, 60), on(-196, 136, 11, 200), on(176, -128, 12, 20), on(294, -36, 13, 180)],
  snowman: [on(-72, 122, 11, 60), on(150, 6, 9, 170)],
  mitten: [on(-34, -72, 9, 30), on(76, 96, 8, 160), on(-292, -70, 11, 60)],
  sled: [on(-6, 104, 9, 35), on(-160, 4, 8, 70)],
  shovel: [on(-104, -40, 9, 100), on(266, 116, 11, -120)],
  fir: [on(-292, 128, 15), on(196, 136, 13, 40), on(312, 100, 15, 90), on(20, 136, 11, 20), on(-318, -20, 14, 60), on(-172, -124, 11), on(140, -36, 9, 70), on(318, -100, 14, 10)],
  snowballs: [on(28, -96, 9, 40), on(-126, 26, 8), on(168, 60, 7, 120)],
});

/** Many copies, or far from the road: fewer triangles are enough. */
const LIGHT: ReadonlySet<PropName> = new Set(['fir', 'bin', 'snowballs']);

/** Rows of houses on both sides and at the ends of the street. */
const HOUSES: readonly (readonly [PropName, number, number, number])[] = [
  ['redhouse', -360, FRONT_Z, 90], ['shop', -214, FRONT_Z, 90], ['bluehouse', -70, FRONT_Z, 90], ['redhouse', 76, FRONT_Z, 90], ['shop', 222, FRONT_Z, 90], ['bluehouse', 368, FRONT_Z, 90],
  ['bluehouse', -290, FAR_CURB_Z - 62, -90], ['redhouse', -144, FAR_CURB_Z - 62, -90], ['shop', 2, FAR_CURB_Z - 62, -90], ['bluehouse', 148, FAR_CURB_Z - 62, -90], ['redhouse', 294, FAR_CURB_Z - 62, -90],
  ['redhouse', -432, 92, 0], ['bluehouse', -432, -54, 0], ['bluehouse', 440, 92, 180], ['shop', 440, -54, 180],
];

/** The boot stands along its shortcut: toe to the start, sole on the road. */
function buildBoot(props: Props): void {
  const route = plan.shortcuts.findIndex(({ kind }) => kind === 'boot') + 1;
  if (!route) return;
  const { from, to } = routeInfo(route);
  const SIZE = 15.5;
  const at = (k: number): ReturnType<typeof beside> => beside(pointAt(from + (to - from) * k, route), 0);
  const [toe, heel] = [at(0.32), at(0.66)];
  const turn = (Math.atan2(-(toe.z - heel.z), toe.x - heel.x) * 180) / Math.PI;
  const lean = (Math.atan2(toe.y - heel.y, Math.hypot(toe.x - heel.x, toe.z - heel.z)) * 180) / Math.PI;
  const middle = toe.add(heel).multiplyScalar(0.5);
  put(props, 'boot', [spot(middle.x, middle.y - 0.1 * SIZE, middle.z, SIZE, turn, lean)]);
}

/** Loads the models and puts them around the track, unless the player has already left for another map. */
export async function buildProps(): Promise<void> {
  const here = plan;
  const props = await loadProps(['street', 'winter', 'boot', 'bluecar', 'houses']);
  if (plan !== here) return;
  for (const [name, places] of Object.entries(things()) as [PropName, readonly Place[]][]) put(props, name, places, LIGHT.has(name));
  put(props, 'post', LAMPS.map(([x, z, turn]) => on(x, z, LAMP_SIZE, turn)), true);
  for (const name of ['redhouse', 'bluehouse', 'shop'] as const) put(props, name, HOUSES.filter(([n]) => n === name).map(([, x, z, turn]) => spot(x, 0, z, 42, turn)), true);
  buildBoot(props);
}
