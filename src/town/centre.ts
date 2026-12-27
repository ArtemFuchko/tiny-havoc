import { WORLDS, medalsIn, worldDone } from '../career/worlds';
import { spot, type Place, type PropName } from '../maps/kit';
import { LIFT, square } from './layout';
import { hasEverything } from './plots';
import { SHOP_SIZE, isOpen, shopsHere } from './shops';
import { townNow } from './which';

// What changes on the square of a town: something that grows with every medal of its world, the cups that have been won, the shops that are open. Pure data.
type Things = Map<PropName, Place[]>;
const FULL = 480; // medals of a world
const STOREYS = [1, 10, 25, 50, 90, 150, 240, 360] as const; // medals for the next piece of the tower

/** How far it has come, 0 to 1. The first medals show most. */
const growth = (): number => Math.sqrt(Math.min(1, medalsIn(townNow()) / FULL));

function tower(stand: (name: PropName, x: number, y: number, z: number, size: number, turn: number) => void): void {
  const [x, z] = [square().x - 2.4, square().z - 2.4];
  stand('tower_base', x, 0, z, 1, 0);
  let y = 1.56;
  let size = 1;
  STOREYS.filter((need) => medalsIn('yard') >= need).forEach((_, i) => {
    const name = i % 2 ? 'tower_band' : 'tower_tyres';
    stand(name, x, y, z, size, i * 47);
    y += (i % 2 ? 1 : 2.4) * size;
    size *= 0.955;
  });
  stand('tower_top', x, y, z, size, -45);
}

const GIFTS = [[1.4, -5.4, 'gift_red', 1.15], [-0.6, -1.4, 'gift_blue', 1.2], [-5.6, 1.4, 'gift_violet', 1.05], [-9.6, -2.6, 'gift_green', 1.1], [-2, -9.8, 'gift_blue', 1], [2.6, -3.2, 'gift_green', 0.8], [-3.2, 1.9, 'gift_red', 0.85]] as const;
function tree(stand: (name: PropName, x: number, y: number, z: number, size: number, turn: number) => void): void {
  const { x, z } = square();
  stand('xtree', x - 4.2, 0, z - 4.2, 0.95 + 2.5 * growth(), 45);
  GIFTS.slice(0, Math.floor(medalsIn('winter') / 6)).forEach(([dx, dz, name, size]) => stand(name, x + dx, 0, z + dz, size, dx * 40));
}

export function centreOf(): ReadonlyMap<PropName, readonly Place[]> {
  const list: Things = new Map();
  const stand = (name: PropName, x: number, y: number, z: number, size = 1, turn = 0): void => void list.set(name, [...(list.get(name) ?? []), spot(x, LIFT + y, z, size, turn)]);
  if (townNow() === 'winter') tree(stand);
  else {
    tower(stand);
    // The cups that have been won share a podium in front of it.
    const [x, z] = [square().x + 5.6, square().z + 5.6];
    stand('podium', x, 0, z, 0.8);
    const cups: PropName[] = WORLDS.filter(worldDone).map(({ id }) => `cup_${id}` as const);
    if (cups.length && hasEverything()) cups.push('cup_town');
    cups.forEach((cup, i) => {
      const aside = (i - (cups.length - 1) / 2) * 1.1;
      stand(cup, x + aside, 1, z - aside, 0.75, -45);
    });
  }
  for (const shop of shopsHere()) {
    if (isOpen(shop)) stand(shop.id, shop.x, 0, shop.z, SHOP_SIZE, shop.turn);
    else stand('yardblock', shop.x, 0, shop.z, 1.1, shop.turn); // the place is kept free
  }
  return list;
}
/** Models that the square may need. */
export const centreModels = (): PropName[] => [...centreOf().keys()];
