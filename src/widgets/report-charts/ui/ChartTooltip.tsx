import styles from './report-charts.module.css';

interface Row {
  color: string;
  label: string;
  value: string;
}

/** Shared tooltip body: a title and rows of swatch, label and value in text inks. */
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
