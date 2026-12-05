import { describe, expect, it } from 'vitest';
import { getData, getPage, isApiError, send, setCsrfToken } from '@/shared/api';
import { resetMockDb } from './handlers';

async function login(email: string) {
  const { data } = await send<{ csrfToken: string; user: { roles: string[] } }>(
    'post',
    '/auth/login',
    { email, password: 'Demo@2026' },
  );
  setCsrfToken(data.csrfToken);
  return data;
}

async function errorCode(promise: Promise<unknown>) {
  try {
    await promise;
  } catch (error) {
    return isApiError(error) ? error.code : 'unknown';
  }
  return 'no error';
}

describe('mock api', () => {
  it('rejects requests without a session', async () => {
    expect(await errorCode(getData('/users/stats'))).toBe('UNAUTHORIZED');
  });

  it('refuses blocked accounts', async () => {
    expect(await errorCode(login('jasur.m@bank.uz'))).toBe('USER_BLOCKED');
  });

  it('checks roles on the server side', async () => {
    await login('aziz.karimov@bank.uz');
    expect(await errorCode(getData('/users/stats'))).toBe('FORBIDDEN');
    const page = await getPage('/payments', { page: 1, limit: 5 });
    expect(page.items).toHaveLength(5);
  });

  it('requires a csrf token on writes', async () => {
    await login('admin@bank.uz');
    setCsrfToken(null);
    expect(await errorCode(send('post', '/users', {}))).toBe('CSRF_INVALID');
  });

  it('validates new users and returns field errors', async () => {
    await login('admin@bank.uz');
    try {
      await send('post', '/users', {
        firstName: 'A',
        lastName: 'Valiyev',
        email: 'bad',
        password: 'weak',
        roleIds: [],
      });
      expect.unreachable();
    } catch (error) {
      if (!isApiError(error)) throw error;
      expect(error.code).toBe('VALIDATION_ERROR');
      expect(error.details?.map((d) => d.field).sort()).toEqual([
        'email',
        'firstName',
        'password',
        'roleIds',
      ]);
    }
  });

  it('never lets anyone assign ADMIN', async () => {
    await login('admin@bank.uz');
    const code = await errorCode(
      send('post', '/users', {
        firstName: 'Ali',
        lastName: 'Valiyev',
        email: 'ali.v@bank.uz',
        password: 'Strong!Pass1',
        roleIds: [1],
      }),
    );
    expect(code).toBe('ADMIN_ROLE_NOT_ASSIGNABLE');
  });

  it('does not let admins delete themselves', async () => {
    resetMockDb();
    const session = await login('admin@bank.uz');
    const me = (session.user as unknown as { id: string }).id;
    expect(await errorCode(send('delete', `/users/${me}`))).toBe('CANNOT_MODIFY_SELF');
  });

  it('creates a user and rejects a duplicate email', async () => {
    await login('admin@bank.uz');
    const body = {
      firstName: "O'tkir",
      lastName: 'Abdullayev',
      email: 'otkir.a@bank.uz',
      password: 'Kz7!mPq2xR4t',
      roleIds: [2],
    };
    const { data } = await send<{ email: string }>('post', '/users', body);
    expect(data.email).toBe('otkir.a@bank.uz');
    expect(await errorCode(send('post', '/users', body))).toBe('EMAIL_TAKEN');
  });
});

describe('mock api request log', () => {
  it('logs writes with the password hidden and skips reading the log itself', async () => {
    resetMockDb();
    await login('admin@bank.uz');
    const users = await getPage<{ id: string }>('/users', { page: 1, limit: 1 });
    await send('patch', `/users/${users.items[0]!.id}`, {
      lastName: 'Test',
      password: 'Secret#2026x',
    });
    const logs = await getPage<{
      method: string;
      body: Record<string, unknown> | null;
      user: { email: string } | null;
    }>('/api-logs', {
      page: 1,
      limit: 100,
      writesOnly: 'true',
    });
    expect(logs.items[0]).toMatchObject({
      method: 'PATCH',
      user: { email: 'admin@bank.uz' },
      body: { lastName: 'Test', password: '[hidden]' },
    });
    expect(logs.items.every((l) => l.method !== 'GET')).toBe(true);
  });

  it('serves the dashboard series with one point per day and per hour', async () => {
    await login('admin@bank.uz');
    const days = await getData<{ date: string; count: number; success: number }[]>(
      '/payments/daily',
      { days: 14 },
    );
    expect(days).toHaveLength(14);
    expect(days.every((d) => d.success <= d.count)).toBe(true);
    expect(await errorCode(getData('/payments/daily', { days: 500 }))).toBe('VALIDATION_ERROR');

    const stats = await getData<{ hourly: unknown[]; topPaths: { path: string }[] }>(
      '/api-logs/stats',
    );
    expect(stats.hourly).toHaveLength(24);
    expect(stats.topPaths.every((p) => !p.path.includes('00000000-'))).toBe(true);
  });
});
