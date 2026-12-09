import { DatePicker, Segmented } from 'antd';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import { TREND_PERIODS, type TrendPeriod } from '@/shared/lib';
import type { DateRange, PeriodFilterState } from '../model/use-period-filter';
import styles from './period-filter.module.css';

export function PeriodFilter({ filter }: { filter: PeriodFilterState }) {
  const { t } = useTranslation();
  return (
    <div className={styles.filter}>
      <Segmented<TrendPeriod>
        size="large"
        value={filter.period}
        onChange={filter.setPeriod}
        options={TREND_PERIODS.map((p) => ({ value: p, label: t(`period.${p}`) }))}
        aria-label={t('period.label')}
      />
      <DatePicker.RangePicker
        size="large"
        className={styles.range}
        value={filter.range}
        format="DD.MM.YYYY"
        allowClear={filter.isCustom}
        disabledDate={(d) => d.isAfter(dayjs(), 'day')}
        placeholder={[t('period.from'), t('period.to')]}
        onChange={(v) => filter.setRange(v?.[0] && v[1] ? ([v[0], v[1]] as DateRange) : null)}
      />
    </div>
  );
}
