import dayjs from 'dayjs';
import { delay, http, HttpResponse, type JsonBodyType } from 'msw';
import {
  CSRF_HEADER,
  EMAIL_REGEX,
  ErrorCode,
  checkPassword,
  hasAnyRole,
  isValidName,
  type ApiFieldError,
  type RoleCode,
  type SessionInfo,
} from '@/shared/contracts';
import { i18n } from '@/shared/i18n';
import {
  defaultRange,
  MAX_POINTS,
  pointCount,
  TREND_PERIODS,
  type TrendPeriod,
} from '@/shared/lib/period';
import { ROLES, createDb, monthlyRevenue, nextId, type MockDb, type MockUser } from './db';

const API = '/api/v1';
const DB_KEY = 'urm-demo-db';
const SID_KEY = 'urm-demo-sid';
const CSRF_TOKEN = 'demo-csrf-token';
const DEMO_PASSWORD = 'Demo@2026';
const SESSION_TTL = 8 * 3_600_000;

const STATUS: Record<ErrorCode, number> = {
  VALIDATION_ERROR: 400,
  UNAUTHORIZED: 401,
  INVALID_CREDENTIALS: 401,
  SESSION_EXPIRED: 401,
  CSRF_INVALID: 403,
  FORBIDDEN: 403,
  USER_BLOCKED: 403,
  ADMIN_ROLE_NOT_ASSIGNABLE: 403,
  CANNOT_MODIFY_SELF: 403,
  USER_NOT_FOUND: 404,
  ROLE_NOT_FOUND: 404,
  NOT_FOUND: 404,
  EMAIL_TAKEN: 409,
  CONFLICT: 409,
  TOO_MANY_REQUESTS: 429,
  IDENTITY_PROVIDER_ERROR: 502,
  INTERNAL_ERROR: 500,
};

let db: MockDb = load();
let latency = 250;

function storage(): Storage | null {
  try {
    return typeof sessionStorage === 'undefined' ? null : sessionStorage;
  } catch {
    return null;
  }
}

function load(): MockDb {
  const raw = storage()?.getItem(DB_KEY);
  if (raw) {
    try {
      return JSON.parse(raw) as MockDb;
    } catch {
      return createDb();
    }
  }
  return createDb();
}

function persist() {
  storage()?.setItem(DB_KEY, JSON.stringify(db));
}

export function resetMockDb(options: { latency?: number; signedInAs?: string } = {}) {
  storage()?.removeItem(DB_KEY);
  storage()?.removeItem(SID_KEY);
  db = createDb();
  latency = options.latency ?? 0;
  if (options.signedInAs) {
    const user = db.users.find((u) => u.email === options.signedInAs);
    if (user) openSession(user);
  }
}

function t(key: string): string {
  return (i18n.t as (key: string) => string)(key);
}

function fail(code: ErrorCode, path: string, details?: ApiFieldError[]) {
  return HttpResponse.json(
    {
      success: false,
      statusCode: STATUS[code],
      code,
      message: t(`errors.codes.${code}`),
      ...(details ? { details } : {}),
      path,
      timestamp: new Date().toISOString(),
    },
    { status: STATUS[code] },
  );
}

function ok(data: JsonBodyType, extra: { message?: string; meta?: object; status?: number } = {}) {
  const { status = 200, ...rest } = extra;
  return HttpResponse.json({ success: true, ...rest, data }, { status });
}

function roleCodes(user: MockUser): RoleCode[] {
  return user.roleIds
    .map((id) => ROLES.find((r) => r.id === id)?.code)
    .filter((c): c is RoleCode => Boolean(c));
}

function toApiUser(user: MockUser) {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    isActive: user.isActive,
    isSystem: user.isSystem,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    roles: user.roleIds
      .map((id) => ROLES.find((r) => r.id === id))
      .filter((r) => r !== undefined)
      .map((r) => ({ id: r.id, code: r.code, name: r.name })),
  };
}

function fullName(user: MockUser) {
  return `${user.firstName} ${user.lastName}`;
}

function audit(
  actor: MockUser | null,
  action: string,
  target: MockUser | null,
  payload: Record<string, unknown> = {},
) {
  db.audit.unshift({
    id: nextId(db),
    action,
    actor: actor ? { id: actor.id, name: fullName(actor) } : null,
    entity: action.startsWith('auth') ? 'session' : 'user',
    entityId: target?.id ?? null,
    target: target ? fullName(target) : null,
    payload,
    createdAt: new Date().toISOString(),
  });
}

function sessionInfo(user: MockUser, previousLogin: string | null): SessionInfo {
  return {
    user: {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      roles: roleCodes(user),
      lastLoginAt: previousLogin,
    },
    csrfToken: CSRF_TOKEN,
    expiresAt: new Date(Date.now() + SESSION_TTL).toISOString(),
  };
}

function openSession(user: MockUser) {
  const now = new Date().toISOString();
  const id = nextId(db);
  db.sessions.push({
    id,
    userId: user.id,
    userAgent: typeof navigator === 'undefined' ? null : navigator.userAgent,
    ip: '127.0.0.1',
    createdAt: now,
    lastSeenAt: now,
  });
  db.sessions.push({
    id: nextId(db),
    userId: user.id,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) Mobile/15E148',
    ip: '10.20.4.17',
    createdAt: new Date(Date.now() - 86_400_000).toISOString(),
    lastSeenAt: new Date(Date.now() - 3_600_000).toISOString(),
  });
  storage()?.setItem(SID_KEY, id);
  db.currentSessionId = id;
  persist();
}

function currentUser(): MockUser | null {
  const sid = storage()?.getItem(SID_KEY) ?? db.currentSessionId;
  if (!sid) return null;
  const session = db.sessions.find((s) => s.id === sid);
  if (!session) return null;
  const user = db.users.find((u) => u.id === session.userId && !u.deletedAt);
  if (!user || !user.isActive) return null;
  session.lastSeenAt = new Date().toISOString();
  return user;
}

const SECRET_KEY = /pass(word)?|token|secret|cookie|authorization|csrf/i;

function maskSecrets(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(maskSecrets);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, SECRET_KEY.test(k) ? '[hidden]' : maskSecrets(v)]),
    );
  }
  return value;
}

function logRequest(
  me: MockUser | null,
  method: string,
  url: URL,
  statusCode: number,
  body: unknown,
  durationMs: number,
) {
  if (method === 'GET' && url.pathname.startsWith(`${API}/api-logs`)) return;
  db.apiLogs ??= [];
  db.apiLogs.unshift({
    id: nextId(db),
    user: me ? { id: me.id, name: fullName(me), email: me.email } : null,
    method,
    path: url.pathname,
    statusCode,
    durationMs,
    ip: '127.0.0.1',
    userAgent: typeof navigator === 'undefined' ? null : navigator.userAgent,
    requestId: null,
    query: Object.fromEntries(url.searchParams),
    body: body === null ? null : maskSecrets(body),
    createdAt: new Date().toISOString(),
  });
  db.apiLogs.length = Math.min(db.apiLogs.length, 500);
}

type Guarded = (ctx: {
  me: MockUser;
  request: Request;
  params: Record<string, string | readonly string[] | undefined>;
  url: URL;
}) => Promise<Response> | Response;

function guard(roles: RoleCode[] | null, handler: Guarded) {
  return async ({
    request,
    params,
  }: {
    request: Request;
    params: Record<string, string | readonly string[] | undefined>;
  }) => {
    await delay(latency);
    const started = Date.now();
    const url = new URL(request.url);
    const body =
      request.method === 'GET'
        ? null
        : await request
            .clone()
            .json()
            .catch(() => null);
    const me = currentUser();
    const respond = (response: Response) => {
      logRequest(me, request.method, url, response.status, body, Date.now() - started);
      persist();
      return response;
    };
    if (!me) return respond(fail('UNAUTHORIZED', url.pathname));
    if (request.method !== 'GET' && request.headers.get(CSRF_HEADER) !== CSRF_TOKEN) {
      return respond(fail('CSRF_INVALID', url.pathname));
    }
    if (roles && !hasAnyRole(roleCodes(me), roles)) return respond(fail('FORBIDDEN', url.pathname));
    return respond(await handler({ me, request, params, url }));
  };
}

function paginate<T>(items: T[], url: URL) {
  const page = Math.max(1, Number(url.searchParams.get('page') ?? 1) || 1);
  const limit = Math.min(100, Math.max(1, Number(url.searchParams.get('limit') ?? 10) || 10));
  const total = items.length;
  return {
    data: items.slice((page - 1) * limit, page * limit),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

interface UserBody {
  firstName?: string;
  lastName?: string;
  email?: string;
  password?: string;
  roleIds?: number[];
}

function validateUser(body: UserBody, creating: boolean): ApiFieldError[] {
  const errors: ApiFieldError[] = [];
  const check = (field: keyof UserBody, message: string, bad: boolean) => {
    if (bad) errors.push({ field, message });
  };
  for (const field of ['firstName', 'lastName'] as const) {
    const value = body[field];
    if (value === undefined && !creating) continue;
    const text = (value ?? '').trim();
    check(
      field,
      t(field === 'firstName' ? 'validation.firstNameRequired' : 'validation.lastNameRequired'),
      !text,
    );
    if (text) {
      check(field, t('validation.nameLength'), text.length < 2 || text.length > 50);
      check(field, t('validation.namePattern'), text.length >= 2 && !isValidName(text));
    }
  }
  if (body.email !== undefined || creating) {
    const email = (body.email ?? '').trim();
    check('email', t('validation.emailRequired'), !email);
    check('email', t('validation.emailPattern'), Boolean(email) && !EMAIL_REGEX.test(email));
  }
  if (body.password !== undefined || creating) {
    const password = body.password ?? '';
    if (creating || password) {
      check(
        'password',
        t(password ? 'validation.passwordPattern' : 'validation.passwordRequired'),
        checkPassword(password).length > 0,
      );
    }
  }
  if (body.roleIds !== undefined || creating) {
    check(
      'roleIds',
      t('validation.rolesRequired'),
      !Array.isArray(body.roleIds) || body.roleIds.length === 0,
    );
  }
  return errors;
}

function checkRoles(roleIds: number[] | undefined, path: string): Response | null {
  if (!roleIds) return null;
  for (const id of roleIds) {
    const role = ROLES.find((r) => r.id === id);
    if (!role) return fail('ROLE_NOT_FOUND', path);
    if (role.code === 'ADMIN') return fail('ADMIN_ROLE_NOT_ASSIGNABLE', path);
  }
  return null;
}

function liveUsers() {
  return db.users.filter((u) => !u.deletedAt);
}

function findUser(id: unknown) {
  return liveUsers().find((u) => u.id === id);
}

const SORTERS: Record<string, (a: MockUser, b: MockUser) => number> = {
  name: (a, b) => fullName(a).localeCompare(fullName(b)),
  email: (a, b) => a.email.localeCompare(b.email),
  createdAt: (a, b) => a.createdAt.localeCompare(b.createdAt),
  lastLoginAt: (a, b) => (a.lastLoginAt ?? '').localeCompare(b.lastLoginAt ?? ''),
};

function filterPayments(url: URL) {
  const method = url.searchParams.get('method');
  const status = url.searchParams.get('status');
  const search = url.searchParams.get('search')?.trim().toLowerCase();
  const from = url.searchParams.get('from');
  const to = url.searchParams.get('to');
  return db.payments.filter(
    (p) =>
      (!method || p.method === method) &&
      (!status || p.status === status) &&
      (!search ||
        p.reference.toLowerCase().includes(search) ||
        p.payerName.toLowerCase().includes(search)) &&
      (!from || p.createdAt.slice(0, 10) >= from) &&
      (!to || p.createdAt.slice(0, 10) <= to),
  );
}

function trendResponse(url: URL) {
  const period = (url.searchParams.get('period') ?? 'day') as TrendPeriod;
  if (!TREND_PERIODS.includes(period)) return fail('VALIDATION_ERROR', url.pathname);
  const [defFrom, defTo] = defaultRange(period);
  const from = dayjs(url.searchParams.get('from') ?? defFrom.format('YYYY-MM-DD'));
  const to = dayjs(url.searchParams.get('to') ?? defTo.format('YYYY-MM-DD'));
  if (from.isAfter(to) || pointCount(from, to, period) > MAX_POINTS) {
    return fail('VALIDATION_ERROR', url.pathname);
  }
  const startOf = (d: dayjs.Dayjs) =>
    period === 'week' ? d.subtract((d.day() + 6) % 7, 'day').startOf('day') : d.startOf(period);
  const dayOf = (time: number) => new Date(time + 5 * 3_600_000).toISOString().slice(0, 10);
  const inRange = db.payments
    .map((p) => ({ p, day: dayjs(dayOf(Date.parse(p.createdAt))) }))
    .filter(({ day }) => !day.isBefore(from, 'day') && !day.isAfter(to, 'day'));
  const points: { date: string; count: number; success: number; amount: number }[] = [];
  for (let b = startOf(from); !b.isAfter(startOf(to)); b = b.add(1, period)) {
    const key = b.format('YYYY-MM-DD');
    const list = inRange.filter(({ day }) => startOf(day).format('YYYY-MM-DD') === key);
    const success = list.filter(({ p }) => p.status === 'SUCCESS');
    points.push({
      date: key,
      count: list.length,
      success: success.length,
      amount: success.reduce((sum, { p }) => sum + p.amount, 0),
    });
  }
  return ok(points);
}

export const handlers = [
  http.get(`${API}/health`, () => ok({ status: 'ok' })),

  http.get(`${API}/auth/session`, async ({ request }) => {
    await delay(latency);
    const me = currentUser();
    if (!me) return fail('UNAUTHORIZED', new URL(request.url).pathname);
    return ok(sessionInfo(me, me.lastLoginAt) as unknown as JsonBodyType);
  }),

  http.post(`${API}/auth/login`, async ({ request }) => {
    await delay(latency);
    const path = new URL(request.url).pathname;
    const { email, password } = (await request.json()) as { email?: string; password?: string };
    const user = liveUsers().find((u) => u.email === email?.trim().toLowerCase());
    if (!user || password !== DEMO_PASSWORD) return fail('INVALID_CREDENTIALS', path);
    if (!user.isActive) return fail('USER_BLOCKED', path);
    const previous = user.lastLoginAt;
    user.lastLoginAt = new Date().toISOString();
    openSession(user);
    audit(user, 'auth.login', null);
    persist();
    return ok(sessionInfo(user, previous) as unknown as JsonBodyType);
  }),

  http.post(
    `${API}/auth/logout`,
    guard(null, ({ me }) => {
      const sid = storage()?.getItem(SID_KEY);
      db.sessions = db.sessions.filter((s) => s.id !== sid);
      storage()?.removeItem(SID_KEY);
      db.currentSessionId = null;
      audit(me, 'auth.logout', null);
      return ok({});
    }),
  ),

  http.get(
    `${API}/auth/sessions`,
    guard(null, ({ me }) => {
      const sid = storage()?.getItem(SID_KEY) ?? db.currentSessionId;
      const list = db.sessions
        .filter((s) => s.userId === me.id)
        .map((s) => ({
          id: s.id,
          userAgent: s.userAgent,
          ip: s.ip,
          createdAt: s.createdAt,
          lastSeenAt: s.lastSeenAt,
          current: s.id === sid,
        }))
        .sort((a, b) => Number(b.current) - Number(a.current));
      return ok(list);
    }),
  ),

  http.delete(
    `${API}/auth/sessions`,
    guard(null, ({ me }) => {
      const sid = storage()?.getItem(SID_KEY) ?? db.currentSessionId;
      const before = db.sessions.length;
      db.sessions = db.sessions.filter((s) => s.userId !== me.id || s.id === sid);
      const revoked = before - db.sessions.length;
      audit(me, 'auth.sessions_revoked', null, { revoked });
      return ok({ revoked });
    }),
  ),

  http.get(
    `${API}/roles`,
    guard(null, () => ok(ROLES as unknown as JsonBodyType)),
  ),

  http.get(
    `${API}/users/stats`,
    guard(['ADMIN'], () => {
      const users = liveUsers();
      const byRole = Object.fromEntries(
        ROLES.map((r) => [r.code, users.filter((u) => u.roleIds.includes(r.id)).length]),
      );
      const active = users.filter((u) => u.isActive).length;
      return ok({ total: users.length, active, blocked: users.length - active, byRole });
    }),
  ),

  http.get(
    `${API}/users`,
    guard(['ADMIN'], ({ url }) => {
      const search = url.searchParams.get('search')?.trim().toLowerCase();
      const role = url.searchParams.get('role');
      const status = url.searchParams.get('status');
      const sortBy = url.searchParams.get('sortBy') ?? 'createdAt';
      const order = url.searchParams.get('order') ?? (sortBy === 'createdAt' ? 'desc' : 'asc');
      const roleIdFilter = ROLES.find((r) => r.code === role)?.id;
      const list = liveUsers()
        .filter(
          (u) =>
            (!search || fullName(u).toLowerCase().includes(search) || u.email.includes(search)) &&
            (!role || (roleIdFilter !== undefined && u.roleIds.includes(roleIdFilter))) &&
            (!status || (status === 'active' ? u.isActive : !u.isActive)),
        )
        .sort(
          (a, b) => (SORTERS[sortBy] ?? SORTERS.createdAt!)(a, b) * (order === 'desc' ? -1 : 1),
        );
      const { data, meta } = paginate(list.map(toApiUser), url);
      return ok(data, { meta });
    }),
  ),

  http.get(
    `${API}/users/:id`,
    guard(['ADMIN'], ({ params, url }) => {
      const user = findUser(params.id);
      return user ? ok(toApiUser(user)) : fail('USER_NOT_FOUND', url.pathname);
    }),
  ),

  http.post(
    `${API}/users`,
    guard(['ADMIN'], async ({ me, request, url }) => {
      const body = (await request.json()) as UserBody;
      const errors = validateUser(body, true);
      if (errors.length) return fail('VALIDATION_ERROR', url.pathname, errors);
      const roleError = checkRoles(body.roleIds, url.pathname);
      if (roleError) return roleError;
      const email = body.email!.trim().toLowerCase();
      if (liveUsers().some((u) => u.email === email)) {
        return fail('EMAIL_TAKEN', url.pathname, [
          { field: 'email', message: t('errors.codes.EMAIL_TAKEN') },
        ]);
      }
      const user: MockUser = {
        id: nextId(db),
        firstName: body.firstName!.trim(),
        lastName: body.lastName!.trim(),
        email,
        isActive: true,
        isSystem: false,
        lastLoginAt: null,
        createdAt: new Date().toISOString(),
        deletedAt: null,
        roleIds: [...new Set(body.roleIds)],
      };
      db.users.push(user);
      audit(me, 'user.create', user, { roles: roleCodes(user) });
      return ok(toApiUser(user), { status: 201 });
    }),
  ),

  http.patch(
    `${API}/users/:id/status`,
    guard(['ADMIN'], async ({ me, request, params, url }) => {
      const user = findUser(params.id);
      if (!user) return fail('USER_NOT_FOUND', url.pathname);
      if (user.id === me.id || user.isSystem) return fail('CANNOT_MODIFY_SELF', url.pathname);
      const { isActive } = (await request.json()) as { isActive?: boolean };
      if (typeof isActive !== 'boolean') return fail('VALIDATION_ERROR', url.pathname);
      user.isActive = isActive;
      if (!isActive) db.sessions = db.sessions.filter((s) => s.userId !== user.id);
      audit(me, isActive ? 'user.activate' : 'user.block', user);
      return ok(toApiUser(user));
    }),
  ),

  http.patch(
    `${API}/users/:id`,
    guard(['ADMIN'], async ({ me, request, params, url }) => {
      const user = findUser(params.id);
      if (!user) return fail('USER_NOT_FOUND', url.pathname);
      const body = (await request.json()) as UserBody;
      const errors = validateUser(body, false);
      if (errors.length) return fail('VALIDATION_ERROR', url.pathname, errors);
      const rolesChanged =
        body.roleIds !== undefined &&
        [...body.roleIds].sort().join() !== [...user.roleIds].sort().join();
      if (rolesChanged && (user.id === me.id || user.isSystem))
        return fail('CANNOT_MODIFY_SELF', url.pathname);
      if (rolesChanged) {
        const roleError = checkRoles(body.roleIds, url.pathname);
        if (roleError) return roleError;
      }
      if (body.email !== undefined) {
        const email = body.email.trim().toLowerCase();
        if (liveUsers().some((u) => u.email === email && u.id !== user.id)) {
          return fail('EMAIL_TAKEN', url.pathname, [
            { field: 'email', message: t('errors.codes.EMAIL_TAKEN') },
          ]);
        }
        user.email = email;
      }
      if (body.firstName !== undefined) user.firstName = body.firstName.trim();
      if (body.lastName !== undefined) user.lastName = body.lastName.trim();
      if (rolesChanged && body.roleIds) {
        const before = roleCodes(user);
        user.roleIds = [...new Set(body.roleIds)];
        audit(me, 'user.roles', user, { before, after: roleCodes(user) });
      }
      audit(me, 'user.update', user);
      return ok(toApiUser(user), { message: t('userForm.updated') });
    }),
  ),

  http.delete(
    `${API}/users/:id`,
    guard(['ADMIN'], ({ me, params, url }) => {
      const user = findUser(params.id);
      if (!user) return fail('USER_NOT_FOUND', url.pathname);
      if (user.id === me.id || user.isSystem) return fail('CANNOT_MODIFY_SELF', url.pathname);
      user.deletedAt = new Date().toISOString();
      user.isActive = false;
      db.sessions = db.sessions.filter((s) => s.userId !== user.id);
      audit(me, 'user.delete', user);
      return ok(null);
    }),
  ),

  http.get(
    `${API}/payments/summary`,
    guard(['PAYMENT'], ({ url }) => {
      const list = filterPayments(url);
      const bucket = (items: typeof list) => ({
        count: items.length,
        amount: items.reduce((s, p) => s + p.amount, 0),
      });
      return ok({
        total: bucket(list),
        byStatus: {
          SUCCESS: bucket(list.filter((p) => p.status === 'SUCCESS')),
          PENDING: bucket(list.filter((p) => p.status === 'PENDING')),
          CANCELLED: bucket(list.filter((p) => p.status === 'CANCELLED')),
        },
      });
    }),
  ),

  http.get(
    `${API}/payments/daily`,
    guard(['PAYMENT'], ({ url }) => {
      const days = Number(url.searchParams.get('days') ?? 30);
      if (!Number.isInteger(days) || days < 7 || days > 90) {
        return fail('VALIDATION_ERROR', url.pathname);
      }
      const dayOf = (time: number) => new Date(time + 5 * 3_600_000).toISOString().slice(0, 10);
      const today = Date.now();
      return ok(
        Array.from({ length: days }, (_, i) => {
          const date = dayOf(today - (days - 1 - i) * 86_400_000);
          const list = db.payments.filter((p) => dayOf(Date.parse(p.createdAt)) === date);
          const success = list.filter((p) => p.status === 'SUCCESS');
          return {
            date,
            count: list.length,
            success: success.length,
            amount: success.reduce((sum, p) => sum + p.amount, 0),
          };
        }),
      );
    }),
  ),

  http.get(
    `${API}/payments/trend`,
    guard(['PAYMENT'], ({ url }) => trendResponse(url)),
  ),

  http.get(
    `${API}/reports/revenue`,
    guard(['REPORTS'], ({ url }) => trendResponse(url)),
  ),

  http.get(
    `${API}/payments`,
    guard(['PAYMENT'], ({ url }) => {
      const { data, meta } = paginate(filterPayments(url), url);
      return ok(data as unknown as JsonBodyType, { meta });
    }),
  ),

  http.get(
    `${API}/reports/summary`,
    guard(['REPORTS'], ({ url }) => {
      const now = new Date();
      const year = Number(url.searchParams.get('year')) || now.getFullYear();
      const months = monthlyRevenue(year, now);
      const previous = monthlyRevenue(year - 1, now);
      const lastMonth = year === now.getFullYear() ? now.getMonth() : 11;
      const ytd = months.slice(0, lastMonth + 1).reduce((a, b) => a + b, 0);
      const prevYtd = previous.slice(0, lastMonth + 1).reduce((a, b) => a + b, 0);
      return ok({
        year,
        months: months.map((total, i) => ({ month: i + 1, total })),
        yearToDate: ytd,
        yearOverYear: prevYtd ? Math.round(((ytd - prevYtd) / prevYtd) * 1000) / 10 : null,
        availableYears: [now.getFullYear(), now.getFullYear() - 1],
      });
    }),
  ),

  http.get(
    `${API}/reports`,
    guard(['REPORTS'], ({ url }) => {
      const type = url.searchParams.get('type');
      const year = url.searchParams.get('year');
      const from = url.searchParams.get('from');
      const to = url.searchParams.get('to');
      const list = db.reports.filter(
        (r) =>
          (!type || r.type === type) &&
          (!year || r.periodTo.startsWith(year)) &&
          (!from || r.periodTo >= from) &&
          (!to || r.periodFrom <= to),
      );
      const { data, meta } = paginate(list, url);
      return ok(data as unknown as JsonBodyType, { meta });
    }),
  ),

  http.get(
    `${API}/audit-logs`,
    guard(['ADMIN'], ({ url }) => {
      const { data, meta } = paginate(db.audit, url);
      return ok(data as unknown as JsonBodyType, { meta });
    }),
  ),

  http.get(
    `${API}/api-logs/stats`,
    guard(['ADMIN'], () => {
      const hourMs = 3_600_000;
      const start = Math.floor(Date.now() / hourMs) * hourMs - 23 * hourMs;
      const recent = (db.apiLogs ?? []).filter((l) => Date.parse(l.createdAt) >= start);
      const hourly = Array.from({ length: 24 }, (_, i) => {
        const from = start + i * hourMs;
        const list = recent.filter((l) => {
          const time = Date.parse(l.createdAt);
          return time >= from && time < from + hourMs;
        });
        return {
          hour: new Date(from).toISOString(),
          total: list.length,
          errors: list.filter((l) => l.statusCode >= 400).length,
          avgMs: list.length
            ? Math.round(list.reduce((sum, l) => sum + l.durationMs, 0) / list.length)
            : 0,
        };
      });
      const counts = new Map<string, { method: string; path: string; count: number }>();
      for (const l of recent) {
        const path = l.path.replace(
          /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g,
          ':id',
        );
        const key = `${l.method} ${path}`;
        const row = counts.get(key) ?? { method: l.method, path, count: 0 };
        row.count += 1;
        counts.set(key, row);
      }
      const topPaths = [...counts.values()].sort((a, b) => b.count - a.count).slice(0, 6);
      return ok({ hourly, topPaths });
    }),
  ),

  http.get(
    `${API}/api-logs`,
    guard(['ADMIN'], ({ url }) => {
      const q = url.searchParams;
      const search = q.get('search')?.toLowerCase();
      const from = q.get('from');
      const to = q.get('to');
      const list = (db.apiLogs ?? []).filter(
        (l) =>
          (!q.get('method') || l.method === q.get('method')) &&
          (q.get('writesOnly') !== 'true' || l.method !== 'GET') &&
          (!q.get('status') || String(l.statusCode)[0] === q.get('status')![0]) &&
          (!from || l.createdAt.slice(0, 10) >= from) &&
          (!to || l.createdAt.slice(0, 10) <= to) &&
          (!search ||
            [l.path, l.ip, l.user?.name, l.user?.email].some((v) =>
              v?.toLowerCase().includes(search),
            )),
      );
      const { data, meta } = paginate(list, url);
      return ok(data as unknown as JsonBodyType, { meta });
    }),
  ),
];
