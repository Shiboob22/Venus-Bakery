'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { zones } from '@/data/catalog';
import { useBag } from './BagProvider';
import { Icon } from './Icon';
import { useDialog } from './useDialog';
import styles from './Overlay.module.css';

export function useZoneLabel() {
  const t = useTranslations();
  const { zone } = useBag();
  return zone === 'pickup' ? t('zonePickup') : zone && zones[zone] ? `${t('deliverTo')} ${zones[zone]}` : t('zone');
}

/** Zone picker. Opens from the zone pill, or on the first Add when no zone is chosen yet. */
export function ZoneDialog() {
  const t = useTranslations();
  const { zone, zoneOpen, closeZone, confirmZone } = useBag();
  const ref = useDialog(zoneOpen, closeZone);
  const [draft, setDraft] = useState<string | null>(null);
  const [lastOpen, setLastOpen] = useState(false);
  // Reset the draft to the saved zone each time the dialog opens.
  if (zoneOpen !== lastOpen) { setLastOpen(zoneOpen); if (zoneOpen) setDraft(zone); }

  const opts = [
    ...Object.entries(zones).map(([k, label]) => ({ k, label, note: t('fee') })),
    { k: 'pickup', label: t('zonePickup'), note: t('free') },
    { k: 'other', label: t('zoneOther'), note: '' },
  ];
  const ok = !!draft && draft !== 'other';

  return (
    <dialog ref={ref} aria-labelledby="zone-title" className={`${styles.dialog} ${styles.zone}`}>
      {zoneOpen ? (
        <div className={styles.zoneBody}>
          <div className={styles.head}>
            <h2 id="zone-title" className={styles.title}>{t('zoneTitle')}</h2>
            <button type="button" className={styles.close} aria-label={t('close')} onClick={closeZone}><Icon name="close" /></button>
          </div>
          <p className={styles.flush}>{t('zoneSub')}</p>
          <div role="radiogroup" aria-labelledby="zone-title" className={styles.zoneOpts}>
            {opts.map((z) => (
              <button key={z.k} type="button" role="radio" aria-checked={draft === z.k} onClick={() => setDraft(z.k)}>
                <span>{z.label}</span><span className={styles.note}>{z.note}</span>
              </button>
            ))}
          </div>
          {draft === 'other' ? (
            <div role="alert" className={styles.notice}>
              <span>{t('notCovered')}</span>
              <button type="button" className="btn btn-primary" onClick={() => setDraft('pickup')}>{t('pickupInstead')}</button>
            </div>
          ) : null}
          <button type="button" className={`btn btn-primary ${styles.full}`} disabled={!ok} onClick={() => ok && confirmZone(draft)}>{t('zoneDone')}</button>
        </div>
      ) : null}
    </dialog>
  );
}
