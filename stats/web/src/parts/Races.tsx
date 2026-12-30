import { Card } from 'antd';
import { percent, whole } from '../format';
import { say } from '../texts';
import type { RaceRow, Sums } from '../types';
import { Cut, WhereLeft } from './Bars';
import { DataTable, raceColumns, words } from './tables';
import { Hint } from './Tiles';

const PARTS = ['Доїхали', 'Вийшли самі', 'Зникли'] as const;

/** The first races of a player one by one: how many still begin the second, the third, and how each of them ends. */
function Numbers({ rows }: { rows: RaceRow[] }): React.JSX.Element {
  const first = rows[0]?.began || 1;
  return (
    <>
      <p className="legend">{PARTS.map((name, i) => <span key={name}><i className={`part${i + 1}`} />{name}</span>)}</p>
      <ol className="numbers">
        {rows.map((row) => (
          <li key={row.name}>
            <span className="name">{Number(row.name)}-а гонка</span>
            <span className="track"><span style={{ width: `${Math.min(100, (row.began / first) * 100)}%` }}>
              <Cut whole={row.began} label={`${Number(row.name)}-а гонка, почали ${whole(row.began)}`} parts={[row.finished, row.left, row.lost].map((count, i) => ({ name: PARTS[i] ?? '', count }))} />
            </span></span>
            <b>{whole(row.began)}</b><span className="count">доїхали {percent(row.finished / row.began)}</span>
          </li>
        ))}
      </ol>
    </>
  );
}

export function Races({ sums }: { sums: Sums }): React.JSX.Element {
  const where = (row: RaceRow): React.JSX.Element => <WhereLeft ways={row.ways} />;
  return (
    <>
      <Card title={<>Перші гонки гравця <Hint>Перша гонка в житті гравця, друга і так далі. Хто починав ту саму гонку кілька разів за одну гру, рахується раз. «Зникли»: телефон закрив сторінку посеред гонки й нічого не сказав.</Hint></>}>
        <Numbers rows={sums.numbers} />
      </Card>
      <Card title={<>Траси <Hint>Натисни плюс, і побачиш, у якому місці траси виходять. «Де кинули»: половина тих, хто не доїхав, була ближче до старту, половина далі.</Hint></>}>
        <DataTable rows={sums.tracks} keyOf={(r) => r.name} open={where} columns={[words<RaceRow>('Траса', (r) => r.name), ...raceColumns]} />
      </Card>
      <Card title="Режими"><DataTable rows={sums.modes} keyOf={(r) => r.name} open={where} columns={[words<RaceRow>('Режим', (r) => r.name, say), ...raceColumns]} /></Card>
      <Card title="Машинки"><DataTable rows={sums.cars} keyOf={(r) => r.name} columns={[words<RaceRow>('Машинка', (r) => r.name), ...raceColumns]} /></Card>
      <Card title="Траса разом із режимом">
        <DataTable rows={sums.pairs} keyOf={(r) => `${r.name} ${r.mode}`} open={where} columns={[words<RaceRow>('Траса', (r) => r.name), { ...words<RaceRow>('Режим', (r) => r.mode ?? '', say), fixed: undefined }, ...raceColumns]} />
      </Card>
    </>
  );
}
