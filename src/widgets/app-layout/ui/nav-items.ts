import {
  Activity,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  LineChart,
  Settings,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { paths } from '@/shared/config';
import type { RoleCode } from '@/shared/contracts';

export interface NavItem {
  key: 'home' | 'users' | 'payments' | 'reports' | 'audit' | 'apiLogs' | 'settings';
  to: string;
  icon: LucideIcon;
  role?: RoleCode;
}

export const NAV_ITEMS: NavItem[] = [
  { key: 'home', to: paths.home, icon: LayoutDashboard },
  { key: 'users', to: paths.users, icon: Users, role: 'ADMIN' },
  { key: 'payments', to: paths.payments, icon: CreditCard, role: 'PAYMENT' },
  { key: 'reports', to: paths.reports, icon: LineChart, role: 'REPORTS' },
  { key: 'audit', to: paths.audit, icon: ClipboardList, role: 'ADMIN' },
  { key: 'apiLogs', to: paths.apiLogs, icon: Activity, role: 'ADMIN' },
  { key: 'settings', to: paths.settings, icon: Settings },
];

/** Applies the saved order; items missing from it keep their default place at the end. */
export function orderNavItems<T extends { key: string }>(items: T[], order: string[]): T[] {
  const rank = (key: string) => {
    const index = order.indexOf(key);
    return index === -1 ? order.length + items.findIndex((item) => item.key === key) : index;
  };
  return [...items].sort((a, b) => rank(a.key) - rank(b.key));
}
