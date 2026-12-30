import { Card, Empty } from 'antd';
import { percent, whole } from '../format';
import type { Sums, Thing } from '../types';
import { DataTable, numbers, words } from './tables';

export function Mistakes({ sums }: { sums: Sums }): React.JSX.Element {
  const { plays, broken } = sums.main;
  return (
    <Card title={`Помилки: ${percent(broken)} ігор`}>
      {sums.mistakes.length ? <DataTable<Thing> rows={sums.mistakes} keyOf={(r) => `${r.name} ${r.kind}`} columns={[
        { ...words<Thing>('Помилка', (r) => r.name), fixed: undefined, className: 'long' },
        { ...words<Thing>('Де в коді', (r) => r.kind ?? ''), fixed: undefined },
        numbers<Thing>('Разів', (r) => r.count, whole, 'descend'),
        numbers<Thing>('Частка ігор', (r) => (plays ? r.plays / plays : null), percent),
      ]} /> : <Empty description="Жодної помилки" />}
    </Card>
  );
}
