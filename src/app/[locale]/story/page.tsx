import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { Icon } from '@/components/Icon';
import { Photo } from '@/components/Photo';
import { ValuesBand } from '@/components/ValuesBand';
import styles from '../pages.module.css';

// shortcut: decade per chapter is a placeholder (prototype values); confirm with the family.
const YEARS = ['195x', '196x', '198x', '20xx'];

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
      <div data-px="" data-sepia="" className={styles.storyHero}><Photo label={t('storyPhoto')} sizes="100vw" priority /></div>

      {/* Sticky year pill; the motion layer rolls its digits to the chapter in view. Decorative. */}
      <div data-noreveal="" aria-hidden className={styles.yearsStick}>
        <span data-years="" dir="ltr" className={styles.years}>
          <span>[</span>
          {'195x'.split('').map((_, i) => (
            <span key={i} data-reel="" className={styles.reel}>
              <span style={{ translate: `0 ${-[1, 9, 5, 10][i]}em`, transitionDelay: `${i * 70}ms` }}>
                {'0123456789x'.split('').map((d) => <span key={d}>{d}</span>)}
              </span>
            </span>
          ))}
          <span>]</span>
        </span>
      </div>

      {chapters.map(([title, body], i) => (
        <section key={title} aria-labelledby={`ch-${i}`} data-chapter={YEARS[i] ?? '20xx'} className={styles.chapter}>
          <div className={styles.chapterText}>
            <span aria-hidden className={styles.chapterN}>{`0${i + 1}`}</span>
            <h2 id={`ch-${i}`} className="display h2">{title}</h2>
            <p className="pretty">{body}</p>
            {i < 3 ? <span className={styles.milestone}><bdi dir="ltr">{t('milestone')}</bdi></span> : null}
          </div>
          <div data-sepia="" className={styles.chapterPhoto}><Photo label={title} sizes="(max-width: 1023px) 100vw, 50vw" /></div>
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
