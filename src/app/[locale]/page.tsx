import type { Locale } from '@/i18n/routing';
import { getLocale, getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { categories, featured, bundles, otherLocale } from '@/data/catalog';
import { site } from '@/data/site';
import { Icon } from '@/components/Icon';
import { Photo } from '@/components/Photo';
import { ProductCard, BundleCard } from '@/components/ProductCard';
import styles from './home.module.css';

export default async function Home({ params }: PageProps<'/[locale]'>) {
  setRequestLocale((await params).locale);
  const t = await getTranslations();
  const locale = (await getLocale()) as Locale;
  const other = otherLocale(locale);
  const values = t.raw('values') as [string, string][];

  // Both slogan lines always show; the current language goes first (and larger, via the type scale).
  const lines = [
    <span key="ar" lang="ar" className={styles.heroAr}>صباحك لسة فينوس</span>,
    <span key="en" lang="en" className={styles.heroEn}><bdi>Your morning, still Venus.</bdi></span>,
  ];

  return (
    <>
      <section aria-labelledby="hero-title" className={styles.hero}>
        <div className={styles.heroText}>
          <div className={styles.heroHead}>
            <h1 id="hero-title" className={styles.heroTitle}>{locale === 'ar' ? lines : lines.reverse()}</h1>
            <span className={`kicker ${styles.since}`}>{t('introSince')}</span>
          </div>
          <div className={styles.heroBody}>
            <p className={styles.proof}>{t('proof')}</p>
            <p className="pretty">{t('heroBody')}</p>
          </div>
          <div className={styles.actions}>
            <Link href="/menu" className="btn btn-primary">{t('orderNow')}</Link>
            <Link href="/menu" className="btn btn-secondary">{t('seeMenu')}</Link>
          </div>
        </div>
        <div className={styles.heroPhoto}>
          <Photo src="/photos/home-hero.webp" label={t('heroPhoto')} sizes="(max-width: 1120px) 100vw, 50vw" priority />
        </div>
      </section>

      <section aria-labelledby="cat-title" className={styles.section}>
        <h2 id="cat-title" className={`display h2 gutter ${styles.title}`}>{t('catTitle')}</h2>
        <div className={`strip ${styles.cats}`}>
          {categories.map((c) => (
            <Link key={c.id} href={c.id === 'ramadan' ? '/ramadan' : `/menu?cat=${c.id}`} className={styles.cat}>
              <span className={`${styles.catPhoto} zoom`} style={c.bloom ? { background: 'var(--bloom)' } : undefined}>
                <Photo label={c[locale]} sizes="200px" className={c.bloom ? styles.bloom : undefined} />
              </span>
              <span className={styles.catNames}>
                <span className={styles.catName}>{c[locale]}</span>
                <span lang={other} className={styles.catAlt}>{c[other]}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="kilo-title" className={styles.section}>
        <div className={`gutter ${styles.intro}`}>
          <span className="kicker">{t('kiloKicker')}</span>
          <h2 id="kilo-title" className="display h2">{t('kiloTitle')}</h2>
          <p className="pretty">{t('kiloSub')}</p>
        </div>
        <div className={`strip ${styles.kilo}`}>
          {featured.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <section aria-labelledby="bundle-title" className={styles.section}>
        <h2 id="bundle-title" className={`display h2 gutter ${styles.title}`}>{t('bundlesTitle')}</h2>
        <div className={`strip ${styles.bundles}`}>
          {bundles.map((id) => <BundleCard key={id} id={id} />)}
        </div>
      </section>

      <section aria-labelledby="values-title" className={styles.values}>
        <h2 id="values-title" className={`kicker ${styles.valuesKicker}`}>{t('valuesKicker')}</h2>
        <div className={styles.valuesGrid}>
          {values.map(([title, body], i) => (
            <div key={title} className={styles.value}>
              <span className={styles.num}>{`0${i + 1}`}</span>
              <h3 className="display h3">{title}</h3>
              <p className="pretty">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="story-title" className={`${styles.section} ${styles.split} ${styles.story}`}>
        <div className={styles.archive}>
          <div className={styles.archivePhoto}><Photo label={t('storyPhoto')} /></div>
        </div>
        <div className={styles.storyText}>
          <span className="kicker">{t('storyKicker')}</span>
          <h2 id="story-title" className="display h2">{t('storyTitle')}</h2>
          <p className="pretty">{t('storyBody')}</p>
          <div className={styles.storyCta}>
            <Link href="/story" className="btn btn-secondary">
              <span>{t('storyCta')}</span>
              <Icon name="arrow" size={18} className="flip" />
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="visit-title" className={`${styles.section} ${styles.split} ${styles.visit}`}>
        <div className={styles.visitText}>
          <span className="kicker">{t('visitKicker')}</span>
          <h2 id="visit-title" className="display h2">{t('visitTitle')}</h2>
          <p>{t('address')}</p>
          <div className={styles.hours}>
            <span className={styles.hoursLabel}>{t('hoursLabel')}</span>
            <span><bdi dir="ltr">{site.hours}</bdi></span>
          </div>
          <div className={styles.actions}>
            <a href={site.phoneHref} className={`btn btn-primary ${styles.visitBtn}`}><Icon name="phone" size={18} /><span>{t('call')}</span></a>
            <a href={site.maps} className={`btn btn-secondary ${styles.visitBtn}`}><Icon name="map" size={18} /><span>{t('maps')}</span></a>
            <a href={site.talabat} className={`btn btn-secondary ${styles.visitBtn}`}>{t('talabat')}</a>
          </div>
        </div>
        <div className={styles.map}><Photo label={t('map')} /></div>
      </section>
    </>
  );
}
