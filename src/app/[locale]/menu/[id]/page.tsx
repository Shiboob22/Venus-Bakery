import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { products, productById } from '@/data/catalog';
import { ProductView } from './ProductView';

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => products.map((p) => ({ locale, id: p.id })));
}

export default async function ProductPage({ params }: PageProps<'/[locale]/menu/[id]'>) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  if (!productById[id]) notFound();
  return <ProductView id={id} />;
}
