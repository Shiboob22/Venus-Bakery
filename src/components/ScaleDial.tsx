'use client';

import { useEffect, useRef } from 'react';
import { needleAngle } from '@/lib/format';
import { needleFrames } from '@/lib/motion';
import { motionOn } from './Motion';
import styles from './ScaleDial.module.css';

/** Kitchen-scale dial whose needle shows the weight in the bag (decorative); the needle swings and settles when it changes. */
export function ScaleDial({ kg, size = 44, onSand }: { kg: number; size?: number; onSand?: boolean }) {
  const angle = needleAngle(kg);
  const needle = useRef<HTMLSpanElement>(null);
  const prev = useRef(angle);

  useEffect(() => {
    const from = parseFloat(prev.current), to = parseFloat(angle);
    prev.current = angle;
    if (from !== to && motionOn()) needle.current?.animate(needleFrames(from, to), { duration: 900, easing: 'ease-out' });
  }, [angle]);

  return (
    <span
      aria-hidden="true"
      className={styles.dial}
      style={{ width: size, height: size, background: onSand ? 'var(--sand)' : 'var(--flour)', ['--ring' as string]: `${size > 50 ? 7 : 5}px` }}
    >
      <span className={styles.ticks} />
      <span ref={needle} className={styles.needle} style={{ rotate: angle }}><span /></span>
      <span className={styles.hub} />
    </span>
  );
}
