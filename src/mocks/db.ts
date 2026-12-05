import type { RoleCode } from '@/shared/contracts';

export interface MockRole {
  id: number;
  code: RoleCode;
  name: string;
  description: string;
  isSystem: boolean;
}

export interface MockUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  isActive: boolean;
  isSystem: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  deletedAt: string | null;
  roleIds: number[];
}

export interface MockPayment {
  id: string;
  reference: string;
  payerName: string;
  amount: number;
  currency: string;
  method: 'CARD' | 'TRANSFER' | 'CASH';
  status: 'SUCCESS' | 'PENDING' | 'CANCELLED';
  createdAt: string;
}

export interface MockReport {
  id: string;
  title: string;
  type: 'MONTHLY' | 'QUARTERLY' | 'YEARLY';
  periodFrom: string;
  periodTo: string;
  total: number;
  unit: 'UZS' | 'COUNT';
  createdAt: string;
}

export interface MockAudit {
  id: string;
  action: string;
  actor: { id: string; name: string } | null;
  entity: string;
  entityId: string | null;
  target: string | null;
  payload: Record<string, unknown>;
  createdAt: string;
}

export interface MockApiLog {
  id: string;
  user: { id: string; name: string; email: string } | null;
  method: string;
  path: string;
  statusCode: number;
  durationMs: number;
  ip: string | null;
  userAgent: string | null;
  requestId: string | null;
  query: Record<string, unknown>;
  body: unknown;
  createdAt: string;
}

export interface MockSession {
  id: string;
  userId: string;
  userAgent: string | null;
  ip: string | null;
  createdAt: string;
  lastSeenAt: string;
}

/** Small deterministic PRNG so the demo data looks the same on every reload. */
function random(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

const DAY = 86_400_000;

function uuid(n: number): string {
  const hex = n.toString(16).padStart(12, '0');
  return `00000000-0000-4000-8000-${hex}`;
}

export const ROLES: MockRole[] = [
  {
    id: 1,
    code: 'ADMIN',
    name: 'Administrator',
    description: 'Foydalanuvchilar va rollarni boshqaradi',
    isSystem: true,
  },
  {
    id: 2,
    code: 'PAYMENT',
    name: "To'lovlar",
    description: "To'lovlar sahifasiga kirish",
    isSystem: false,
  },
  {
    id: 3,
    code: 'REPORTS',
    name: 'Hisobotlar',
    description: 'Hisobotlar sahifasiga kirish',
    isSystem: false,
  },
];

const SEED_USERS: Array<[string, string, string, RoleCode[], boolean, number | null]> = [
  ['Sherzod', 'Rahimov', 'admin@bank.uz', ['ADMIN'], true, 0.02],
  ['Aziz', 'Karimov', 'aziz.karimov@bank.uz', ['PAYMENT'], true, 0.05],
  ['Dilnoza', 'Yusupova', 'dilnoza.yusupova@bank.uz', ['REPORTS'], true, 0.8],
  ['Sardor', 'Toshmatov', 'sardor.t@bank.uz', ['PAYMENT', 'REPORTS'], true, 0.9],
  ["O'tkir", 'Nazarov', 'otkir.nazarov@bank.uz', ['PAYMENT'], true, 2],
  ['Malika', 'Ergasheva', 'malika.e@bank.uz', ['REPORTS'], true, 3],
  ['Abdul-Aziz', 'Qodirov', 'abdulaziz.q@bank.uz', ['PAYMENT'], false, 10],
  ['Nilufar', 'Saidova', 'nilufar.s@bank.uz', ['REPORTS'], true, 4],
  ['Jasur', 'Mirzayev', 'jasur.m@bank.uz', ['PAYMENT'], false, 16],
  ['Kamola', 'Xasanova', 'kamola.x@bank.uz', ['PAYMENT', 'REPORTS'], true, 5],
  ['Bekzod', 'Aliyev', 'bekzod.a@bank.uz', ['REPORTS'], true, 7],
  ['Gulnora', 'Ismoilova', 'gulnora.i@bank.uz', ['PAYMENT'], true, 8],
  ['Timur', 'Sobirov', 'timur.s@bank.uz', ['REPORTS'], true, null],
];

const PAYERS = [
  'Artel Electronics MChJ',
  'Uzum Market',
  'Toshkent shahar hokimligi',
  'Korzinka MChJ',
  'Ipak Yo‘li Trans',
  'Samarqand Agro',
  'Navoiy kon-metallurgiya',
  'Farg‘ona Tekstil',
  'Buxoro Neft',
  'Akfa Group',
  'Click MChJ',
  'Payme MChJ',
  'Andijon Avto',
  'Xorazm Ipak',
];

function roleId(code: RoleCode): number {
  return ROLES.find((r) => r.code === code)?.id ?? 0;
}

function buildUsers(now: number): MockUser[] {
  return SEED_USERS.map(([firstName, lastName, email, roles, isActive, loginDaysAgo], index) => ({
    id: uuid(index + 1),
    firstName,
    lastName,
    email,
    isActive,
    isSystem: index === 0,
    lastLoginAt: loginDaysAgo === null ? null : new Date(now - loginDaysAgo * DAY).toISOString(),
    createdAt: new Date(now - (90 - index * 5) * DAY).toISOString(),
    deletedAt: null,
    roleIds: roles.map(roleId),
  }));
}

function buildPayments(now: number): MockPayment[] {
  const rnd = random(42);
  const methods: MockPayment['method'][] = ['CARD', 'TRANSFER', 'CASH'];
  return Array.from({ length: 86 }, (_, i) => {
    const r = rnd();
    const status: MockPayment['status'] = r < 0.72 ? 'SUCCESS' : r < 0.9 ? 'PENDING' : 'CANCELLED';
    return {
      id: uuid(1000 + i),
      reference: `PAY-${String(240_310 + i * 7).padStart(6, '0')}`,
      payerName: PAYERS[Math.floor(rnd() * PAYERS.length)] ?? PAYERS[0]!,
      amount: Math.round(((0.4 + rnd() * 48) * 1_000_000) / 1000) * 1000,
      currency: 'UZS',
      method: methods[Math.floor(rnd() * methods.length)] ?? 'CARD',
      status,
      createdAt: new Date(now - i * 0.37 * DAY - rnd() * 3_600_000).toISOString(),
    };
  });
}

/** Monthly revenue in UZS for the current and previous year. */
export function monthlyRevenue(year: number, now: Date): number[] {
  const rnd = random(year);
  const lastMonth = year < now.getFullYear() ? 11 : year > now.getFullYear() ? -1 : now.getMonth();
  const base = year < now.getFullYear() ? 3_100 : 3_600;
  return Array.from({ length: 12 }, (_, m) =>
    m > lastMonth ? 0 : Math.round((base + m * 95 + rnd() * 900) * 1_000_000),
  );
}

function buildReports(now: Date): MockReport[] {
  const reports: MockReport[] = [];
  let n = 0;
  for (const year of [now.getFullYear() - 1, now.getFullYear()]) {
    const months = monthlyRevenue(year, now);
    const closed = year < now.getFullYear() ? 12 : now.getMonth();
    for (let m = 0; m < closed; m++) {
      const from = new Date(Date.UTC(year, m, 1));
      const to = new Date(Date.UTC(year, m + 1, 0));
      reports.push({
        id: uuid(5000 + n++),
        title: `Oylik tushum · ${String(m + 1).padStart(2, '0')}.${year}`,
        type: 'MONTHLY',
        periodFrom: from.toISOString().slice(0, 10),
        periodTo: to.toISOString().slice(0, 10),
        total: months[m] ?? 0,
        unit: 'UZS',
        createdAt: new Date(to.getTime() + 2 * DAY).toISOString(),
      });
      if ((m + 1) % 3 === 0) {
        const qFrom = new Date(Date.UTC(year, m - 2, 1));
        reports.push({
          id: uuid(5000 + n++),
          title: `${(m + 1) / 3}-chorak hisoboti · ${year}`,
          type: 'QUARTERLY',
          periodFrom: qFrom.toISOString().slice(0, 10),
          periodTo: to.toISOString().slice(0, 10),
          total: (months[m] ?? 0) + (months[m - 1] ?? 0) + (months[m - 2] ?? 0),
          unit: 'UZS',
          createdAt: new Date(to.getTime() + 5 * DAY).toISOString(),
        });
      }
    }
    if (closed === 12) {
      reports.push({
        id: uuid(5000 + n++),
        title: `Yillik hisobot · ${year}`,
        type: 'YEARLY',
        periodFrom: `${year}-01-01`,
        periodTo: `${year}-12-31`,
        total: months.reduce((a, b) => a + b, 0),
        unit: 'UZS',
        createdAt: new Date(Date.UTC(year + 1, 0, 10)).toISOString(),
      });
    }
  }
  return reports.sort((a, b) => b.periodTo.localeCompare(a.periodTo));
}

function buildAudit(users: MockUser[], now: number): MockAudit[] {
  const admin = users[0]!;
  const actor = { id: admin.id, name: `${admin.firstName} ${admin.lastName}` };
  const name = (u: MockUser) => `${u.firstName} ${u.lastName}`;
  const rows: Array<[string, MockUser | null, number]> = [
    ['auth.login', null, 0.02],
    ['user.roles', users[3]!, 0.6],
    ['user.block', users[8]!, 16],
    ['user.block', users[6]!, 10],
    ['user.create', users[12]!, 20],
    ['user.update', users[5]!, 25],
    ['user.create', users[11]!, 30],
  ];
  return rows.map(([action, target, daysAgo], i) => ({
    id: uuid(9000 + i),
    action,
    actor,
    entity: action.startsWith('auth') ? 'session' : 'user',
    entityId: target?.id ?? null,
    target: target ? name(target) : null,
    payload: {},
    createdAt: new Date(now - daysAgo * DAY).toISOString(),
  }));
}

const DESKTOP_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36';

function buildApiLogs(users: MockUser[], now: number): MockApiLog[] {
  const who = (u: MockUser) => ({ id: u.id, name: `${u.firstName} ${u.lastName}`, email: u.email });
  const admin = users[0]!;
  const rows: Array<[MockUser | null, string, string, number, unknown, number]> = [
    [admin, 'GET', '/api/v1/users', 200, null, 0.01],
    [admin, 'PATCH', `/api/v1/users/${users[3]!.id}`, 200, { roleIds: [3] }, 0.6],
    [users[1]!, 'GET', '/api/v1/payments', 200, null, 1],
    [null, 'POST', '/api/v1/auth/login', 401, { email: users[2]!.email, password: '[hidden]' }, 2],
    [users[1]!, 'GET', '/api/v1/users', 403, null, 3],
    [admin, 'PATCH', `/api/v1/users/${users[8]!.id}/status`, 200, { isActive: false }, 16],
    [
      admin,
      'POST',
      '/api/v1/users',
      201,
      {
        firstName: users[12]!.firstName,
        lastName: users[12]!.lastName,
        email: users[12]!.email,
        password: '[hidden]',
        roleIds: [2],
      },
      20,
    ],
  ];
  return rows.map(([user, method, path, statusCode, body, daysAgo], i) => ({
    id: uuid(9500 + i),
    user: user ? who(user) : null,
    method,
    path,
    statusCode,
    durationMs: 12 + ((i * 37) % 90),
    ip: i % 2 ? '10.20.1.15' : '192.168.1.24',
    userAgent: DESKTOP_UA,
    requestId: uuid(9600 + i),
    query: {},
    body,
    createdAt: new Date(now - daysAgo * DAY).toISOString(),
  }));
}

export interface MockDb {
  users: MockUser[];
  payments: MockPayment[];
  reports: MockReport[];
  audit: MockAudit[];
  apiLogs: MockApiLog[];
  sessions: MockSession[];
  currentSessionId: string | null;
  seq: number;
}

export function createDb(now = new Date()): MockDb {
  const users = buildUsers(now.getTime());
  return {
    users,
    payments: buildPayments(now.getTime()),
    reports: buildReports(now),
    audit: buildAudit(users, now.getTime()),
    apiLogs: buildApiLogs(users, now.getTime()),
    sessions: [],
    currentSessionId: null,
    seq: 100,
  };
}

export function nextId(db: MockDb): string {
  db.seq += 1;
  return uuid(20_000 + db.seq);
}
