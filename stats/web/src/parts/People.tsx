import { Card, Empty } from 'antd';
import { clock, minutes, seconds, whole } from '../format';
import { many, say } from '../texts';
import type { Drive, Person, Sums } from '../types';
import { DataTable, numbers, words } from './tables';
import { Hint } from './Tiles';

const time = new Intl.DateTimeFormat('uk', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const when = (at: number): string => time.format(new Date(at * 1000));
const THEN: Record<string, string> = { next: 'Далі', again: 'Реванш', menu: 'Меню' };
const endOf = ({ end, place, way }: Drive): string => (end === 'finished' ? (place ? `${place} місце` : 'Доїхав') : `${end === 'left' ? 'Вийшов' : 'Закрив гру'} на ${way} %`);

function Drives({ person }: { person: Person }): React.JSX.Element {
  const rows = person.races.map((race, i) => ({ ...race, n: person.count - person.races.length + i + 1 }));
  type Line = (typeof rows)[number];
  return (
    <>
      <p className="foot">У меню відкривав: {person.places.map(say).join(', ') || 'нічого'}</p>
      {rows.length ? <DataTable<Line> rows={rows} keyOf={(r) => String(r.n)} columns={[
        numbers<Line>('№', (r) => r.n, whole),
        words<Line>('Траса', (r) => r.track),
        { ...words<Line>('Режим', (r) => r.mode, say), fixed: undefined },
        { ...words<Line>('Машинка', (r) => r.car), fixed: undefined },
        { ...words<Line>('Чим скінчилось', endOf), fixed: undefined },
        numbers<Line>('Влучань', (r) => r.hits, whole),
        numbers<Line>('Медалей', (r) => r.medals, whole),
        numbers<Line>('Час', (r) => r.s || null, clock),
        { ...words<Line>('Потім натиснув', (r) => THEN[r.then] ?? '–'), fixed: undefined },
      ]} /> : <p>Жодної гонки ще не почав.</p>}
    </>
  );
}

/** Everybody under the funny name that the game has made for him. A tap on a line shows his races. */
export function People({ sums }: { sums: Sums }): React.JSX.Element {
  const people = sums.people ?? [];
  return (
    <Card title={<>{people.length} {many(people.length, 'гравець', 'гравці', 'гравців')} <Hint>Нік придумала гра, один на браузер. Якщо гравець вписав свій, він стоїть першим, а придуманий у дужках. Натисни на рядок, щоб побачити всі гонки. На CrazyGames ніки не надсилаються.</Hint></>}>
      {people.length ? <DataTable<Person> rows={people} keyOf={(r) => r.name} open={(person) => <Drives person={person} />} columns={[
        words<Person>('Нік', (r) => (r.own ? `${r.own} (${r.name})` : r.name)),
        { ...numbers<Person>('Грав востаннє', (r) => r.last, (n) => (n === null ? '' : when(n)), 'descend') },
        { ...words<Person>('Пристрій', (r) => r.device, say), fixed: undefined },
        numbers<Person>('Грав разом', (r) => r.seconds, minutes),
        numbers<Person>('Заходив', (r) => r.plays, whole),
        numbers<Person>('Гонок', (r) => r.count, whole),
        numbers<Person>('Чекав меню', (r) => r.loadMs, seconds),
        numbers<Person>('Кадрів', (r) => r.fps, whole),
        numbers<Person>('Покупок', (r) => r.buys, whole),
        numbers<Person>('Помилок', (r) => r.faults, whole),
      ]} /> : <Empty description="Тут будуть ніки тих, хто грав з нової версії гри" />}
    </Card>
  );
}
