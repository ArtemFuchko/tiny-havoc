import { LogoutOutlined, ReloadOutlined } from '@ant-design/icons';
import { Button, DatePicker, Segmented, Select, Tooltip } from 'antd';
import dayjs from 'dayjs';
import { useRef } from 'react';
import { say, sayLang } from '../texts';
import type { Ask, Sums } from '../types';

const DAY = 86_400_000;
const nameOf = (time: number): string => new Date(time).toISOString().slice(0, 10); // days are counted by UTC, as CrazyGames and the server do
export const lastDays = (n: number): Pick<Ask, 'from' | 'to'> => ({ from: nameOf(Date.now() - (n - 1) * DAY), to: nameOf(Date.now()) });
const PERIODS = [7, 28, 90];

interface Props { ask: Ask; sums: Sums | null; onAsk: (ask: Ask) => void; onAgain: () => void; onLeave: () => void }

export function Filters({ ask, sums, onAsk, onAgain, onLeave }: Props): React.JSX.Element {
  const langs = useRef(new Set<string>()); // a chosen language must not empty its own list
  sums?.langs.forEach(({ name }) => langs.current.add(name));
  const period = PERIODS.find((n) => lastDays(n).from === ask.from && lastDays(n).to === ask.to);
  const choice = (key: 'device' | 'site' | 'lang' | 'who', label: string, options: { value: string; label: string }[]): React.JSX.Element => (
    <Select value={ask[key]} aria-label={label} popupMatchSelectWidth={false} options={options} onChange={(value: string) => onAsk({ ...ask, [key]: value })} />
  );
  const named = (all: string, words: string[]): { value: string; label: string }[] => [{ value: '', label: all }, ...words.map((value) => ({ value, label: say(value) }))];
  return (
    <header>
      <h1>TINY HAVOC <small>статистика</small></h1>
      <div className="tools">
        <Tooltip title="Взяти свіжі числа"><Button icon={<ReloadOutlined />} aria-label="Взяти свіжі числа" onClick={onAgain} /></Tooltip>
        <Tooltip title="Вийти"><Button icon={<LogoutOutlined />} aria-label="Вийти" onClick={onLeave} /></Tooltip>
      </div>
      <div className="filters">
        <Segmented value={period ?? 0} options={PERIODS.map((n) => ({ value: n, label: `${n} днів` }))} onChange={(n) => onAsk({ ...ask, ...lastDays(Number(n)) })} />
        <DatePicker.RangePicker value={[dayjs(ask.from), dayjs(ask.to)]} format="D MMM YYYY" allowClear={false} inputReadOnly
          minDate={sums ? dayjs(sums.oldest) : undefined} maxDate={dayjs(lastDays(1).to)}
          onChange={(days) => days?.[0] && days[1] && onAsk({ ...ask, from: days[0].format('YYYY-MM-DD'), to: days[1].format('YYYY-MM-DD') })} />
        {choice('who', 'Які гравці', [{ value: '', label: 'Усі гравці' }, { value: 'new', label: 'Перший день' }, { value: 'back', label: 'Повернулись' }])}
        {choice('device', 'Пристрій', named('Усі пристрої', ['phone', 'tablet', 'computer']))}
        {choice('site', 'Де грали', named('Усі сайти', ['crazygames', 'github', 'telegram', 'local']))}
        {choice('lang', 'Мова', [{ value: '', label: 'Усі мови' }, ...[...langs.current].sort().map((value) => ({ value, label: sayLang(value) }))])}
      </div>
    </header>
  );
}
