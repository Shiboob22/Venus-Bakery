'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { otherLocale, type Product } from '@/data/catalog';
import { money } from '@/lib/format';
import { useBag } from './BagProvider';
import { AddStepper } from './AddStepper';
import { Photo } from './Photo';
import { ScaleDial } from './ScaleDial';
import styles from './ProductCard.module.css';

export function useUnit() {
  const t = useTranslations();
  return (p: Product) => (p.pack ? t('packOf', { n: p.pack }) : p.g ? t('approxGrams', { g: p.g }) : t(p.u));
}

/** Sand card used on Home for packs (~250 g): photo on flour, scale dial, price, Add/stepper. */
export function ProductCard({ product: p }: { product: Product }) {
  const locale = useLocale() as Locale;
  const other = otherLocale(locale);
  const unit = useUnit();
  const { qty } = useBag();
  const name = p[locale];

  return (
    <article className={styles.card}>
      <div className={`${styles.photo} zoom`}>
        <Photo label={name} sizes="280px" />
      </div>
      <div className={styles.names}>
        <h3 className={styles.name}><Link href={`/menu/${p.id}`}>{name}</Link></h3>
        <span lang={other} className={styles.alt}>{p[other]}</span>
      </div>
      <div className={styles.row}>
        <span className={styles.unit}>
          {p.g ? <ScaleDial kg={(p.g / 1000) * Math.max(1, qty(p.id))} /> : null}
          <span>{unit(p)}</span>
        </span>
        <span className={styles.price}><bdi>{money(p.price, locale)}</bdi></span>
      </div>
      <AddStepper lineKey={p.id} name={name} />
    </article>
  );
}

/** Bundle card: 4:3 photo, contents line, price and Add. Names and prices still to confirm. */
export function BundleCard({ id }: { id: string }) {
  const t = useTranslations();
  const name = t('bundleName');
  return (
    <article className={styles.bundle}>
      <div className={`${styles.bundlePhoto} zoom`}>
        <Photo label={name} sizes="320px" />
      </div>
      <div className={styles.bundleBody}>
        <div className={styles.names}>
          <h3 className={styles.name}>{name}</h3>
          <span className={styles.alt}>{t('bundleContents')}</span>
        </div>
        <div className={styles.bundleFoot}>
          <span className={styles.price}>{t('price')}</span>
          <AddStepper lineKey={`bundle-${id}`} name={name} wide />
        </div>
      </div>
    </article>
  );
}
