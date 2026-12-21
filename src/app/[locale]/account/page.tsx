import { setRequestLocale } from 'next-intl/server';
import { AccountView } from './AccountView';

export default async function AccountPage({ params }: PageProps<'/[locale]/account'>) {
  setRequestLocale((await params).locale);
  return <AccountView />;
}
