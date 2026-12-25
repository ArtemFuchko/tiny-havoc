import { sound } from '../audio/sounds';
import { boxes } from '../career/box';
import { coins } from '../garage/profile';
import { addFish, feed } from '../home/aquarium';
import { fetchNext, rebuild } from '../home/home';
import { FEED_COINS, FISH, REPAIRS, buyFish, feedFish, fixedCount, hasFish, isFixed, isHungry, openRepairs, payRepair, untilBox, type Fish, type Repair } from '../home/repairs';
import { el } from '../ui/dom';
import { named, option } from '../ui/option';
import { homeThumb, picture } from '../ui/thumbs';
import { openGifts } from './gift';
import { offerFor } from './offer';
import { endTour, hangPrices, lookAtCorner, startTour } from './tour';

// The first tab of the menu: the garage of the player, its repairs and the fish.
const ADMIRE = 2200; // milliseconds the camera stays at what has just been repaired
let chosen: Repair | Fish | null = null;
let admiring = 0;

const isRepair = (what: Repair | Fish): what is Repair => 'at' in what;

/** Something can be repaired right now, or the fish are hungry. */
export const homeCalls = (): boolean => isHungry() || openRepairs().some(({ price }) => price <= coins());

function look(what: Repair | Fish | null): void {
  chosen = what;
  if (!admiring) lookAtCorner(!what ? null : isRepair(what) ? what.id : 'tank');
}

/** Stays at a corner for a moment, then shows the whole room again. */
function admire(id: Repair['id'], then: () => void): void {
  clearTimeout(admiring);
  lookAtCorner(id);
  admiring = window.setTimeout(() => {
    admiring = 0;
    look(chosen);
    then();
  }, ADMIRE);
}

function summary(): string {
  const [done, all] = [fixedCount(), REPAIRS.length];
  const text = done < all ? `Win stars and fix it corner by corner. ${untilBox()} more ${untilBox() === 1 ? 'repair brings' : 'repairs bring'} a surprise box.` : isHungry() ? 'Everything shines. The fish are hungry!' : 'Everything shines. The fish are happy.';
  return `<h2 class="card-title">My garage</h2><div class="home-way"><div class="way" style="--way:${done / all}"><b>${done} / ${all}</b></div><p>${text}</p></div>`;
}

function repair(what: Repair, refresh: () => void): void {
  const paid = payRepair(what);
  if (!paid) return;
  chosen = null;
  sound('buy');
  void rebuild(what.id).then(() => sound('ready'));
  admire(what.id, () => (paid.box && boxes() ? openGifts(refresh) : undefined));
  refresh();
}

function fishOptions(refresh: () => void): HTMLElement[] {
  if (!isFixed('tank')) return [];
  const cards: HTMLElement[] = [];
  if (isHungry()) {
    const card = option('Feed the fish', false, '#7fe4ff', () => {
      if (!feedFish()) return;
      feed();
      sound('buy');
      admire('tank', () => undefined);
      refresh();
    }, 'repair feed');
    card.append(picture(homeThumb('fish_orange')), Object.assign(named(''), { className: 'price', innerHTML: `FEED +${FEED_COINS}<i class="coin"></i>` }));
    cards.push(card);
  }
  return [...cards, ...FISH.filter(({ id }) => !hasFish(id)).map((fish) => card(fish, homeThumb(`fish_${fish.id}`), '#7fe4ff', refresh))];
}

function card(what: Repair | Fish, image: string, paint: string, refresh: () => void): HTMLElement {
  const button = option(what.name, what.id === chosen?.id, paint, () => {
    look(chosen?.id === what.id ? null : what);
    refresh();
  }, 'repair');
  button.append(picture(image), Object.assign(named(String(what.price)), { className: 'price' }));
  button.classList.toggle('affordable', what.price <= coins());
  return button;
}

/** Draws the tab and returns its cards. */
export function homeOptions(refresh: () => void): HTMLElement[] {
  startTour();
  fetchNext();
  const info = el('#info');
  const what = chosen;
  if (!what) info.innerHTML = summary();
  else {
    const [head, pay] = isRepair(what)
      ? [`<h2 class="card-title">${what.name}</h2><p class="about">${what.text}</p>`, () => repair(what, refresh)]
      : [`<h2 class="card-title">${what.name}</h2><p class="about">A new friend for the aquarium.</p>`, () => {
        if (!buyFish(what)) return;
        chosen = null;
        addFish(what.id);
        sound('buy');
        admire('tank', () => undefined);
        refresh();
      }];
    offerFor(info, head, what.price, isRepair(what) ? 'FIX' : 'BUY', pay, refresh);
  }
  hangPrices((id) => {
    look(REPAIRS.find((r) => r.id === id) ?? null);
    refresh();
  }, what && isRepair(what) ? what.id : null);
  return [...openRepairs().map((r) => card(r, homeThumb(r.id), '#ffe2a8', refresh)), ...fishOptions(refresh)];
}

export function leaveHomeTab(): void {
  clearTimeout(admiring);
  admiring = 0;
  chosen = null;
  endTour();
}
