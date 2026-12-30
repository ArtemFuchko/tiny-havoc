import { useEffect, useRef, useState } from 'react';
import { NOTHING, longDay, shortDay } from '../format';
import type { Num } from '../types';

export interface Point { day: string; value: Num }
interface Props { points: Point[]; bars: boolean; show: (n: Num) => string; goal?: { need: number; text: string }; name: string; unit?: number; note?: (day: string) => string }
const [HIGH, TOP, FOOT, SIDE] = [240, 10, 26, 52];

/** A round number a little above everything, and the lines on the way there. */
function scale(most: number, unit: number): { top: number; lines: number[] } {
  const rough = (most || unit) / unit / 4;
  const ten = 10 ** Math.floor(Math.log10(rough));
  const step = ([1, 2, 2.5, 5, 10].find((n) => n * ten >= rough) ?? 10) * ten * unit;
  const count = Math.ceil((most || unit) / step - 1e-9);
  return { top: step * count, lines: Array.from({ length: count + 1 }, (_, i) => i * step) };
}

/** One number day by day: columns for what is counted, a line for averages and shares. */
export function DayChart({ points, bars, show, goal, name, unit = 1, note }: Props): React.JSX.Element {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(600);
  const [at, setAt] = useState<number | null>(null);
  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => entry && setWidth(entry.contentRect.width));
    if (box.current) watch.observe(box.current);
    return () => watch.disconnect();
  }, []);
  const { top, lines } = scale(Math.max(goal ? goal.need * 1.1 : 0, ...points.map(({ value }) => value ?? 0)), unit);
  const step = (width - SIDE) / Math.max(1, points.length);
  const x = (i: number): number => SIDE + (i + 0.5) * step;
  const y = (value: number): number => TOP + (1 - value / top) * (HIGH - TOP - FOOT);
  const every = Math.ceil(points.length / Math.max(2, Math.floor((width - SIDE) / 64)));
  let path = '';
  points.forEach(({ value }, i) => value !== null && (path += `${points[i - 1]?.value != null ? 'L' : 'M'}${x(i).toFixed(1)} ${y(value).toFixed(1)}`));
  const alone = (i: number): boolean => points[i - 1]?.value == null && points[i + 1]?.value == null;
  const wide = Math.min(24, Math.max(1, step - 2));
  const column = (i: number, value: number): string => {
    const [left, high, r] = [x(i) - wide / 2, y(0) - y(value), Math.min(4, wide / 2, y(0) - y(value))];
    return `M${left} ${y(0)}v${r - high}q0 ${-r} ${r} ${-r}h${wide - 2 * r}q${r} 0 ${r} ${r}v${high - r}z`;
  };
  const move = (event: React.PointerEvent): void => {
    const i = Math.floor((event.clientX - event.currentTarget.getBoundingClientRect().left - SIDE) / step);
    setAt(i >= 0 && i < points.length ? i : null);
  };
  const key = (event: React.KeyboardEvent): void => {
    const go = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (go) setAt((now) => Math.min(points.length - 1, Math.max(0, (now ?? points.length) + go)));
  };
  const here = at === null ? undefined : points[at];
  return (
    <>
      {goal && <p className="goalname">{goal.text}</p>}
      <div className="chart" ref={box} tabIndex={0} role="img" aria-label={`${name} по днях, ті самі числа в таблиці нижче`} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setAt(null)} onKeyDown={key} onBlur={() => setAt(null)}>
        <svg width={width} height={HIGH}>
          {lines.map((value) => <g key={value}><line className="grid" x1={SIDE} x2={width} y1={y(value)} y2={y(value)} /><text x={SIDE - 8} y={y(value) + 4} textAnchor="end">{show(value)}</text></g>)}
          {at !== null && <rect className="here" x={x(at) - step / 2} width={step} y={TOP} height={HIGH - TOP - FOOT} />}
          {bars ? points.map(({ value }, i) => value ? <path key={i} className="mark" d={column(i, value)} /> : null) : <path className="line" d={path} />}
          {!bars && points.map(({ value }, i) => value !== null && (alone(i) || i === at) ? <circle key={i} className="dot" cx={x(i)} cy={y(value)} r={4} /> : null)}
          {goal && <g className="goal"><line x1={SIDE} x2={width} y1={y(goal.need)} y2={y(goal.need)} /></g>}
          {points.map(({ day }, i) => (points.length - 1 - i) % every ? null : <text key={day} x={Math.min(x(i), width - 20)} y={HIGH - 6} textAnchor="middle">{shortDay(day)}</text>)}
        </svg>
        {here && at !== null && <div className="tip" style={{ left: Math.min(Math.max(x(at), 90), width - 90) }}><b>{show(here.value)}</b><span>{longDay(here.day)}</span>{here.value === null ? <span>{note?.(here.day) ?? NOTHING}</span> : null}</div>}
      </div>
    </>
  );
}
