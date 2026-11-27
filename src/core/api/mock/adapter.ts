import { AxiosAdapter, AxiosError, AxiosResponse } from 'axios';
import { ENDPOINTS as E } from '../endpoints';
import * as db from './db';
import { MockError, routes } from './handlers';

export const DEMO_PASSWORD = 'Demo@1234';
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const tokensFor = (userId: string) => ({ accessToken: `mock-access.${userId}`, refreshToken: `mock-refresh.${userId}` });
const userById = (id?: string) => db.users.find((u) => u.id === id && u.active);

function handle(method: string, url: string, body: any, params: any, auth: string): unknown {
  if (method === 'post' && url === E.auth.login) {
    const user = db.users.find((u) => u.email === String(body.email).trim().toLowerCase() && u.active);
    if (!user || body.password !== DEMO_PASSWORD) throw new MockError(401, 'Incorrect email or password.');
    return { ...tokensFor(user.id), user };
  }
  if (method === 'post' && url === E.auth.refresh) {
    const user = userById(String(body.refreshToken).split('.')[1]);
    if (!user) throw new MockError(401, 'Session expired.');
    return tokensFor(user.id);
  }
  if (method === 'post' && url === E.auth.forgotPassword) return { ok: true };

  const user = userById(auth.split('.')[1]);
  if (!user) throw new MockError(401, 'Please sign in again.');

  for (const [m, path, handler] of routes) {
    const match = url.match(new RegExp(`^${path.replace(':id', '([^/]+)')}$`));
    if (m === method && match) return handler({ user, body, params, id: match[1] ?? '' });
  }
  throw new MockError(404, `No mock for ${method.toUpperCase()} ${url}`);
}

export const mockAdapter: AxiosAdapter = async (config) => {
  await delay(300);
  const respond = (status: number, data: unknown): AxiosResponse => ({
    // Clone so the UI can never mutate the "server" data by reference.
    data: JSON.parse(JSON.stringify(data)), status, statusText: String(status), headers: {}, config,
  });
  try {
    const body = typeof config.data === 'string' ? JSON.parse(config.data) : (config.data ?? {});
    const auth = String(config.headers?.Authorization ?? '');
    return respond(200, handle(config.method ?? 'get', config.url ?? '', body, config.params ?? {}, auth));
  } catch (e) {
    const status = e instanceof MockError ? e.status : 500;
    const message = e instanceof Error ? e.message : 'Mock server error';
    throw new AxiosError(message, String(status), config, null, respond(status, { message }));
  }
};
