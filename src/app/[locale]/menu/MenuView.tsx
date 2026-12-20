'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { Link, useRouter, usePathname } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { categories, familyOf, products } from '@/data/catalog';
import { stackFamilies } from '@/lib/variants';
import { Icon } from '@/components/Icon';
import { MenuCard } from '@/components/ProductCard';
import { useBag } from '@/components/BagProvider';
import styles from './menu.module.css';

const TABS = ['menu', 'previous', 'favs'] as const;

/** Menu list. All state lives in the URL query so links, back and the language toggle keep it. */
export function MenuView() {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { orders } = useBag();

  const tab = (TABS as readonly string[]).includes(sp.get('tab') ?? '') ? sp.get('tab')! : 'menu';
  const cat = categories.find((c) => c.id === sp.get('cat'));
  const q = sp.get('q') ?? '';
  const kilo = sp.has('kilo');
  const avail = sp.has('avail');
  const sort = sp.get('sort') === 'name' ? 'name' : 'suggested';

  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(sp);
    for (const [k, v] of Object.entries(patch)) (v === null ? next.delete(k) : next.set(k, v));
    next.delete('search');
    const s = next.toString();
    router.replace(s ? `${pathname}?${s}` : pathname, { scroll: false });
  };

  const tabs = t.raw('menuTabs') as string[];
  const filters = t.raw('filters') as string[];
  const sortOpts = t.raw('sortOpts') as string[];
  const tabLabel = tabs[TABS.indexOf(tab as (typeof TABS)[number])];

  // Previous = products from orders saved in this browser.
  // shortcut: Favourites has no heart toggle yet, so it lists nothing; add one on the product page if wanted.
  const ordered = new Set(orders.flatMap((o) => Object.keys(o.bag)));
  let list = tab === 'menu' ? products.filter((p) => !cat || p.cat === cat.id) : tab === 'previous' ? products.filter((p) => ordered.has(p.id)) : [];
  const tokens = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (tokens.length) list = list.filter((p) => tokens.every((w) => `${p.en} ${p.ar}`.toLowerCase().includes(w)));
  if (kilo) list = list.filter((p) => p.g);
  if (avail) list = list.filter((p) => !p.soldOut);
  if (sort === 'name') list = [...list].sort((a, b) => a[locale].localeCompare(b[locale], locale));
  list = [...list].sort((a, b) => Number(!!a.soldOut) - Number(!!b.soldOut));
  // Stack after filtering so a search hit becomes the family's shown variant.
  list = stackFamilies(list, familyOf);

  const title = tab !== 'menu' ? tabLabel : cat ? cat[locale] : t('menuTitle');
  const railLink = (id: string | null, label: string) => {
    const on = tab === 'menu' && (cat?.id ?? null) === id;
    const ramadan = categories.find((c) => c.id === id)?.bloom;
    return ramadan ? (
      <li key={id}><Link href="/ramadan" className={styles.railItem}>{label}</Link></li>
    ) : (
      <li key={id ?? 'all'}>
        <button type="button" className={styles.railItem} aria-current={on ? 'page' : undefined} onClick={() => set({ cat: id, tab: null })}>{label}</button>
      </li>
    );
  };

  return (
    <div className={`gutter ${styles.page}`}>
      <nav aria-label={t('crumbAria')} className={styles.crumbs}>
        <Link href="/">{t('crumbHome')}</Link>
        <span aria-hidden>/</span>
        {tab !== 'menu' || cat ? <><Link href="/menu">{t('menuTitle')}</Link><span aria-hidden>/</span><span aria-current="page">{title}</span></> : <span aria-current="page">{t('menuTitle')}</span>}
      </nav>
      <h1 className={`h1 ${styles.title}`}>{title}</h1>

      <div className={styles.layout}>
        <aside className={`desk-only ${styles.rail}`}>
          <ul>
            {railLink(null, t('all'))}
            {categories.map((c) => railLink(c.id, c[locale]))}
          </ul>
          <p className={`kicker ${styles.railHead}`}>{t('railFor')}</p>
          <ul>
            {(['favs', 'previous'] as const).map((id) => (
              <li key={id}>
                <button type="button" className={styles.railItem} aria-current={tab === id ? 'page' : undefined} onClick={() => set({ tab: id, cat: null })}>
                  {tabs[TABS.indexOf(id)]}
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <div className={styles.main}>
          <div role="tablist" className={`mob-only ${styles.tabs}`}>
            {TABS.map((id, i) => (
              <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => set({ tab: id === 'menu' ? null : id, cat: null })}>{tabs[i]}</button>
            ))}
          </div>
          {tab === 'menu' ? (
            <div className={`mob-only strip ${styles.cats}`}>
              <button type="button" className="chip" aria-pressed={!cat} onClick={() => set({ cat: null })}>{t('all')}</button>
              {categories.map((c) => c.bloom
                ? <Link key={c.id} href="/ramadan" className="chip">{c[locale]}</Link>
                : <button key={c.id} type="button" className="chip" aria-pressed={cat?.id === c.id} onClick={() => set({ cat: c.id })}>{c[locale]}</button>)}
            </div>
          ) : null}

          <label className={styles.search}>
            <span className="sr-only">{t('searchLabel')}</span>
            <Icon name="search" size={20} />
            <input type="search" defaultValue={q} placeholder={t('searchPh')} autoFocus={sp.has('search')}
              onChange={(e) => set({ q: e.target.value || null })} />
          </label>

          <div className={styles.tools}>
            <div role="group" aria-label={t('filtersAria')} className={styles.filters}>
              {[['kilo', kilo], ['avail', avail]].map(([k, on], i) => (
                <button key={k as string} type="button" className="chip" aria-pressed={on as boolean} onClick={() => set({ [k as string]: on ? null : '1' })}>
                  {on ? <Icon name="check" size={16} /> : null}{filters[i]}
                </button>
              ))}
            </div>
            <label className={styles.sort}>
              <span>{t('sortLabel')}</span>
              <select value={sort} onChange={(e) => set({ sort: e.target.value === 'name' ? 'name' : null })}>
                <option value="suggested">{sortOpts[0]}</option>
                <option value="name">{sortOpts[1]}</option>
              </select>
            </label>
          </div>

          {list.length ? (
            <div className={styles.grid}>
              {list.map((p) => <MenuCard key={p.id} product={p} />)}
            </div>
          ) : (
            <div className={styles.empty}>
              <img src="/brand/venus-mark-crust.svg" alt="" width={56} height={56} />
              <p>{t('noResults')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
