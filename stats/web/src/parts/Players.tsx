import { Card } from 'antd';
import { percent, whole } from '../format';
import { say, sayLang } from '../texts';
import type { Fluent, Sums, Thing } from '../types';
import { DataTable, MainTable, numbers, words } from './tables';
import { Hint } from './Tiles';

export function Players({ sums }: { sums: Sums }): React.JSX.Element {
  return (
    <>
      <Card title="Пристрої"><MainTable rows={sums.devices} title="Пристрій" say={say} /></Card>
      <Card title={<>Чи плавна картинка <Hint>Кадри за секунду під час гонки. «Ривки»: частка кадрів, повільніших за 32 на секунду.</Hint></>}>
        <DataTable<Fluent> rows={sums.pictures} keyOf={(r) => r.name} columns={[
          words<Fluent>('Пристрій', (r) => r.name, say),
          numbers<Fluent>('Гонок', (r) => r.races, whole, 'descend'),
          numbers<Fluent>('Кадрів за секунду', (r) => r.fps, whole),
          numbers<Fluent>('Ривки', (r) => (r.slow === null ? null : r.slow / 100), percent),
          numbers<Fluent>('Гонок нижче 30 кадрів', (r) => r.bad, percent),
          numbers<Fluent>('Якість АВТО', (r) => r.auto, percent),
        ]} />
      </Card>
      <Card title={<>Друзі <Hint>Виклики з привидом і фото машинок. «Прийшли за посиланням» поділити на «Кинули виклик»: скільки гравців приводить один виклик.</Hint></>}>
        <DataTable<Thing> rows={sums.friends} keyOf={(r) => r.name} columns={[words<Thing>('Що', (r) => r.name, say), numbers<Thing>('Разів', (r) => r.count, whole, 'descend'), numbers<Thing>('Ігор', (r) => r.plays, whole)]} />
      </Card>
      <Card title="Мови"><MainTable rows={sums.langs} title="Мова" say={sayLang} /></Card>
      <Card title={<>Де грали <Hint>Проби на localhost сюди не потрапляють, їх можна вибрати вгорі окремо.</Hint></>}><MainTable rows={sums.sites} title="Сайт" say={say} /></Card>
    </>
  );
}
