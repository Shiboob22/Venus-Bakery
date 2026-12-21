'use client';

import { useCallback } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link, getPathname } from '@/i18n/navigation';
import { useRouter } from 'next/navigation';
import { navigate } from './Motion';
import type { Locale } from '@/i18n/routing';
import { priceOf } from '@/data/catalog';
import { money } from '@/lib/format';
import { subtotal } from '@/lib/order';
import { useBag } from './BagProvider';
import { Icon } from './Icon';
import { useLine } from './Line';
import { useDialog } from './useDialog';
import styles from './Overlay.module.css';

export function FulfilToggle() {
  const t = useTranslations();
  const { fulfil, setFulfil } = useBag();
  return (
    <div role="radiogroup" aria-label={t('fulfilAria')} className={styles.fulfil}>
      {(['delivery', 'pickup'] as const).map((k) => (
        <button key={k} type="button" role="radio" aria-checked={fulfil === k} className="chip" onClick={() => setFulfil(k)}>{t(k)}</button>
      ))}
    </div>
  );
}

/** Subtotal, delivery fee (placeholder) and total. */
export function Totals({ bag }: { bag: Record<string, number> }) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const { fulfil } = useBag();
  const sub = subtotal(bag, priceOf);
  const amount = sub ? <bdi>{money(sub, locale)}</bdi> : t('price');
  return (
    <>
      <div className={styles.row}><span>{t('subtotal')}</span><span className={styles.num}>{amount}</span></div>
      {fulfil === 'delivery' ? <div className={styles.row}><span>{t('deliveryFee')}</span><span className={styles.num}>{t('fee')}</span></div> : null}
      <div className={`${styles.row} ${styles.totalRow}`}><span>{t('total')}</span><span className={styles.num}>{amount}</span></div>
    </>
  );
}

export function BagDrawer() {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const { bag, open, setOpen, add } = useBag();
  const close = useCallback(() => setOpen(false), [setOpen]);
  const ref = useDialog(open, close);
  const line = useLine();
  const keys = Object.keys(bag);

  return (
    <dialog ref={ref} aria-labelledby="bag-title" className={`${styles.dialog} ${styles.drawer}`}>
      {open ? (
        <>
          <div aria-hidden className={styles.pattern} />
          <div className={styles.drawerHead}>
            <h2 id="bag-title" className={styles.title}>{t('bagTitle')}</h2>
            <button type="button" className={styles.close} aria-label={t('close')} onClick={close}><Icon name="close" /></button>
          </div>
          {keys.length === 0 ? (
            <div className={styles.empty}>
              <img src="/brand/venus-mark-crust.svg" alt="" width={96} height={96} />
              <p className={styles.emptyTitle}>{t('bagEmpty')}</p>
              <p className={styles.flush}>{t('bagEmptySub')}</p>
              <Link href="/menu" className="btn btn-primary" onClick={close}>{t('seeMenu')}</Link>
            </div>
          ) : (
            <>
              <ul className={styles.lines}>
                {keys.map((k) => {
                  const n = bag[k];
                  const ln = line(k, n);
                  return (
                    <li key={k} className={styles.line}>
                      <div aria-hidden className={styles.thumb} />
                      <div className={styles.lineBody}>
                        <div className={styles.row}>
                          <div className={styles.lineName}><span className={styles.strong}>{ln.name}</span><span className={styles.note}>{ln.meta}</span></div>
                          <span className={styles.num}><bdi>{ln.price}</bdi></span>
                        </div>
                        <div className={styles.row}>
                          <div className={styles.stepper}>
                            <button type="button" aria-label={`${t('dec')} ${ln.name}`} onClick={() => add(k, -1)}>−</button>
                            <span aria-live="polite">{n}</span>
                            <button type="button" aria-label={`${t('inc')} ${ln.name}`} onClick={() => add(k, 1)}>+</button>
                          </div>
                          <button type="button" className={styles.remove} onClick={() => add(k, -n)}>{t('remove')}</button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <div className={styles.foot}>
                <FulfilToggle />
                <Totals bag={bag} />
                <button type="button" className={`btn btn-primary ${styles.full}`} onClick={() => { close(); navigate(router, getPathname({ href: '/checkout', locale })); }}>{t('checkout')}</button>
              </div>
            </>
          )}
        </>
      ) : null}
    </dialog>
  );
}
