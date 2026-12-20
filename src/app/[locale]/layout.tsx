import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Aref_Ruqaa, Fraunces, Readex_Pro } from 'next/font/google';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { BagProvider } from '@/components/BagProvider';
import { Header } from '@/components/Header';
import { TabBar } from '@/components/TabBar';
import { BagDrawer } from '@/components/BagDrawer';
import { ZoneDialog } from '@/components/ZoneDialog';
import { Motion, type DoorNames } from '@/components/Motion';
import { Intro } from '@/components/Intro';
import { INTRO_SCRIPT } from '@/components/intro';
import { Suspense } from 'react';
import { Footer } from '@/components/Footer';
import { Logo } from '@/components/Logo';
import '../globals.css';

const readex = Readex_Pro({ subsets: ['arabic', 'latin'], weight: ['300', '400', '500', '600'], variable: '--font-readex' });
const fraunces = Fraunces({ subsets: ['latin'], axes: ['SOFT', 'WONK', 'opsz'], variable: '--font-fraunces' });
const ruqaa = Aref_Ruqaa({ subsets: ['arabic', 'latin'], weight: ['400', '700'], variable: '--font-ruqaa' });

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<'/[locale]'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return {
    title: t('title'),
    description: t('description'),
    icons: { icon: '/brand/venus-mark-crust.svg' },
    alternates: { languages: { ar: '/', en: '/en' } },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<'/[locale]'>) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  // Door titles in both languages: the doors show the destination in its language plus the other.
  const [ar, en] = await Promise.all([getTranslations({ locale: 'ar' }), getTranslations({ locale: 'en' })]);
  const pair = (f: (t: typeof ar) => string) => ({ ar: f(ar), en: f(en) });
  const doorNames: DoorNames = {
    home: pair((t) => t('crumbHome')), menu: pair((t) => t('menuTitle')),
    previous: pair((t) => (t.raw('menuTabs') as string[])[1]), favs: pair((t) => (t.raw('menuTabs') as string[])[2]),
    checkout: pair((t) => t('coTitle')), order: pair((t) => t('cfTitle')), ramadan: pair((t) => t('rTitle')),
    story: pair((t) => t('storyKicker')), visit: pair((t) => t('visitKicker')), account: pair((t) => t('accTitle')), more: pair((t) => t('moreTitle')),
  };

  return (
    <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'} className={`${readex.variable} ${fraunces.variable} ${ruqaa.variable}`} suppressHydrationWarning>
      {/* suppressHydrationWarning: the intro script below may set data-intro before React hydrates. */}
      <head><script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} /></head>
      <body>
        <NextIntlClientProvider>
          <BagProvider>
            <Header logo={<Logo name="venus-lockup-horizontal-crust" />} />
            <main>{children}</main>
            <Footer />
            <TabBar />
            <BagDrawer />
            <ZoneDialog />
            <Suspense><Motion names={doorNames} /></Suspense>
            <Intro />
          </BagProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
