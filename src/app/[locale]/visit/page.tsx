import { getTranslations, setRequestLocale } from 'next-intl/server';
import { site } from '@/data/site';
import { Icon } from '@/components/Icon';
import { Photo } from '@/components/Photo';
import home from '../home.module.css';
import styles from '../pages.module.css';

export default async function VisitPage({ params }: PageProps<'/[locale]/visit'>) {
  setRequestLocale((await params).locale);
  const t = await getTranslations();
  const services = t.raw('services') as string[];

  return (
    <>
      <section aria-labelledby="v-title" className={home.hero}>
        <div className={styles.heroText}>
          <span className="kicker">{t('visitKicker')}</span>
          <h1 id="v-title" className="display h1">{t('visitTitle')}</h1>
          <p>{t('address')}</p>
          <div className={home.actions}>
            <a href={site.phoneHref} className={`btn btn-primary ${home.visitBtn}`}><Icon name="phone" size={18} /><span>{t('call')}</span></a>
            <a href={site.maps} className={`btn btn-secondary ${home.visitBtn}`}><Icon name="map" size={18} /><span>{t('maps')}</span></a>
          </div>
          <div className={styles.links}>
            <a href={site.talabat}>{t('talabat')}</a>
            <a href={site.instagram}><span>{t('instagram')}</span> <bdi>@venusbakerycafe</bdi></a>
          </div>
        </div>
        <div data-px="" className={styles.heroPhoto}><Photo label={t('shopfront')} sizes="(max-width: 1120px) 100vw, 50vw" priority /></div>
      </section>

      <section className={styles.visitGrid}>
        <div className={`${styles.panel} ${styles.mist}`}>
          <h2>{t('hoursLabel')}</h2>
          <dl className={styles.hoursDl}><div><dt>{t('daily')}</dt><dd><bdi dir="ltr">{site.hours}</bdi></dd></div></dl>
        </div>
        <div className={styles.panel}>
          <h2>{t('servicesTitle')}</h2>
          <ul className={styles.services}>
            {services.map((s) => <li key={s}><Icon name="check" size={18} /><span>{s}</span></li>)}
          </ul>
        </div>
        <div className={styles.mapBox}><Photo label={t('map')} /></div>
      </section>
    </>
  );
}
