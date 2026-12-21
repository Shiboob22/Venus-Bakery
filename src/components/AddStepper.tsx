'use client';

import { useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { useBag } from './BagProvider';
import styles from './AddStepper.module.css';

/** Outline "Add" button that becomes a crust − qty + stepper once the line is in the bag. */
export function AddStepper({ lineKey, name, wide }: { lineKey: string; name: string; wide?: boolean }) {
  const t = useTranslations();
  const { qty, add } = useBag();
  const q = qty(lineKey);
  // When − empties the line the stepper unmounts; hand focus to the Add button that replaces it.
  const refocus = useRef(false), addBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (!q && refocus.current) { refocus.current = false; addBtn.current?.focus(); } }, [q]);

  if (!q) {
    return (
      <button ref={addBtn} type="button" className={`${styles.add} ${wide ? styles.wide : ''}`} onClick={() => add(lineKey, 1)} aria-label={`${t('addTo')} ${name}`}>
        {t('add')}
      </button>
    );
  }
  return (
    <div className={`${styles.stepper} ${wide ? styles.wideStep : ''}`}>
      <button type="button" onClick={() => { refocus.current = q === 1; add(lineKey, -1); }} aria-label={`${t('dec')} ${name}`}>−</button>
      <span aria-live="polite">{q}</span>
      <button type="button" onClick={() => add(lineKey, 1)} aria-label={`${t('inc')} ${name}`}>+</button>
    </div>
  );
}
