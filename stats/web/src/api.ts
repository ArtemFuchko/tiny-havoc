import type { Ask, Sums } from './types';

export class LoggedOut extends Error {}

async function call(path: string, options?: RequestInit): Promise<Response> {
  const answer = await fetch(path, options);
  if (answer.status === 401) throw new LoggedOut();
  if (answer.status === 429) throw new Error('Забагато спроб. Зачекай пів хвилини.');
  if (!answer.ok) throw new Error(`Сервер відповів ${answer.status}`);
  return answer;
}

export const fetchSums = async (ask: Ask): Promise<Sums> => (await call(`/api/sums?${new URLSearchParams({ ...ask })}`)).json() as Promise<Sums>;
export const logIn = (password: string): Promise<Response> => call('/api/login', { method: 'POST', body: JSON.stringify({ password }) });
export const logOut = (): Promise<Response> => call('/api/logout', { method: 'POST' });
