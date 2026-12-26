import { boxes } from '../career/box';
import { LEAGUES, allCups, league, leagueAt } from '../career/cups';
import { TASK_COINS, WINS_FOR_BOX, hoursLeft, progress, tasksOf, type Task } from '../career/tasks';
import { career } from '../career/store';
import { daysLeft, eventNow, eventProgress } from '../career/week';
import { thingOf } from '../town/things';
import { el } from '../ui/dom';
import { iconImage, type IconId } from '../ui/skins/icons';
import { townThumb } from '../ui/thumbs';

// The card behind the cup in the menu: the league, today's tasks and the boxes that wait.
export const cupImage = (at: number): string => iconImage(`cup${at}` as IconId);

/** How far the way to the next league is done, 0 to 1. */
export function wayUp(cups: number): number {
  const at = leagueAt(cups);
  const [now, next] = [LEAGUES[at], LEAGUES[at + 1]];
  return now && next ? (cups - now.from) / (next.from - now.from) : 1;
}

export function taskRow(task: Task): string {
  const done = progress(task);
  const full = done >= task.goal;
  return `<li class="${full ? 'done' : ''}"><i></i><span>${task.text}</span><b>${full ? `+${TASK_COINS}<i class="coin"></i>` : `${done}/${task.goal}`}</b><u style="--way:${done / task.goal}"></u></li>`;
}

function draw(): void {
  const cups = allCups();
  const at = league();
  const next = LEAGUES[at + 1];
  el('#league-name').textContent = `${LEAGUES[at]?.name} league`;
  el('#league-cup').innerHTML = cupImage(at);
  el('#league-way').style.setProperty('--way', String(wayUp(cups)));
  el('#league-way').innerHTML = `<b>${cups}${next ? ` / ${next.from}` : ''}</b>`;
  el('#league-steps').innerHTML = LEAGUES.map((l, i) => `<span class="${i > at ? 'ahead' : ''}" title="${l.name}">${cupImage(i)}</span>`).join('');
  el('#today').innerHTML = tasksOf().map(taskRow).join('');
  el('#today-left').textContent = `NEW IN ${hoursLeft()} H`;
  const { text, goal, prize } = eventNow();
  const done = eventProgress();
  el('#week').innerHTML = `<img src="${townThumb(prize)}" alt=""><div><span>${text}</span><b>${done >= goal ? 'It is yours!' : `Prize: ${thingOf(prize)?.name}`}</b><div class="way" style="--way:${done / goal}"><b>${done} / ${goal}</b></div></div>`;
  el('#week-left').textContent = daysLeft() === 1 ? 'LAST DAY' : `${daysLeft()} DAYS LEFT`;
  const waiting = boxes();
  el('#box-count').innerHTML = `${iconImage('box')}<p>${waiting ? `<b>${waiting === 1 ? 'A box is' : `${waiting} boxes are`} waiting!</b>` : `<b>Surprise box</b><span>All 3 tasks, ${WINS_FOR_BOX} wins (${career.wins}/${WINS_FOR_BOX}) or a new league</span>`}</p>`;
  el('#open-box').classList.toggle('hidden', !waiting);
}

/** The cup in the header of the menu, with a dot when something waits to be opened. */
export function drawLeagueButton(): void {
  const button = el('#league-button');
  button.innerHTML = `${cupImage(league())}<b>${allCups()}</b>`;
  button.classList.toggle('waiting', boxes() > 0);
}

export function bindLeague(openGifts: () => void): void {
  el('#league-button').onclick = () => {
    draw();
    el('#league').classList.remove('hidden');
  };
  el('#league-done').onclick = () => el('#league').classList.add('hidden');
  el('#open-box').onclick = () => {
    el('#league').classList.add('hidden');
    openGifts();
  };
}
