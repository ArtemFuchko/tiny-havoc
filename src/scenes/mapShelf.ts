import { BUILDING, ownTracks } from '../builder/store';
import { MAPS } from '../maps/circuit';
import type { TrackPlan } from '../maps/plan';
import { named, option } from '../ui/option';
import { mapThumb, picture, tabToy, trackThumb } from '../ui/thumbs';

// The shelf of the MAPS tab: one card for every world. The player's own tracks lie under the map of their world like a stack of cards.
const SWIPE = 24; // pixels up or down
const tops = new Map<TrackPlan, TrackPlan>(); // which track of a world lies on top while another world is chosen
let turned = 0; // the stack has just been turned: 1 to the next track, -1 back

const isOwn = (plan: TrackPlan): boolean => ownTracks().some((t) => t.plan === plan);
const tracksOf = (world: TrackPlan): TrackPlan[] => [world, ...ownTracks().map((t) => t.plan).filter(({ theme }) => theme === world.theme)];

function worldCard(world: TrackPlan, chosen: TrackPlan, pick: (plan: TrackPlan) => void): HTMLElement {
  const tracks = tracksOf(world);
  const top = [chosen, tops.get(world)].find((plan) => plan && tracks.includes(plan)) ?? world;
  tops.set(world, top);
  const card = option(top.name, top === chosen, top.color, () => pick(top));
  card.append(picture(isOwn(top) ? trackThumb(top) : mapThumb(top)), named(top.name));
  if (tracks.length === 1) return card;

  const turn = (step: number): void => {
    turned = step;
    pick(tracks[(tracks.indexOf(top) + step + tracks.length) % tracks.length] as TrackPlan);
  };
  if (turned && top === chosen) {
    card.classList.add(turned > 0 ? 'from-below' : 'from-above');
    turned = 0;
  }
  let from: number | null = null;
  card.onpointerdown = (e) => void (from = e.clientY);
  card.onpointermove = (e) => {
    if (from === null || !e.buttons || Math.abs(e.clientY - from) < SWIPE) return;
    const step = e.clientY < from ? 1 : -1;
    from = null;
    turn(step);
  };
  const arrow = (step: number, side: string, label: string): HTMLButtonElement => {
    const button = Object.assign(document.createElement('button'), { className: `flip ${side}`, onclick: () => turn(step), tabIndex: -1 });
    button.setAttribute('aria-label', label);
    return button;
  };
  const stack = document.createElement('div');
  stack.className = 'world';
  const sides = document.createElement('div');
  sides.append(arrow(-1, 'up', `Previous track of ${world.name}`), arrow(1, 'down', `Next track of ${world.name}`));
  stack.append(card, sides);
  return stack;
}

/** The worlds; in front of them the way to the desk where tracks are made. */
export function mapOptions(chosen: TrackPlan, pick: (plan: TrackPlan) => void, onBuild: (track: TrackPlan | null) => void): HTMLElement[] {
  const worlds = MAPS.map((world) => worldCard(world, chosen, pick));
  if (!BUILDING) return worlds;
  const build = option('Build your own track', false, '#f0a52a', () => onBuild(isOwn(chosen) ? chosen : null), 'build');
  build.append(picture(tabToy('maps', '')), named('BUILD'));
  return [build, ...worlds];
}
