import { setRequestLocale } from 'next-intl/server';
import { Logo } from '@/components/Logo';
import { OrderView } from './OrderView';

export default async function OrderPage({ params }: PageProps<'/[locale]/order'>) {
  setRequestLocale((await params).locale);
  return <OrderView logo={<Logo name="venus-lockup-horizontal-crust" />} />;
}
