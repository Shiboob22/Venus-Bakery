'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { otherLocale } from '@/data/catalog';
import { useBag } from './BagProvider';
import { useZoneLabel } from './ZoneDialog';
import { Icon } from './Icon';
import styles from './Header.module.css';

const NAV = [
  { href: '/menu', match: ['/menu'] },
  { href: '/ramadan', match: ['/ramadan'] },
  { href: '/story', match: ['/story'] },
  { href: '/visit', match: ['/visit'] },
];

export const isActive = (pathname: string, match: string[]) =>
  match.some((m) => pathname === m || pathname.startsWith(m + '/'));

function LangLink({ query = '' }: { query?: string }) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const other = otherLocale(locale);
  return (
    <Link href={query ? `${pathname}?${query}` : pathname} locale={other} lang={other} aria-label={t('langAria')} className={styles.lang}>
      {t('langSwitch')}
    </Link>
  );
}

function LangWithQuery() {
  return <LangLink query={useSearchParams().toString()} />;
}

/** Same page in the other language, keeping the menu's query (filters, search). */
function LangToggle() {
  // Suspense keeps static pages static; the fallback link drops the query until hydration.
  return <Suspense fallback={<LangLink />}><LangWithQuery /></Suspense>;
}

function ZonePill({ full }: { full?: boolean }) {
  const t = useTranslations();
  const { openZone } = useBag();
  const label = useZoneLabel();
  return (
    <button type="button" aria-label={t('zoneAria')} onClick={openZone} className={`${styles.zone} ${full ? styles.zoneFull : ''}`}>
      <Icon name="pin" size={18} />
      <span className={styles.zoneLabel}>{label}</span>
      <Icon name="chevron" size={16} />
    </button>
  );
}

export function BagBadge({ className }: { className: string }) {
  const { count } = useBag();
  return count > 0 ? <span data-badge="" className={className}>{count}</span> : null;
}

export function Header({ logo }: { logo: React.ReactNode }) {
  const t = useTranslations();
  const pathname = usePathname();
  const { count, setOpen } = useBag();
  const labels = t.raw('nav') as string[];
  const bagLabel = count ? t('bagAriaCount', { count }) : t('bagAria');

  return (
    <>
      {/* Desktop: announcement sits inside the sticky header */}
      <header className={`${styles.header} desk-only`}>
        <div role="note" className={styles.announce}>{t('announce')}</div>
        <div className={styles.row}>
          <div className={styles.start}>
            <Link href="/" aria-label={t('homeAria')} data-intro-hide="" className={styles.home}>{logo}</Link>
            <nav aria-label={t('navAria')} className={styles.nav}>
              {NAV.map((n, i) => {
                const on = isActive(pathname, n.match);
                return (
                  <Link key={n.href} href={n.href} aria-current={on ? 'page' : undefined} className={on ? styles.navOn : undefined}>
                    {labels[i]}
                  </Link>
                );
              })}
              <span data-ink="" aria-hidden className={styles.ink} />
            </nav>
          </div>
          <ZonePill />
          <div className={styles.end}>
            <Link href="/menu?search=1" aria-label={t('searchAria')} className={styles.iconBtn}><Icon name="search" /></Link>
            <LangToggle />
            <Link href="/account" aria-label={t('accountAria')} className={styles.iconBtn}><Icon name="user" /></Link>
            <button type="button" aria-label={bagLabel} className={styles.iconBtn} data-bagtarget="" onClick={() => setOpen(true)}>
              <Icon name="bag" />
              <BagBadge className={styles.badge} />
            </button>
          </div>
        </div>
        <span data-progress="" aria-hidden className={styles.progress} />
      </header>

      {/* Mobile: announcement scrolls away; zone pill sits under the header */}
      <div className="mob-only">
        <div role="note" className={styles.announce}>{t('announce')}</div>
      </div>
      <header className={`${styles.header} mob-only`}>
        <div className={styles.mrow}>
          <Link href="/" aria-label={t('homeAria')} data-intro-hide="" className={styles.home}>{logo}</Link>
          <span className={styles.spacer} />
          <LangToggle />
          <Link href="/menu?search=1" aria-label={t('searchAria')} className={styles.iconBtn}><Icon name="search" /></Link>
        </div>
        <span data-progress="" aria-hidden className={styles.progress} />
      </header>
      <div className={`${styles.mzone} mob-only`}><ZonePill full /></div>
    </>
  );
}
