import { Card, Segmented } from 'antd';
import { useState } from 'react';
import { clock, longDay, minutes, percent, tenth, whole } from '../format';
import { goalOf } from '../goals';
import type { Main, Num, Row, Sums } from '../types';
import { Funnel } from './Bars';
import { DayChart } from './DayChart';
import { DataTable, mainColumns, words } from './tables';
import { Goals, Hint, SmallTiles } from './Tiles';

const CHARTS: { id: keyof Main; name: string; bars: boolean; show: (n: Num) => string }[] = [
  { id: 'seconds', name: 'Час гри', bars: false, show: minutes },
  { id: 'd1', name: 'День 1', bars: false, show: percent },
  { id: 'conversion', name: 'До хвилини', bars: false, show: percent },
  { id: 'players', name: 'Гравці', bars: true, show: whole },
  { id: 'new', name: 'Нові', bars: true, show: whole },
  { id: 'plays', name: 'Ігри', bars: true, show: whole },
];
const STEPS: Record<string, string> = { load: 'Завантаження почалось', ready: 'Побачили меню', 1: 'Грали 1 хв', 3: '3 хв', 5: '5 хв', 10: '10 хв', 20: '20 хв' };

export function Home({ sums }: { sums: Sums }): React.JSX.Element {
  const [chart, setChart] = useState<keyof Main>('seconds');
  const { main, days } = sums;
  const known = Date.parse(sums.from) - (Date.parse(sums.to) - Date.parse(sums.from)) - 86_400_000 >= Date.parse(sums.oldest); // all days before are there to compare with
  const open = days.length - Math.max(0, days.findIndex(({ visits }) => visits > 0)); // days since somebody has played at all
  const shown = CHARTS.find(({ id }) => id === chart) ?? CHARTS[0];
  const goal = goalOf(chart);
  return (
    <>
      <Goals main={main} before={known ? sums.before : null} />
      <SmallTiles tiles={[
        { name: 'Гравців на день', value: whole(main.players / open), how: 'Players і DAU у CrazyGames. Скільки різних людей за весь час, ми не знаємо: для цього треба було б упізнавати гравця.' },
        { name: 'Нових гравців', value: whole(main.new) },
        { name: 'Ігор', value: whole(main.plays), how: 'Plays у CrazyGames: гра почалась, коли зʼявилось меню. Хто повернувся на відкриту сторінку пізніше ніж за пів години, почав нову гру.' },
        { name: 'Половина грала довше ніж', value: minutes(main.median), how: 'Середній час псують кілька дуже довгих ігор, а це число ні.' },
        { name: 'Гонок за гру', value: tenth(main.races) },
        { name: 'До першої гонки', value: minutes(main.firstRace), how: 'Скільки часу минає від меню до старту в новачків.' },
        { name: 'Повернулись через тиждень', value: percent(main.d7), how: 'D7 retention у CrazyGames.' },
        { name: 'Перезавантажили сторінку', value: percent(main.reloads), how: 'CrazyGames вважає це ознакою, що гра зависла (crash rate).' },
      ]} />
      <Card title="По днях" extra={<Segmented size="small" value={chart} options={CHARTS.map(({ id, name }) => ({ value: id, label: name }))} onChange={(id) => setChart(id as keyof Main)} />} className="wrapped">
        {shown && <DayChart name={shown.name} bars={shown.bars} show={chart === 'seconds' ? clock : shown.show} unit={chart === 'seconds' ? 60 : shown.bars ? 1 : 0.01} points={days.map((day) => ({ day: day.name, value: day[shown.id] as Num }))}
          goal={goal && { need: goal.need, text: goal.goal }} note={() => (chart === 'd1' ? 'наступний день ще не скінчився' : 'ніхто не грав')} />}
      </Card>
      <div className="two">
        <Card title={<>Від завантаження до двадцятої хвилини <Hint>Funnel у CrazyGames. У них перший крок раніше: гравець відкрив сторінку гри. Його бачать лише вони.</Hint></>}>
          <Funnel unit="візитів" steps={sums.minutes.map(({ name, count }) => ({ name: STEPS[name] ?? name, count }))} />
        </Card>
        <Card title={<>Хто повернувся <Hint>Retention: частка нових гравців, які грали рівно на цей день після першого.</Hint></>}>
          <ol className="returns">
            {sums.returns.map(({ day, known: count, share }) => (
              <li key={day}><span className="name">День {day}</span><span className="track">{share !== null && <i style={{ width: `${Math.min(100, share * 400)}%` }} />}</span><b>{percent(share)}</b><span className="count">{count ? `з ${whole(count)}` : 'ще рано'}</span></li>
            ))}
          </ol>
          <p className="foot">Уся смужка: 25 %. У середньої гонки на CrazyGames день 1 має 5,7 %.</p>
        </Card>
      </div>
      <Card title="Таблиця по днях">
        <DataTable rows={[...days].reverse()} keyOf={(r) => r.name} columns={[{ ...words<Row>('День', (r) => r.name, longDay), sorter: (a, b) => a.name.localeCompare(b.name) }, ...mainColumns<Row>()]} />
      </Card>
    </>
  );
}
