import { useTranslation } from 'react-i18next';
import { Pill, type PillTone } from '@/shared/ui';
import type { PaymentStatus } from '../model/types';

const TONE: Record<PaymentStatus, PillTone> = { SUCCESS: 'ok', PENDING: 'wt', CANCELLED: 'no' };

export function PaymentStatusPill({ status }: { status: PaymentStatus }) {
  const { t } = useTranslation();
  return <Pill tone={TONE[status]}>{t(`payments.statuses.${status}`)}</Pill>;
}
