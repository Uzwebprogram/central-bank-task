import styles from './chart-tooltip.module.css';

interface Row {
  color: string;
  label: string;
  value: string;
}

export function TooltipBox({ title, rows }: { title: string; rows: Row[] }) {
  return (
    <div className={styles.tooltip}>
      <div className={styles.tooltipTitle}>{title}</div>
      {rows.map((row) => (
        <div key={row.label} className={styles.tooltipRow}>
          <i style={{ background: row.color }} />
          <span>{row.label}</span>
          <b className="num">{row.value}</b>
        </div>
      ))}
    </div>
  );
}
