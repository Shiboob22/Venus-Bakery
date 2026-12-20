import data from './catalog.json';
import type { Locale } from '@/i18n/routing';
import { buildFamilies, type Family } from '@/lib/variants';
import { isolate } from '@/lib/format';

export type Category = { id: string; ar: string; en: string; bloom?: boolean };
export type Product = {
  id: string; cat: string; ar: string; en: string; u: 'each' | 'perBag'; price: number;
  pack?: number; g?: number; oven?: boolean; soldOut?: boolean; de?: string; da?: string;
};

export const categories = data.categories as Category[];
export const products = data.products as Product[];
export const productById = Object.fromEntries(products.map((p) => [p.id, p])) as Record<string, Product>;
export const featured = data.featureIds.map((id) => productById[id]);
export const bundles = data.bundles;
export const gifts = data.gifts;

export const otherLocale = (l: Locale): Locale => (l === 'ar' ? 'en' : 'ar');

export const families = buildFamilies(products);
export const familyOf: Record<string, Family> = Object.fromEntries(families.flatMap((f) => f.variants.map((v) => [v.id, f])));
export const zones = isolate(data.zones) as Record<string, string>;
export const slots = isolate(data.slots) as string[];
/** Unit price of a bag line; bundles and gift boxes are unpriced for now. */
export const priceOf = (key: string): number | undefined => productById[key]?.price;
