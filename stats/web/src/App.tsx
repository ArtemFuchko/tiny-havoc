import { Alert, Empty, Spin, Tabs } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { LoggedOut, fetchSums, logOut } from './api';
import { shortDay, whole } from './format';
import { Filters, lastDays } from './parts/Filters';
import { Home } from './parts/Home';
import { Login } from './parts/Login';
import { Mistakes } from './parts/Mistakes';
import { People } from './parts/People';
import { Players } from './parts/Players';
import { Races } from './parts/Races';
import { Shopping } from './parts/Shopping';
import { many } from './texts';
import type { Ask, Sums } from './types';

export function App(): React.JSX.Element {
  const [ask, setAsk] = useState<Ask>({ ...lastDays(28), device: '', site: '', lang: '', who: '' });
  const [sums, setSums] = useState<Sums | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'outside'>('loading');
  const [trouble, setTrouble] = useState('');

  const load = useCallback(async () => {
    setState('loading');
    try {
      setSums(await fetchSums(ask));
      setTrouble('');
      setState('ready');
    } catch (error) {
      if (error instanceof LoggedOut) return setState('outside');
      setTrouble(error instanceof Error ? error.message : String(error));
      setState('ready');
    }
  }, [ask]);
  useEffect(() => void load(), [load]);

  if (state === 'outside') return <Login onInside={() => void load()} />;
  const leave = (): void => void logOut().finally(() => setState('outside'));
  return (
    <main>
      <Filters ask={ask} sums={sums} onAsk={setAsk} onAgain={() => void load()} onLeave={leave} />
      {trouble && <Alert type="error" showIcon title={`Не вдалося взяти числа: ${trouble}`} />}
      {!!sums?.test && <Alert type="warning" showIcon title="ТЕСТОВІ ДАНІ" description={`Ці числа вигадала команда fake, щоб подивитись на панель. Справжніх гравців тут немає: ${whole(sums.test)} ${many(sums.test, 'вигаданий візит', 'вигадані візити', 'вигаданих візитів')}.`} />}
      <Spin spinning={state === 'loading'}>
        {!sums ? <div className="blank" /> : !sums.main.visits && !sums.main.plays
          ? <Empty className="blank" description={`Від ${shortDay(sums.from)} до ${shortDay(sums.to)} ніхто не грав, або жодна гра не підходить під вибір угорі.`} />
          : <Tabs items={[
            { key: 'home', label: 'Головна', children: <div className="page"><Home sums={sums} /></div> },
            { key: 'people', label: 'Хто грав', children: <div className="page"><People sums={sums} /></div> },
            { key: 'races', label: 'Гонки', children: <div className="page"><Races sums={sums} /></div> },
            { key: 'players', label: 'Гравці', children: <div className="page"><Players sums={sums} /></div> },
            { key: 'shopping', label: 'Місто й покупки', children: <div className="page"><Shopping sums={sums} /></div> },
            { key: 'mistakes', label: 'Помилки', children: <div className="page"><Mistakes sums={sums} /></div> },
          ]} />}
      </Spin>
    </main>
  );
}
