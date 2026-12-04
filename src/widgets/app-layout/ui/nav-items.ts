import { ClipboardList, CreditCard, LayoutDashboard, LineChart, Settings, Users, type LucideIcon } from 'lucide-react';
import { paths } from '@/shared/config';
import type { RoleCode } from '@/shared/contracts';

export interface NavItem {
  key: 'home' | 'users' | 'payments' | 'reports' | 'audit' | 'settings';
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
  { key: 'settings', to: paths.settings, icon: Settings },
];
