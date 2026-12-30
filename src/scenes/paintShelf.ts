import { CHROME_PAINT, GOLD_PAINT, PAINTS, changeLook, lookOf } from '../garage/profile';
import { t } from '../i18n';
import { allCaught } from '../secret/finds';
import { named, option } from '../ui/option';
import type { CarSpec } from '../vehicles/specs';

/** The drops of paint below the car in the STYLE tab; the first one is the colour it came with. */
export function paintOptions({ name, color }: CarSpec, refresh: () => void): HTMLElement[] {
  const now = lookOf(name).paint;
  return [undefined, ...PAINTS, ...(allCaught('winter') ? [GOLD_PAINT] : []), ...(allCaught('yard') ? [CHROME_PAINT] : [])].map((paint) => {
    const button = option(paint ?? 'Factory colour', paint === now, paint ?? color, () => {
      changeLook(name, { paint });
      refresh();
    });
    if (!paint) button.append(named(t('FACTORY')));
    if (paint === GOLD_PAINT) button.append(named(t('GOLD')));
    if (paint === CHROME_PAINT) button.append(named(t('CHROME')));
    button.classList.toggle('metal', paint === GOLD_PAINT || paint === CHROME_PAINT);
    return button;
  });
}
