import { Button, Card, Form, Input } from 'antd';
import { useState } from 'react';
import { LoggedOut, logIn } from '../api';

export function Login({ onInside }: { onInside: () => void }): React.JSX.Element {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const enter = async ({ password }: { password: string }): Promise<void> => {
    setBusy(true);
    try {
      await logIn(password);
      onInside();
    } catch (problem) {
      setError(problem instanceof LoggedOut ? 'Пароль не підходить' : problem instanceof Error ? problem.message : String(problem));
    }
    setBusy(false);
  };
  return (
    <div className="login">
      <Card title="TINY HAVOC: статистика">
        <Form layout="vertical" onFinish={(values: { password: string }) => void enter(values)}>
          <Form.Item name="password" label="Пароль" validateStatus={error ? 'error' : ''} help={error || undefined} rules={[{ required: true, message: 'Впиши пароль' }]}>
            <Input.Password autoFocus autoComplete="current-password" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={busy}>Увійти</Button>
        </Form>
      </Card>
    </div>
  );
}
