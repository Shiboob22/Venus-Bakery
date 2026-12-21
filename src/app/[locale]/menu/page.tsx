import { Suspense } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { MenuView } from './MenuView';

export default async function MenuPage({ params }: PageProps<'/[locale]/menu'>) {
  setRequestLocale((await params).locale);
  return <Suspense><MenuView /></Suspense>;
}
