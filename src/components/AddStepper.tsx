'use client';

import { useTranslations } from 'next-intl';
import { useBag } from './BagProvider';
import styles from './AddStepper.module.css';

/** Outline "Add" button that becomes a crust − qty + stepper once the line is in the bag. */
export function AddStepper({ lineKey, name, wide }: { lineKey: string; name: string; wide?: boolean }) {
  const t = useTranslations();
  const { qty, add } = useBag();
  const q = qty(lineKey);

  if (!q) {
    return (
      <button type="button" className={`${styles.add} ${wide ? styles.wide : ''}`} onClick={() => add(lineKey, 1)} aria-label={`${t('addTo')} ${name}`}>
        {t('add')}
      </button>
    );
  }
  return (
    <div className={`${styles.stepper} ${wide ? styles.wideStep : ''}`}>
      <button type="button" onClick={() => add(lineKey, -1)} aria-label={`${t('dec')} ${name}`}>−</button>
      <span aria-live="polite">{q}</span>
      <button type="button" onClick={() => add(lineKey, 1)} aria-label={`${t('inc')} ${name}`}>+</button>
    </div>
  );
}
