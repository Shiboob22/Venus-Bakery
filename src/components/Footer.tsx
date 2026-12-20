import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { Logo } from './Logo';
import { site } from '@/data/site';
import styles from './Footer.module.css';

export async function Footer() {
  const t = await getTranslations();
  const shop = t.raw('footShopLinks') as string[];
  const venus = t.raw('footVenusLinks') as string[];
  const shopHrefs = ['/menu', '/ramadan', '/menu?cat=desserts'];
  const venusHrefs = ['/story', '/visit', '/account'];

  return (
    <>
      <div aria-hidden="true" className={styles.pattern} />
      <footer className={styles.footer}>
        <p className={`display h1 ${styles.slogan}`}>{t('introSlogan')}</p>
        <div className={styles.grid}>
          <div><Logo name="venus-crest-flour-on-crust" width={136} height={140} label={t('crestAria')} /></div>
          <div className={styles.contact}>
            <span>{t('address')}</span>
            <a href={site.instagram}><bdi>@venusbakerycafe</bdi></a>
            <span><bdi dir="ltr">{site.phone}</bdi></span>
            <span><bdi dir="ltr">{site.hours}</bdi></span>
            <a href={site.talabat}>{t('alsoTalabat')}</a>
          </div>
          <nav aria-label={t('footShop')} className={styles.links}>
            <span className={styles.title}>{t('footShop')}</span>
            {shop.map((label, i) => <Link key={label} href={shopHrefs[i]}>{label}</Link>)}
          </nav>
          <nav aria-label={t('footVenus')} className={styles.links}>
            <span className={styles.title}>{t('footVenus')}</span>
            {venus.map((label, i) => <Link key={label} href={venusHrefs[i]}>{label}</Link>)}
          </nav>
        </div>
        <div className={styles.legal}><span>{t('copy')}</span></div>
      </footer>
    </>
  );
}
