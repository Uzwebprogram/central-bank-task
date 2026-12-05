export const paths = {
  home: '/',
  login: '/login',
  users: '/users',
  userCreate: '/users/new',
  userEdit: (id = ':id') => `/users/${id}/edit`,
  payments: '/payments',
  reports: '/reports',
  audit: '/audit-logs',
  apiLogs: '/request-logs',
  settings: '/settings',
  forbidden: '/forbidden',
} as const;
