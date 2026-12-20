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

  return (
    <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'} className={`${readex.variable} ${fraunces.variable} ${ruqaa.variable}`}>
      <body>
        <NextIntlClientProvider>
          <BagProvider>
            <Header logo={<Logo name="venus-lockup-horizontal-crust" />} />
            <main>{children}</main>
            <Footer />
            <TabBar />
            <BagDrawer />
            <ZoneDialog />
          </BagProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
