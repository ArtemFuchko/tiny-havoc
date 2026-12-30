import { Table, type TableColumnType, type TableColumnsType } from 'antd';
import { clock, megabytes, metres, percent, seconds, tenth, whole } from '../format';
import type { Main, Num, RaceRow, Row } from '../types';

// What all tables share: a click on a head sorts, empty places always lie at the bottom.
export function numbers<T>(title: string, read: (row: T) => Num, show: (n: Num) => string, order?: 'descend' | 'ascend'): TableColumnType<T> {
  return {
    title, align: 'right', key: title, render: (_, row) => show(read(row)), defaultSortOrder: order, sortDirections: ['descend', 'ascend', 'descend'],
    sorter: (a, b, direction) => {
      const [x, y] = [read(a), read(b)];
      if (x === null || y === null) return x === y ? 0 : (x === null) === (direction === 'ascend') ? 1 : -1;
      return x - y;
    },
  };
}
export function words<T>(title: string, read: (row: T) => string, say: (word: string) => string = (word) => word): TableColumnType<T> {
  return { title, key: title, fixed: 'left', render: (_, row) => say(read(row)), sorter: (a, b) => say(read(a)).localeCompare(say(read(b)), 'uk') };
}

export function DataTable<T extends object>({ rows, columns, keyOf, open }: { rows: T[]; columns: TableColumnsType<T>; keyOf: (row: T) => string; open?: (row: T) => React.JSX.Element }): React.JSX.Element {
  return (
    <Table<T> size="small" dataSource={rows} columns={columns} rowKey={keyOf} scroll={{ x: 'max-content' }} showSorterTooltip={false}
      pagination={rows.length > 31 ? { pageSize: 30, showSizeChanger: false } : false} expandable={open && { expandedRowRender: open }} />
  );
}

export const mainColumns = <T extends Main>(): TableColumnsType<T> => [
  numbers('Візити', (r) => r.visits, whole),
  numbers('Ігри', (r) => r.plays, whole),
  numbers('Гравці', (r) => r.players, whole),
  numbers('Нові', (r) => r.new, whole),
  numbers('Час гри', (r) => r.seconds, clock),
  numbers('Дограли до хв', (r) => r.conversion, percent),
  numbers('День 1', (r) => r.d1, percent),
  numbers('День 7', (r) => r.d7, percent),
  numbers('Гонок за гру', (r) => r.races, tenth),
  numbers('Завантаження', (r) => r.loadMs, seconds),
  numbers('Дочекались меню', (r) => r.loaded, percent),
  numbers('Вага', (r) => r.size, megabytes),
  numbers('Ігри з помилкою', (r) => r.broken, percent),
];

export function MainTable({ rows, title, say }: { rows: Row[]; title: string; say: (word: string) => string }): React.JSX.Element {
  return <DataTable<Row> rows={rows} keyOf={(r) => r.name} columns={[words(title, (r) => r.name, say), ...mainColumns<Row>()]} />;
}

export const raceColumns: TableColumnsType<RaceRow> = [
  numbers('Почали', (r) => r.began, whole, 'descend'),
  numbers('Доїхали', (r) => r.finished / r.began, percent),
  numbers('Вийшли', (r) => r.left / r.began, percent),
  numbers('Зникли', (r) => r.lost / r.began, percent),
  numbers('Де кинули', (r) => r.metre, metres),
  numbers('Місце', (r) => r.place, tenth),
  numbers('Влучань', (r) => r.hits, tenth),
  numbers('Час гонки', (r) => r.seconds, clock),
  numbers('Медалей', (r) => r.medals, tenth),
  numbers('Потім «Далі»', (r) => r.next, percent),
  numbers('«Реванш»', (r) => r.again, percent),
  numbers('«Меню»', (r) => r.menu, percent),
];
