import { getTranslations } from 'next-intl/server';
import styles from './ValuesBand.module.css';

/** Crust band with the four numbered values (Home, Our story). */
export async function ValuesBand() {
  const t = await getTranslations();
  const values = t.raw('values') as [string, string][];
  return (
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
  );
}
