'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link, useRouter } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { categories, familyOf, otherLocale, productById, products } from '@/data/catalog';
import { money } from '@/lib/format';
import { stackFamilies } from '@/lib/variants';
import { useBag } from '@/components/BagProvider';
import { Photo } from '@/components/Photo';
import { ScaleDial } from '@/components/ScaleDial';
import { MenuCard, useUnit } from '@/components/ProductCard';
import { VariantPicker } from '@/components/VariantPicker';
import styles from './product.module.css';

export function ProductView({ id }: { id: string }) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const other = otherLocale(locale);
  const router = useRouter();
  const unit = useUnit();
  const { add, setOpen } = useBag();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const p = productById[id];
  const cat = categories.find((c) => c.id === p.cat)!;
  const family = familyOf[p.id];
  const desc = locale === 'ar' ? p.da : p.de;
  const pairs = stackFamilies(products.filter((x) => x.cat === p.cat && x.id !== p.id && (!family || familyOf[x.id] !== family)), familyOf).slice(0, 4);

  return (
    <div className={`gutter ${styles.page}`}>
      <nav aria-label={t('crumbAria')} className={styles.crumbs}>
        <Link href="/">{t('crumbHome')}</Link><span aria-hidden>/</span>
        <Link href="/menu">{t('menuTitle')}</Link><span aria-hidden>/</span>
        <Link href={`/menu?cat=${cat.id}`}>{cat[locale]}</Link><span aria-hidden>/</span>
        <span aria-current="page">{p[locale]}</span>
      </nav>

      <div className={styles.top}>
        <div className={styles.photo}><Photo label={p[locale]} sizes="(max-width: 1023px) 100vw, 50vw" /></div>
        <div className={styles.details}>
          <div>
            <h1 className={`h1 ${styles.name}`}>{p[locale]}</h1>
            <p lang={other} className={styles.alt}>{p[other]}</p>
          </div>
          <p className={styles.priceRow}><span className={styles.price}><bdi>{money(p.price, locale)}</bdi></span><span className={styles.unit}>{unit(p)}</span></p>
          {desc ? <p className={`pretty ${styles.desc}`}>{desc}</p> : null}
          {family ? <VariantPicker large family={family} currentId={p.id} onPick={(to) => router.replace(`/menu/${to}`, { scroll: false })} /> : null}
          {p.g ? <ScaleDial kg={(p.g / 1000) * qty} size={52} /> : null}

          <div className={styles.buy}>
            <div role="group" aria-label={t('qtyLabel')} className={styles.qty}>
              <button type="button" aria-label={t('dec')} disabled={qty <= 1} onClick={() => setQty(qty - 1)}>−</button>
              <output aria-live="polite">{qty}</output>
              <button type="button" aria-label={t('inc')} onClick={() => setQty(qty + 1)}>+</button>
            </div>
            <button type="button" data-knead="" className={`btn btn-primary ${styles.addBtn}`} onClick={() => add(p.id, qty, () => setAdded(true))}>
              {t('addBag')} · <bdi>{money(p.price * qty, locale)}</bdi>
            </button>
          </div>
          <div role="status" className={styles.status}>
            {added ? <><span>{t('added')}</span><button type="button" className="btn btn-secondary" onClick={() => setOpen(true)}>{t('viewBag')}</button></> : null}
          </div>

          <dl className={styles.facts}>
            <div><dt>{t('ingredients')}</dt><dd>{t('toConfirm')}</dd></div>
            <div><dt>{t('allergens')}</dt><dd>{t('toConfirm')}</dd></div>
          </dl>
        </div>
      </div>

      {pairs.length ? (
        <section aria-labelledby="pairs" className={styles.pairs}>
          <h2 id="pairs" className="h2">{t('pairsTitle')}</h2>
          <div className={`strip ${styles.pairGrid}`}>{pairs.map((x) => <MenuCard key={x.id} product={x} />)}</div>
        </section>
      ) : null}
    </div>
  );
}
