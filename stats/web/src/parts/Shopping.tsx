import { Card, type TableColumnsType } from 'antd';
import { percent, whole } from '../format';
import { say } from '../texts';
import type { Sums, Thing } from '../types';
import { DataTable, numbers, words } from './tables';
import { SmallTiles } from './Tiles';

export function Shopping({ sums }: { sums: Sums }): React.JSX.Element {
  const { plays, videos } = sums.main;
  const used: TableColumnsType<Thing> = [numbers<Thing>('Разів', (r) => r.count, whole, 'descend'), numbers<Thing>('Ігор', (r) => r.plays, whole), numbers<Thing>('Частка ігор', (r) => (plays ? r.plays / plays : null), percent)];
  const key = (r: Thing): string => `${r.name} ${r.kind}`;
  const asked = sums.videos.reduce((all, one) => all + one.count, 0);
  const watched = sums.videos.reduce((all, one) => all + one.sum, 0);
  return (
    <>
      <SmallTiles tiles={[
        { name: 'Відео додивились', value: whole(watched) },
        { name: 'З тих, хто натиснув', value: percent(asked ? watched / asked : null) },
        { name: 'Відео на 100 ігор', value: whole(videos === null ? null : videos * 100), how: 'У CrazyGames схоже число зветься Ad impressions. У найкращих гонок 7 показів на одну гру, але там рахують і рекламу між гонками.' },
      ]} />
      <Card title="Куди заходять у меню"><DataTable rows={sums.places} keyOf={key} columns={[words<Thing>('Місце', (r) => r.name, say), ...used]} /></Card>
      <Card title="Покупки за зірки">
        <DataTable rows={sums.buys} keyOf={key} columns={[words<Thing>('Що', (r) => r.name), { ...words<Thing>('Вид', (r) => r.kind ?? '', say), fixed: undefined }, ...used, numbers<Thing>('Зірок', (r) => r.sum, whole)]} />
      </Card>
      <Card title="Відео за нагороду"><DataTable rows={sums.videos} keyOf={key} columns={[words<Thing>('За що', (r) => r.name, say), numbers<Thing>('Натиснули', (r) => r.count, whole, 'descend'), numbers<Thing>('Додивились', (r) => r.sum, whole), numbers<Thing>('Частка', (r) => r.sum / r.count, percent)]} /></Card>
      <Card title="Відкриті світи й подарунки"><DataTable rows={sums.worlds} keyOf={key} columns={[words<Thing>('Що', (r) => r.name, say), ...used]} /></Card>
    </>
  );
}
