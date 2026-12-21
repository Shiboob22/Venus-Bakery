'use client';

import { useLocale, useTranslations } from 'next-intl';
import type { Locale } from '@/i18n/routing';
import { priceOf, productById } from '@/data/catalog';
import { money } from '@/lib/format';
import { useUnit } from './ProductCard';

/** Name, unit text and line price for a bag key. */
export function useLine() {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const unit = useUnit();
  return (key: string, n: number) => {
    const p = productById[key];
    const name = p ? p[locale] : key.startsWith('gift-') ? t('giftLine') : t('bundleLine');
    const each = priceOf(key);
    return { name, meta: p ? unit(p) : '', price: each === undefined ? t('price') : money(each * n, locale) };
  };
}
