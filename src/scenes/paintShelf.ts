import { CHROME_PAINT, EMERALD_PAINT, GOLD_PAINT, PAINTS, changeLook, lookOf } from '../garage/profile';
import type { WorldId } from '../career/worlds';
import { t, type Text } from '../i18n';
import { allCaught } from '../secret/finds';
import { named, option } from '../ui/option';
import type { CarSpec } from '../vehicles/specs';

/** Polished metal, one kind for all golden animals of a world. */
const METALS: readonly { paint: string; name: Text; world: WorldId }[] = [{ paint: GOLD_PAINT, name: 'GOLD', world: 'winter' }, { paint: CHROME_PAINT, name: 'CHROME', world: 'yard' }, { paint: EMERALD_PAINT, name: 'EMERALD', world: 'jungle' }];

/** The drops of paint below the car in the STYLE tab; the first one is the colour it came with. */
export function paintOptions({ name, color }: CarSpec, refresh: () => void): HTMLElement[] {
  const now = lookOf(name).paint;
  return [undefined, ...PAINTS, ...METALS.filter(({ world }) => allCaught(world)).map(({ paint }) => paint)].map((paint) => {
    const button = option(paint ?? 'Factory colour', paint === now, paint ?? color, () => {
      changeLook(name, { paint });
      refresh();
    });
    if (!paint) button.append(named(t('FACTORY')));
    const metal = METALS.find((one) => one.paint === paint);
    if (metal) button.append(named(t(metal.name)));
    button.classList.toggle('metal', !!metal);
    return button;
  });
}
