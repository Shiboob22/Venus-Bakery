'use client';

import { useLocale, useTranslations } from 'next-intl';
import type { Locale } from '@/i18n/routing';
import { flavours, pickVariant, type Family } from '@/lib/variants';
import styles from './VariantPicker.module.css';

/** Filling switch (Topped / Stuffed) and flavour chips for a product family. */
export function VariantPicker({ family, currentId, onPick, large }: { family: Family; currentId: string; onPick: (id: string) => void; large?: boolean }) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const cur = family.variants.find((v) => v.id === currentId) ?? family.variants[0];
  const fills = t.raw('fillOpts') as string[];

  return (
    <div className={`${styles.wrap} ${large ? styles.large : ''}`}>
      {family.hasFill ? (
        <div role="radiogroup" aria-label={t('fillAria')} className={styles.fill}>
          {[false, true].map((stuffed) => {
            const to = pickVariant(family, cur, { stuffed });
            return (
              <button key={String(stuffed)} type="button" role="radio" aria-checked={cur.stuffed === stuffed} disabled={!to}
                onClick={() => to && onPick(to.id)}>
                {fills[stuffed ? 1 : 0]}
              </button>
            );
          })}
        </div>
      ) : null}
      <div role="radiogroup" aria-label={t('varAria')} className={styles.chips}>
        {flavours(family).map((v) => (
          <button key={v.en} type="button" role="radio" aria-checked={v.en === cur.en} className="chip"
            onClick={() => { const to = pickVariant(family, cur, { en: v.en }); if (to) onPick(to.id); }}>
            {v[locale]}
          </button>
        ))}
      </div>
    </div>
  );
}
