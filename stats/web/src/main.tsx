import { App as Messages, ConfigProvider, theme } from 'antd';
import ukUA from 'antd/locale/uk_UA';
import dayjs from 'dayjs';
import 'dayjs/locale/uk';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { Games } from './parts/Games';
import './style.css';

dayjs.locale('uk');
const night = matchMedia('(prefers-color-scheme: dark)');

function Root(): React.JSX.Element {
  const [dark, setDark] = useState(night.matches);
  useEffect(() => {
    const change = (): void => setDark(night.matches);
    night.addEventListener('change', change);
    return () => night.removeEventListener('change', change);
  }, []);
  return (
    <ConfigProvider locale={ukUA} theme={{
      algorithm: dark ? theme.darkAlgorithm : theme.defaultAlgorithm,
      token: { colorPrimary: dark ? '#338ced' : '#257de0', colorBgContainer: dark ? '#191919' : '#ffffff', colorBgLayout: dark ? '#0f0f0f' : '#f4f5f7', borderRadius: 8, fontFamily: 'system-ui, sans-serif' },
    }}>
      <Messages><Games /><App /></Messages>
    </ConfigProvider>
  );
}

createRoot(document.getElementById('root') as HTMLElement).render(<StrictMode><Root /></StrictMode>);
