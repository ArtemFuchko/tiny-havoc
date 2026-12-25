import type { Spot } from '../builder/line';
import type { Route } from '../builder/route';
import { lend } from '../maps/desk/own';
import { pointAt } from '../maps/track';
import { testDrive } from './rules';

/**
 * Bots try a new road before it is finished. A jump that they do not make becomes a slope: `remake` builds the road without it.
 * Returns the road that works, or null when somebody got stuck.
 */
export function tryOut(first: Route, remake: (without: Spot[]) => Route): Route | null {
  const failed: Spot[] = [];
  let route = first;
  for (;;) {
    const before = failed.length;
    let stuck = false;
    lend(route.plan, () => {
      const result = testDrive();
      stuck = result.stuck;
      result.falls.forEach((n, i) => n > 1 && failed.push(pointAt(route.plan.jumps[i]?.at ?? 0)));
    });
    if (failed.length === before || failed.length > 12) return stuck ? null : route;
    route = remake(failed);
  }
}
