import { PAINTS, changeLook, lookOf } from '../garage/profile';
import { named, option } from '../ui/option';
import type { CarSpec } from '../vehicles/specs';

/** The drops of paint below the car in the STYLE tab; the first one is the colour it came with. */
export function paintOptions({ name, color }: CarSpec, refresh: () => void): HTMLElement[] {
  const now = lookOf(name).paint;
  return [undefined, ...PAINTS].map((paint) => {
    const button = option(paint ?? 'Factory colour', paint === now, paint ?? color, () => {
      changeLook(name, { paint });
      refresh();
    });
    if (!paint) button.append(named('FACTORY'));
    return button;
  });
}
