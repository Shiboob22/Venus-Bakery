'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { useBag } from '@/components/BagProvider';
import { Icon } from '@/components/Icon';
import { useZoneLabel } from '@/components/ZoneDialog';
import styles from '../pages.module.css';

const HREFS = [['/ramadan', '/menu?tab=favs', '/menu?tab=previous'], ['/story', '/visit']];

/** Mobile "More" tab: account, secondary pages and settings. */
export function MoreView() {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const { openZone } = useBag();
  const zoneLabel = useZoneLabel();
  const groups = t.raw('moreGroups') as [string, string[]][];
  const arrow = <Icon name="arrow" size={18} className="flip" />;

  return (
    <div className={styles.more}>
      <h1 className="display h1">{t('moreTitle')}</h1>
      <Link href="/account" className={styles.accLink}>
        <span aria-hidden className={styles.accIcon}><Icon name="user" /></span>
        <span className={styles.accText}><span>{t('accTitle')}</span><span className={styles.muted}>{t('moreAccSub')}</span></span>
        {arrow}
      </Link>
      {groups.map(([title, labels], gi) => (
        <nav key={title} aria-label={title} className={styles.group}>
          <h2>{title}</h2>
          {labels.map((label, i) => <Link key={label} href={HREFS[gi][i]}><span>{label}</span>{arrow}</Link>)}
        </nav>
      ))}
      <section aria-labelledby="more-settings" className={styles.setting}>
        <h2 id="more-settings" className={styles.settingTitle}>{t('moreSettings')}</h2>
        <span id="more-lang">{t('moreLang')}</span>
        <div role="group" aria-labelledby="more-lang" className={styles.langs}>
          {(['ar', 'en'] as const).map((l) => (
            <Link key={l} href="/more" locale={l} lang={l} className="chip" aria-current={l === locale ? 'true' : undefined}>
              {l === 'ar' ? 'عربي' : 'English'}
            </Link>
          ))}
        </div>
        <span>{t('moreArea')}</span>
        <button type="button" className={`chip ${styles.start}`} onClick={openZone}><Icon name="pin" size={18} />{zoneLabel}</button>
      </section>
    </div>
  );
}
