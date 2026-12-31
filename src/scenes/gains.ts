import { LEAGUES, giveCups, leagueAt, type Gain } from '../career/cups';
import { trackTomorrow } from '../career/daily';
import { countGift } from '../career/gifts';
import { goalsOf, medalsOf } from '../career/medals';
import { unveilings } from '../career/hall';
import { countWeek, eventNow } from '../career/week';
import { TASK_COINS, countRace, type Deeds, type News } from '../career/tasks';
import { career } from '../career/store';
import { worldOf } from '../career/worlds';
import { LOOKS } from '../secret/builds';
import { caughtNow } from '../secret/scene';
import { payCoins } from '../garage/profile';
import { t, type Text } from '../i18n';
import { plan } from '../maps/track';
import { platform } from '../platform';
import { countHits } from '../town/plots';
import { prizeName } from '../town/things';
import { topOf } from '../town/tops';
import { el } from '../ui/dom';
import { iconImage } from '../ui/skins/icons';
import { cupImage, wayUp } from './league';

// What a finished race has brought besides stars: medals, cups, finished tasks, boxes. Stands on the right side of the results.
const MEDAL_COINS = 40;
const FEW = 4; // so many lines have room in full size
const CURIOUS = 3; // races after which a player hears what waits for him tomorrow, as long as there is not more to tell than that
const ROOM = 2;
const line = (picture: string, text: string, value = ''): string => `<li>${picture}<span>${text}</span><b>${value}</b></li>`;

/** The three medals of this track: won just now, won before, or still open. */
function medalRow({ car, map, mode }: Deeds, fresh: readonly boolean[]): string {
  const won = medalsOf(car, map, mode);
  return `<div class="medals">${goalsOf(plan, mode, car).map(({ icon, text }, i) => `<span class="${fresh[i] ? 'fresh' : won[i] ? '' : 'open'}">${iconImage(won[i] ? `medal_${icon}` : 'medal_none')}<b>${text}</b></span>`).join('')}</div>`;
}

function cupLine({ change, after }: Gain): string {
  const sign = change > 0 ? `+${change}` : String(change);
  return `<div class="cups ${change < 0 ? 'down' : ''}">${cupImage(leagueAt(after))}<b>${change ? sign : '0'}</b><div class="way" style="--way:${wayUp(after)}"><b>${after}${LEAGUES[leagueAt(after) + 1] ? ` / ${LEAGUES[leagueAt(after) + 1]?.from}` : ''}</b></div></div>`;
}

function newsLines({ finished, allDone, winBox }: News, gain: Gain | null, present: boolean, event: boolean, top: string, more: number): string {
  const rows = finished.map(({ text }) => line(iconImage('tasks'), text, `+${TASK_COINS}<i class="coin"></i>`));
  if (gain?.risen) rows.unshift(line(cupImage(leagueAt(gain.after)), `${t(LEAGUES[leagueAt(gain.after)]?.name ?? 'Cardboard league')}!`));
  if (gain?.risen || allDone || winBox) rows.push(line(iconImage('box'), [gain?.risen && t('New league'), allDone && t('All tasks'), winBox && t('3 wins')].filter(Boolean).join(', ')));
  if (event) rows.unshift(line(iconImage('box'), `${t('Event of the week')}: ${prizeName(eventNow().prize)}!`));
  if (top) rows.unshift(line(iconImage('medal_target'), t('{thing} for your roof is on sale now!', { thing: top })));
  const friend = caughtNow();
  if (friend) rows.unshift(line(iconImage(LOOKS[friend].icon), t('He rides with you now, and brings his sticker')));
  if (present) rows.push(line(iconImage('box'), t('A present for you')));
  if (career.races >= CURIOUS && rows.length + more < ROOM) rows.push(line(iconImage('box'), `<em>${t('Tomorrow')}</em> ${t('A present, and double stars on {track}', { track: t(trackTomorrow().name as Text) })}`));
  return rows.length ? `<ul${rows.length + more > FEW ? ' class="many"' : ''}>${rows.join('')}</ul>` : '';
}

/** Counts the race and shows what it has brought. Cups are only for a real race against the others. */
export function countGains(deeds: Deeds, medals: readonly boolean[]): void {
  const gain = deeds.mode === 'ghost' ? null : giveCups(deeds.car, deeds.place);
  const news = countRace(deeds);
  const fresh = medals.filter(Boolean).length;
  const event = countWeek(deeds, fresh);
  const present = countGift(deeds.car, deeds.map);
  const top = countHits(deeds.car, deeds.hits) ? t(topOf(deeds.car).name) : '';
  if (gain?.risen || caughtNow()) platform.celebrate();
  payCoins(news.finished.length * TASK_COINS + fresh * MEDAL_COINS);
  const world = worldOf(plan);
  const statue = world && unveilings(world).includes(deeds.car) ? `<button class="plate long" data-hall>${iconImage(`trophy_${world.id}`)}<span>${t('NEW STATUE')}</span></button>` : '';
  el('#gains').innerHTML = medalRow(deeds, medals) + (gain ? cupLine(gain) : '') + newsLines(news, gain, present, event, top, statue ? 1.5 : 0) + statue;
}

/** A statue that waits to be unveiled leads straight to the hall. */
export function bindGains(onHall: () => void): void {
  el('#gains').addEventListener('click', ({ target }) => {
    if ((target as Element).closest('[data-hall]')) onHall();
  });
}
