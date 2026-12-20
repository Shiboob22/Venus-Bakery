import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { featured, gifts } from '@/data/catalog';
import { site } from '@/data/site';
import { Icon } from '@/components/Icon';
import { Photo } from '@/components/Photo';
import { BundleCard, ProductCard } from '@/components/ProductCard';
import home from '../home.module.css';
import styles from '../pages.module.css';

export default async function RamadanPage({ params }: PageProps<'/[locale]/ramadan'>) {
  setRequestLocale((await params).locale);
  const t = await getTranslations();
  const dates = t.raw('rDates') as [string, string][];

  return (
    <>
      <section aria-labelledby="r-title" className={`${home.hero} ${styles.bloomHero}`}>
        <div className={styles.heroText}>
          <span className="kicker">{t('rKicker')}</span>
          <h1 id="r-title" className="display h1">{t('rTitle')}</h1>
          <p className="pretty">{t('rBody')}</p>
          <p className={styles.cut}>{t('rCut')}</p>
          {/* shortcut: Eid kahk/ghorayeba aren't in the menu data yet, so this goes to the menu; point it at the Eid items once they exist. */}
          <div><Link href="/menu" className="btn btn-primary">{t('rCta')}</Link></div>
        </div>
        <div data-px="" className={styles.heroPhoto}><Photo label={t('rPhoto')} sizes="(max-width: 1120px) 100vw, 50vw" priority /></div>
      </section>

      <section aria-labelledby="r-dates" className={styles.dates}>
        <h2 id="r-dates" className="display h2">{t('rDatesTitle')}</h2>
        <dl className={styles.dl}>
          {dates.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
      </section>

      {/* The prototype shows the biscuits & dry bakes packs here too. */}
      <section aria-labelledby="r-kilo" className={home.section}>
        <div className={`gutter ${home.intro}`}>
          <h2 id="r-kilo" className="display h2">{t('kiloTitle')}</h2>
          <p className="pretty">{t('kiloSub')}</p>
        </div>
        <div data-proof="" className={`strip ${home.kilo}`}>{featured.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      </section>

      <section aria-labelledby="r-gifts" className={home.section}>
        <h2 id="r-gifts" className={`display h2 gutter ${home.title}`}>{t('rGifts')}</h2>
        <div data-proof="" className={`strip ${home.bundles}`}>{gifts.map((id) => <BundleCard key={id} id={id} gift />)}</div>
      </section>

      <section className={styles.custom}>
        <div className={styles.customBox}>
          <span>{t('rCustom')}</span>
          <a href={site.phoneHref} className="btn btn-secondary"><Icon name="phone" size={18} /><span>{t('rCustomCta')}</span></a>
        </div>
      </section>
    </>
  );
}
