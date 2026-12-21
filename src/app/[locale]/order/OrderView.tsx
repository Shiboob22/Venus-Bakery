'use client';

import { useEffect, useRef } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { motionOn, whenDoorsOpen } from '@/components/Motion';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { slots, zones } from '@/data/catalog';
import { money } from '@/lib/format';
import { orderNo } from '@/lib/order';
import { useBag } from '@/components/BagProvider';
import { Icon } from '@/components/Icon';
import { useLine } from '@/components/Line';
import styles from './order.module.css';

/** Confirmation for the latest order saved in this browser. */
const E = 'cubic-bezier(.2,.7,.2,1)';

export function OrderView({ logo }: { logo: React.ReactNode }) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const { orders, ready } = useBag();
  const line = useLine();
  const o = orders[0];
  const root = useRef<HTMLElement>(null);

  // Celebrate once the doors have opened: the pattern band slides, the check stamps in with rings, the receipt prints.
  useEffect(() => {
    if (!o || !motionOn()) return;
    whenDoorsOpen(() => {
      const r = root.current;
      if (!r) return;
      const q = (s: string) => r.querySelector<HTMLElement>(s);
      q('[data-receipt]')?.animate([{ transform: 'translateY(-100%)' }, { transform: 'none' }], { duration: 1500, delay: 450, easing: 'steps(18, end)', fill: 'backwards' });
      const band = q('[data-cf-band]');
      band?.animate([{ backgroundPositionX: '-360px' }, { backgroundPositionX: '0px' }], { duration: 1600, easing: E });
      band?.firstElementChild?.animate([{ opacity: 0, clipPath: 'inset(0 50% 0 50%)' }, { opacity: 1, clipPath: 'inset(0 0 0 0)' }], { duration: 700, delay: 350, easing: E, fill: 'backwards' });
      const ck = q('[data-cf-check]');
      ck?.animate([{ scale: 2.2, rotate: '-20deg', opacity: 0 }, { scale: 0.9, rotate: '4deg', opacity: 1, offset: 0.55 }, { scale: 1.05, rotate: '0deg', opacity: 1, offset: 0.8 }, { scale: 1, rotate: '0deg', opacity: 1 }], { duration: 640, delay: 500, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'backwards' });
      ck?.querySelector('svg')?.animate([{ scale: 0 }, { scale: 1.2, offset: 0.6 }, { scale: 1 }], { duration: 420, delay: 820, easing: E, fill: 'backwards' });
      ck?.querySelectorAll('[data-cf-ring]').forEach((ring, i) => ring.animate([{ scale: 1, opacity: 0.6 }, { scale: 2.6, opacity: 0 }], { duration: 1000, delay: 830 + i * 220, easing: E }));
    });
  }, [o?.id]); // eslint-disable-line react-hooks/exhaustive-deps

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
      <section ref={root} aria-labelledby="cf-title" className={styles.card}>
        <div data-cf-band="" data-noreveal="" className={styles.band}><span className={styles.slogan}>{t('introSlogan')}</span></div>
        <div className={styles.body}>
          <span data-cf-check="" data-noreveal="" aria-hidden className={styles.check}><span data-cf-ring="" className={styles.ring} /><span data-cf-ring="" className={styles.ring} /><Icon name="check" size={30} /></span>
          <h1 id="cf-title" className={`h2 ${styles.title}`}>{t('cfTitle')}</h1>

          <div data-noreveal="" className={styles.slot}><div data-receipt="" className={styles.receipt}>
            <span className={styles.lockup}>{logo}</span>
            <span className={styles.addr}>{t('address')}</span>
            <span aria-hidden className={styles.dash} />
            <dl className={styles.dl}>
              <div><dt>{t('cfNumber')}</dt><dd><bdi dir="ltr">{o.no ? orderNo(o.no) : '\u2068[order no.]\u2069'}</bdi></dd></div>
              <div><dt>{where}</dt><dd><bdi>{when}</bdi></dd></div>
            </dl>
            <span aria-hidden className={styles.dash} />
            <span className={styles.strong}>{t('coSummary')}</span>
            {Object.entries(o.bag).map(([k, n]) => { const ln = line(k, n); return <div key={k} className={styles.row}><span>{ln.name} × {n}</span><span><bdi>{ln.price}</bdi></span></div>; })}
            <span aria-hidden className={styles.dash} />
            <div className={`${styles.row} ${styles.strong}`}><span>{t('total')}</span><span><bdi>{o.sub ? money(o.sub, locale) : t('price')}</bdi></span></div>
          </div></div>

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
