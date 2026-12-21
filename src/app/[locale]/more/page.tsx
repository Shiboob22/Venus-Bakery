import { setRequestLocale } from 'next-intl/server';
import { MoreView } from './MoreView';

export default async function MorePage({ params }: PageProps<'/[locale]/more'>) {
  setRequestLocale((await params).locale);
  return <MoreView />;
}
