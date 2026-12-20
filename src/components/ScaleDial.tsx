import { needleAngle } from '@/lib/format';
import styles from './ScaleDial.module.css';

/** Kitchen-scale dial whose needle shows the weight in the bag (decorative). */
export function ScaleDial({ kg, size = 44, onSand }: { kg: number; size?: number; onSand?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={styles.dial}
      style={{ width: size, height: size, background: onSand ? 'var(--sand)' : 'var(--flour)', ['--ring' as string]: `${size > 50 ? 7 : 5}px` }}
    >
      <span className={styles.ticks} />
      <span className={styles.needle} style={{ rotate: needleAngle(kg) }}><span /></span>
      <span className={styles.hub} />
    </span>
  );
}
