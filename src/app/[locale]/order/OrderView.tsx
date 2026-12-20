'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { slots, zones } from '@/data/catalog';
import { money } from '@/lib/format';
import { useBag } from '@/components/BagProvider';
import { Icon } from '@/components/Icon';
import { useLine } from '@/components/Line';
import styles from './order.module.css';

/** Confirmation for the latest order saved in this browser. */
export function OrderView({ logo }: { logo: React.ReactNode }) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const { orders, ready } = useBag();
  const line = useLine();
  const o = orders[0];

  if (!ready) return <div className={styles.page} />;
  if (!o) {
    return (
      <div className={`gutter ${styles.page}`}>
        <div className={styles.none}><p>{t('cfNone')}</p><Link href="/menu" className="btn btn-primary">{t('seeMenu')}</Link></div>
      </div>
    );
  }

  const days = t.raw('days') as string[];
  const delivery = o.fulfil === 'delivery';
  const where = delivery ? `${t('cfDelivery')} ${zones[o.area] ?? ''}` : t('cfPickup');
  const when = `${o.day === 2 ? o.eidDate || t('eidDate') : days[o.day]}${locale === 'ar' ? '، ' : ', '}${slots[o.slot]}`;
  const steps = [...(t.raw('cfSteps') as string[]), delivery ? t('cfStepDelivery') : t('cfStepPickup')];

  return (
    <div className={`gutter ${styles.page}`}>
      <section aria-labelledby="cf-title" className={styles.card}>
        <div className={styles.band}><span className={styles.slogan}>{t('introSlogan')}</span></div>
        <div className={styles.body}>
          <span aria-hidden className={styles.check}><Icon name="check" size={30} /></span>
          <h1 id="cf-title" className={`h2 ${styles.title}`}>{t('cfTitle')}</h1>

          <div className={styles.receipt}>
            <span className={styles.lockup}>{logo}</span>
            <span className={styles.addr}>{t('address')}</span>
            <span aria-hidden className={styles.dash} />
            <dl className={styles.dl}>
              <div><dt>{t('cfNumber')}</dt><dd><bdi dir="ltr">{'\u2068[order no.]\u2069'}</bdi></dd></div>
              <div><dt>{where}</dt><dd><bdi>{when}</bdi></dd></div>
            </dl>
            <span aria-hidden className={styles.dash} />
            <span className={styles.strong}>{t('coSummary')}</span>
            {Object.entries(o.bag).map(([k, n]) => { const ln = line(k, n); return <div key={k} className={styles.row}><span>{ln.name} × {n}</span><span><bdi>{ln.price}</bdi></span></div>; })}
            <span aria-hidden className={styles.dash} />
            <div className={`${styles.row} ${styles.strong}`}><span>{t('total')}</span><span><bdi>{o.sub ? money(o.sub, locale) : t('price')}</bdi></span></div>
          </div>

          <h2 className={styles.next}>{t('cfNext')}</h2>
          <ol className={styles.steps}>
            {steps.map((s, i) => <li key={s}><span aria-hidden className={styles.n}>{i + 1}</span><span>{s}</span></li>)}
          </ol>
          <Link href="/" className="btn btn-secondary">{t('backHome')}</Link>
        </div>
      </section>
    </div>
  );
}
