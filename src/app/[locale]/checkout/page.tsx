import { setRequestLocale } from 'next-intl/server';
import { CheckoutView } from './CheckoutView';

export default async function CheckoutPage({ params }: PageProps<'/[locale]/checkout'>) {
  setRequestLocale((await params).locale);
  return <CheckoutView />;
}
