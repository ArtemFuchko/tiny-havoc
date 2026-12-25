import { LEAGUES, giveCups, leagueAt, type Gain } from '../career/cups';
import { TASK_COINS, countRace, type Deeds, type News } from '../career/tasks';
import { coins, payCoins } from '../garage/profile';
import { openRepairs } from '../home/repairs';
import { el } from '../ui/dom';
import { iconImage } from '../ui/skins/icons';
import { homeThumb } from '../ui/thumbs';
import { cupImage, wayUp } from './league';

// What a finished race has brought besides coins: cups, finished tasks, boxes. Stands on the right side of the results.
const line = (picture: string, text: string, value = ''): string => `<li>${picture}<span>${text}</span><b>${value}</b></li>`;

function cupLine({ change, after }: Gain): string {
  const sign = change > 0 ? `+${change}` : String(change);
  return `<div class="cups ${change < 0 ? 'down' : ''}">${cupImage(leagueAt(after))}<b>${change ? sign : '0'}</b><div class="way" style="--way:${wayUp(after)}"><b>${after}${LEAGUES[leagueAt(after) + 1] ? ` / ${LEAGUES[leagueAt(after) + 1]?.from}` : ''}</b></div></div>`;
}

/** What the stars are enough for in the garage at home. */
function repairLine(): string {
  const next = openRepairs().filter(({ price }) => price <= coins()).pop();
  return next ? line(`<img src="${homeThumb(next.id)}" alt="">`, `At home: ${next.name.toLowerCase()}`, `${next.price}<i class="coin"></i>`) : '';
}

function newsLines({ finished, allDone, winBox }: News, gain: Gain | null): string {
  const rows = finished.map((t) => line(iconImage('tasks'), t.text, `+${TASK_COINS}<i class="coin"></i>`));
  if (gain?.risen) rows.unshift(line(cupImage(leagueAt(gain.after)), `${LEAGUES[leagueAt(gain.after)]?.name} league!`));
  if (gain?.risen || allDone || winBox) rows.push(line(iconImage('box'), [gain?.risen && 'New league', allDone && 'All tasks', winBox && '3 wins'].filter(Boolean).join(', ')));
  rows.push(repairLine());
  return rows.join('') ? `<ul>${rows.join('')}</ul>` : '';
}

/** Counts the race and shows what it has brought. Own tracks give no cups, everybody could build an easy one. */
export function countGains(deeds: Deeds): void {
  const gain = deeds.own ? null : giveCups(deeds.car, deeds.place);
  const news = countRace(deeds);
  payCoins(news.finished.length * TASK_COINS);
  el('#gains').innerHTML = (gain ? cupLine(gain) : '<p>No cups on your own track</p>') + newsLines(news, gain);
}
