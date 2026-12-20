import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { Icon } from '@/components/Icon';
import { Photo } from '@/components/Photo';
import { ValuesBand } from '@/components/ValuesBand';
import styles from '../pages.module.css';

export default async function StoryPage({ params }: PageProps<'/[locale]/story'>) {
  setRequestLocale((await params).locale);
  const t = await getTranslations();
  const chapters = t.raw('chapters') as [string, string][];
  const steps = t.raw('bakeSteps') as string[];

  return (
    <>
      <section aria-labelledby="s-title" className={styles.storyHead}>
        <span className="kicker">{t('storyKicker')}</span>
        <h1 id="s-title" className="display h1">{t('sTitle')}</h1>
        <p className="pretty">{t('sIntro')}</p>
      </section>
      <div className={styles.storyHero}><Photo label={t('storyPhoto')} sizes="100vw" className={styles.sepia} priority /></div>

      {chapters.map(([title, body], i) => (
        <section key={title} aria-labelledby={`ch-${i}`} className={styles.chapter}>
          <div className={styles.chapterText}>
            <span aria-hidden className={styles.chapterN}>{`0${i + 1}`}</span>
            <h2 id={`ch-${i}`} className="display h2">{title}</h2>
            <p className="pretty">{body}</p>
            {i < 3 ? <span className={styles.milestone}><bdi dir="ltr">{t('milestone')}</bdi></span> : null}
          </div>
          <div className={styles.chapterPhoto}><Photo label={title} sizes="(max-width: 1023px) 100vw, 50vw" className={styles.sepia} /></div>
        </section>
      ))}

      <div style={{ marginTop: 'var(--section)' }}><ValuesBand /></div>

      <section aria-labelledby="s-bake" className={styles.bake}>
        <span className="kicker">{t('bakeKicker')}</span>
        <h2 id="s-bake" className="display h2">{t('bakeTitle')}</h2>
        <ol className={styles.steps}>
          {steps.map((s, i) => (
            <li key={s}>
              <span aria-hidden className={styles.stepN}>{`0${i + 1}`}</span>
              <span className={styles.stepTitle}>{s}</span>
              <span className={styles.stepBody}>{t('bakeNote')}</span>
            </li>
          ))}
        </ol>
        <div className={styles.bakeCta}>
          <Link href="/visit" className="btn btn-secondary"><span>{t('visitKicker')}</span><Icon name="arrow" size={18} className="flip" /></Link>
        </div>
      </section>
    </>
  );
}
