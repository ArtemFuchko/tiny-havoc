import { Tooltip } from 'antd';
import { percent, whole } from '../format';

export interface Bar { name: string; count: number; note?: string }
/** A funnel: every step is a part of the first one, and says how many were lost on the way to it. */
export function Funnel({ steps, unit }: { steps: Bar[]; unit: string }): React.JSX.Element {
  const first = steps[0]?.count || 1;
  return (
    <ol className="funnel">
      {steps.map(({ name, count, note }, i) => {
        const before = steps[i - 1]?.count ?? 0;
        const lost = before ? 1 - count / before : 0;
        return (
          <Tooltip key={name} placement="top" title={`${name}: ${whole(count)} ${unit}, ${percent(count / first)} від початку${i && lost > 0 ? `. На цьому кроці пішло ${whole(before - count)}` : ''}${note ? `. ${note}` : ''}`}>
            <li>
              <span className="name">{name}</span>
              <span className="track"><i style={{ width: `${(count / first) * 100}%` }} /></span>
              <b>{percent(count / first)}</b>
              <span className="count">{whole(count)}</span>
              <span className="lost">{i && lost > 0 ? `-${percent(lost)}` : ''}</span>
            </li>
          </Tooltip>
        );
      })}
    </ol>
  );
}

/** Ten columns: at which part of the race players have left it. */
export function WhereLeft({ ways }: { ways: number[] }): React.JSX.Element {
  const all = ways.reduce((sum, n) => sum + n, 0);
  if (!all) return <p>З цієї гонки ще ніхто не виходив.</p>;
  const most = Math.max(...ways);
  return (
    <div>
      <p>Де саме виходили, від старту до фінішу:</p>
      <div className="ways">
        {ways.map((n, i) => (
          <Tooltip key={i} title={`${i * 10}-${i * 10 + 10} % траси: ${whole(n)} (${percent(n / all)} тих, хто вийшов)`}>
            <div><b>{n === most ? whole(n) : ''}</b><i style={{ height: `${(n / most) * 64}px` }} /><span>{i * 10}%</span></div>
          </Tooltip>
        ))}
      </div>
    </div>
  );
}

export interface Part { name: string; count: number }
/** One bar cut into parts, always in the same order and colours. */
export function Cut({ parts, whole: all, label }: { parts: Part[]; whole: number; label: string }): React.JSX.Element {
  return (
    <Tooltip title={<>{label}{parts.map(({ name, count }) => <div key={name}>{name}: {whole(count)}</div>)}</>}>
      <span className="cut">{parts.map(({ name, count }, i) => count > 0 && <i key={name} className={`part${i + 1}`} style={{ width: `${(count / all) * 100}%` }} />)}</span>
    </Tooltip>
  );
}
