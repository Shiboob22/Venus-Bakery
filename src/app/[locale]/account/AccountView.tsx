'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { familyOf, products } from '@/data/catalog';
import { money, tabAfterKey } from '@/lib/format';
import { orderNo } from '@/lib/order';
import { stackFamilies } from '@/lib/variants';
import { useBag } from '@/components/BagProvider';
import { useLine } from '@/components/Line';
import { MenuCard } from '@/components/ProductCard';
import styles from '../pages.module.css';

/** shortcut: no sign-in yet; orders and favourites come from this browser. Needs a real account backend before launch. */
export function AccountView() {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const { orders, favs, add, setOpen, ready } = useBag();
  const line = useLine();
  const [tab, setTab] = useState(0);
  const tabs = t.raw('accTabs') as string[];
  const favList = stackFamilies(products.filter((p) => favs[p.id]), familyOf);
  const sep = locale === 'ar' ? '، ' : ', ';

  const reorder = (bag: Record<string, number>) => {
    for (const [k, n] of Object.entries(bag)) add(k, n);
    setOpen(true);
  };
  const empty = (msg: string) => (
    <div className={styles.empty}>
      <img src="/brand/venus-mark-crust.svg" alt="" width={56} height={56} />
      <p>{msg}</p>
      <Link href="/menu" className="btn btn-primary">{t('seeMenu')}</Link>
    </div>
  );

  return (
    <div className={styles.page}>
      <h1 className="display h1">{t('accTitle')}</h1>
      <p className={styles.hello}>{t('accHello')}</p>
      <p className={styles.note}>{t('accNote')}</p>
      <div role="tablist" className={styles.tabs} onKeyDown={(e) => {
        const n = tabAfterKey(e.key, tab, tabs.length, locale === 'ar');
        if (n === null) return;
        e.preventDefault();
        setTab(n);
        document.getElementById(`acc-tab-${n}`)?.focus();
      }}>
        {tabs.map((label, i) => (
          <button key={label} type="button" role="tab" id={`acc-tab-${i}`} aria-selected={tab === i} aria-controls="acc-panel" tabIndex={tab === i ? 0 : -1} onClick={() => setTab(i)}>{label}</button>
        ))}
      </div>
      <div role="tabpanel" id="acc-panel" aria-labelledby={`acc-tab-${tab}`}>
        {!ready ? null : tab === 0 ? (
          orders.length ? (
            <div className={styles.orders}>
              {orders.map((o) => (
                <article key={o.id} className={styles.order}>
                  <div className={styles.orderHead}>
                    <span>{t('cfNumber')} <bdi dir="ltr">{o.no ? orderNo(o.no) : '\u2068[order no.]\u2069'}</bdi></span>
                    <span className={styles.muted}>{new Date(o.at).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  </div>
                  <p>{Object.entries(o.bag).map(([k, n]) => `${line(k, n).name} × ${n}`).join(sep)}</p>
                  <div className={styles.orderFoot}>
                    <span className={styles.muted}><bdi>{o.sub ? money(o.sub, locale) : t('price')}</bdi></span>
                    <button type="button" className="btn btn-secondary" onClick={() => reorder(o.bag)}>{t('reorder')}</button>
                  </div>
                </article>
              ))}
            </div>
          ) : empty(t('ordersEmpty'))
        ) : favList.length ? (
          <div className={styles.favGrid}>{favList.map((p) => <MenuCard key={p.id} product={p} />)}</div>
        ) : empty(t('favEmpty'))}
      </div>
    </div>
  );
}
