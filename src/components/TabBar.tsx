'use client';

import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { Icon, type IconName } from './Icon';
import { BagBadge, isActive } from './Header';
import { useBag } from './BagProvider';
import styles from './TabBar.module.css';

const TABS: { key: string; icon: IconName; href?: string; match: string[] }[] = [
  { key: 'home', icon: 'home', href: '/', match: [] },
  { key: 'menu', icon: 'grid', href: '/menu', match: ['/menu'] },
  { key: 'bag', icon: 'bag', match: [] },
  { key: 'more', icon: 'more', href: '/more', match: ['/more', '/ramadan', '/story', '/visit', '/account'] },
];

/** Mobile bottom tab bar. Active tab: crust label and a 3px teal bar on its top edge. */
export function TabBar() {
  const t = useTranslations();
  const pathname = usePathname();
  const labels = t.raw('tabs') as string[];
  const { setOpen } = useBag();

  return (
    <nav aria-label={t('tabsAria')} className={`${styles.bar} mob-only`}>
      {TABS.map((tab, i) => {
        const on = tab.key === 'home' ? pathname === '/' : isActive(pathname, tab.match);
        const inner = (
          <>
            <span className={styles.ink} />
            <span data-tabicon="" className={styles.icon}>
              <Icon name={tab.icon} size={24} />
              {tab.key === 'bag' ? <BagBadge className={styles.badge} /> : null}
            </span>
            <span>{labels[i]}</span>
          </>
        );
        const cls = `${styles.tab} ${on ? styles.on : ''}`;
        return tab.href ? (
          <Link key={tab.key} href={tab.href} data-tab={tab.key} aria-current={on ? 'page' : undefined} className={cls}>{inner}</Link>
        ) : (
          <button key={tab.key} type="button" className={cls} data-tab={tab.key} data-bagtarget="" onClick={() => setOpen(true)}>{inner}</button>
        );
      })}
    </nav>
  );
}
