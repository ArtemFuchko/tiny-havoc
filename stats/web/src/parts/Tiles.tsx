import { CheckCircleFilled, ExclamationCircleFilled, InfoCircleOutlined, MinusCircleFilled, WarningFilled } from '@ant-design/icons';
import { Card, Tooltip } from 'antd';
import type { ReactNode } from 'react';
import { GOALS, stateOf, type State } from '../goals';
import type { Main, Num } from '../types';

export function Hint({ children }: { children: ReactNode }): React.JSX.Element {
  return <Tooltip title={children} trigger={['hover', 'click', 'focus']}><InfoCircleOutlined className="hint" tabIndex={0} aria-label="Як це рахується" /></Tooltip>;
}

const STATES: Record<State, { word: string; icon: ReactNode }> = {
  good: { word: 'Добре', icon: <CheckCircleFilled /> },
  close: { word: 'Близько', icon: <ExclamationCircleFilled /> },
  far: { word: 'Ще далеко', icon: <WarningFilled /> },
  none: { word: 'Ще невідомо', icon: <MinusCircleFilled /> },
};

/** Against as many days before. Only when there was something to compare with. */
function Change({ have, before, less, show }: { have: Num; before: Num; less?: boolean; show: (n: Num) => string }): React.JSX.Element | null {
  if (have === null || !before) return null;
  const part = have / before - 1;
  if (Math.abs(part) < 0.01) return <span className="change">як і раніше</span>;
  const better = less ? part < 0 : part > 0;
  return <span className="change">{part > 0 ? '▲' : '▼'} {better ? 'краще' : 'гірше'}, було {show(before)}</span>;
}

/** The numbers CrazyGames decides by, each with its goal. */
export function Goals({ main, before }: { main: Main; before: Main | null }): React.JSX.Element {
  return (
    <section className="tiles goals">
      {GOALS.map((goal) => {
        const state = stateOf(goal, main[goal.id]);
        return (
          <Card key={goal.id} size="small">
            <h3>{goal.name} <Hint><b>{goal.theirs}</b> у CrazyGames. {goal.how}</Hint></h3>
            <strong>{goal.show(main[goal.id])}</strong>
            <p className={`state ${state}`}>{STATES[state].icon} <span>{STATES[state].word}</span></p>
            <p>{goal.goal}</p>
            {before && <Change have={main[goal.id]} before={before[goal.id]} less={goal.less} show={goal.show} />}
          </Card>
        );
      })}
    </section>
  );
}

export interface Small { name: string; value: string; how?: string }
export function SmallTiles({ tiles }: { tiles: Small[] }): React.JSX.Element {
  return (
    <section className="tiles">
      {tiles.map(({ name, value, how }) => (
        <Card key={name} size="small"><h3>{name} {how && <Hint>{how}</Hint>}</h3><strong className="small">{value}</strong></Card>
      ))}
    </section>
  );
}
