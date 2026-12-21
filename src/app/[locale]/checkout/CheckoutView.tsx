'use client';

import { useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { navigate } from '@/components/Motion';
import { Link, getPathname } from '@/i18n/navigation';
import { useRouter } from 'next/navigation';
import { slots, zones } from '@/data/catalog';
import { site } from '@/data/site';
import { checkoutErrors, type Form } from '@/lib/order';
import { useBag } from '@/components/BagProvider';
import { FulfilToggle, Totals } from '@/components/BagDrawer';
import { Icon } from '@/components/Icon';
import { useLine } from '@/components/Line';
import styles from './checkout.module.css';

/** Guest checkout. Waits for browser storage so the saved bag and zone seed the form. */
export function CheckoutView() {
  const { ready } = useBag();
  return ready ? <CheckoutForm /> : <div className={styles.emptyPage} />;
}

/** Posts the order to /api/orders; the browser keeps a copy for the confirmation and Account pages. */
function CheckoutForm() {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const { bag, zone, fulfil, setFulfil, setOpen, place } = useBag();
  const line = useLine();
  const formRef = useRef<HTMLFormElement>(null);

  const [f, setF] = useState<Form & { landmark: string; notes: string }>({
    name: '', phone: '', email: '', area: zone && zones[zone] ? zone : '', street: '', flat: '', landmark: '', notes: '',
  });
  const [day, setDay] = useState(0);
  const [eidDate, setEidDate] = useState('');
  const [slot, setSlot] = useState(0);
  const [tried, setTried] = useState(false);
  const [placed, setPlaced] = useState(false);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);

  const keys = Object.keys(bag);
  if (!keys.length && !placed) {
    return (
      <div className={`gutter ${styles.emptyPage}`}>
        <img src="/brand/venus-mark-crust.svg" alt="" width={96} height={96} />
        <p className={styles.emptyTitle}>{t('bagEmpty')}</p>
        <Link href="/menu" className="btn btn-primary">{t('seeMenu')}</Link>
      </div>
    );
  }

  const delivery = fulfil === 'delivery';
  const errs = checkoutErrors(f, fulfil);
  const areaBad = delivery && f.area === 'other';
  const invalid = Object.keys(errs).length > 0 || areaBad;
  const done1 = !errs.name && !errs.phone;
  const done2 = !delivery || (!!zones[f.area] && !errs.street && !errs.flat);
  const doneAll = done1 && done2;

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  const err = (k: keyof Form) => (tried && errs[k] ? t(errs[k]!) : '');

  const submit = async (e: React.FormEvent | React.MouseEvent) => {
    e.preventDefault();
    if (sending) return;
    if (invalid) {
      setTried(true);
      // Focus the first invalid field once the error state has rendered.
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus());
      return;
    }
    setSending(true);
    setFailed(false);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...f, fulfil, day, eidDate, slot, bag, locale }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const { no, sub } = await res.json() as { no: number; sub: number };
      setPlaced(true);
      place({ id: String(no), no, at: new Date().toISOString(), bag, fulfil, area: delivery ? f.area : '', day, eidDate, slot, sub });
      navigate(router, getPathname({ href: '/order', locale }));
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
    }
  };

  const field = (k: 'name' | 'phone' | 'email' | 'street' | 'flat', label: string, extra: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div className={styles.field}>
      <label htmlFor={`co-${k}`}>{label}</label>
      <input id={`co-${k}`} required aria-invalid={err(k) ? true : undefined} aria-describedby={err(k) ? `co-${k}-err` : undefined}
        value={f[k]} onChange={set(k)} {...extra} />
      {err(k) ? <span id={`co-${k}-err`} className={styles.err}><Icon name="alert" size={16} /><span>{err(k)}</span></span> : null}
    </div>
  );
  const step = (n: number, isDone: boolean) => (
    <span aria-hidden className={styles.step} data-done={isDone || undefined} style={{ ['--d' as string]: `${Math.max(0, n - 3) * 110}ms` }}>{isDone ? <Icon name="check" size={16} /> : n}</span>
  );

  return (
    <div className={`gutter ${styles.page}`}>
      <button type="button" className={styles.back} onClick={() => setOpen(true)}>
        <Icon name="arrow" size={18} /><span>{t('back')}</span>
      </button>
      <h1 className={`h1 ${styles.title}`}>{t('coTitle')}</h1>
      <p className={styles.guest}><span>{t('coGuest')}</span> <Link href="/account">{t('coSignIn')}</Link></p>

      <div className={styles.cols}>
        <form ref={formRef} noValidate onSubmit={submit} className={styles.form}>
          <section aria-labelledby="co-1" className={styles.section}>
            <h2 id="co-1" className={styles.h2}>{step(1, done1)}<span>{t('coDetails')}</span></h2>
            <div className={styles.pair}>
              {field('name', t('fName'), { type: 'text', autoComplete: 'name' })}
              {field('phone', t('fPhone'), { type: 'tel', dir: 'ltr', autoComplete: 'tel', inputMode: 'tel', placeholder: '01x xxxx xxxx' })}
            </div>
            {field('email', t('fEmail'), { type: 'email', dir: 'ltr', autoComplete: 'email', inputMode: 'email', placeholder: 'name@example.com' })}
          </section>

          <section aria-labelledby="co-2" className={styles.section}>
            <h2 id="co-2" className={styles.h2}>{step(2, done2)}<span>{t('coHow')}</span></h2>
            <FulfilToggle />
            {delivery ? (
              <>
                <div className={styles.field}>
                  <label htmlFor="co-area">{t('fArea')}</label>
                  <select id="co-area" required aria-invalid={err('area') ? true : undefined} aria-describedby={err('area') ? 'co-area-err' : undefined} value={f.area} onChange={set('area')}>
                    <option value="">{t('areaPick')}</option>
                    {Object.entries(zones).map(([v, label]) => <option key={v} value={v}>{label}</option>)}
                    <option value="other">{t('areaOther')}</option>
                  </select>
                  {err('area') ? <span id="co-area-err" className={styles.err}><Icon name="alert" size={16} /><span>{err('area')}</span></span> : null}
                </div>
                {zones[f.area] ? <div role="status" className={styles.ok}><Icon name="check" size={18} /><span>{t('areaOk')}</span></div> : null}
                {areaBad ? (
                  <div role="alert" className={styles.notice}>
                    <span>{t('notCovered')}</span>
                    <button type="button" className="btn btn-primary" onClick={() => setFulfil('pickup')}>{t('pickupInstead')}</button>
                  </div>
                ) : null}
                <div className={styles.pair}>
                  {field('street', t('fStreet'), { type: 'text', autoComplete: 'address-line1' })}
                  {field('flat', t('fFlat'), { type: 'text', autoComplete: 'address-line2' })}
                </div>
                <div className={styles.field}>
                  <label htmlFor="co-landmark">{t('fLandmark')}</label>
                  <input id="co-landmark" type="text" value={f.landmark} onChange={set('landmark')} />
                </div>
              </>
            ) : (
              <div className={styles.pickup}>
                <span className={styles.strong}>{t('pickupAt')}</span>
                <span>{t('address')}</span>
                <span><bdi dir="ltr">{site.hours}</bdi></span>
              </div>
            )}
          </section>

          <section aria-labelledby="co-3" className={styles.section}>
            <h2 id="co-3" className={styles.h2}>{step(3, doneAll)}<span>{t('coWhen')}</span></h2>
            <div role="radiogroup" aria-labelledby="co-3" className={styles.chips}>
              {(t.raw('days') as string[]).map((d, i) => (
                <button key={d} type="button" role="radio" aria-checked={day === i} className="chip" onClick={() => setDay(i)}>{d}</button>
              ))}
            </div>
            {day === 2 ? (
              <div className={styles.eid}>
                <label className={styles.field}>
                  <span>{t('fEidDate')}</span>
                  <input type="date" value={eidDate} onChange={(e) => setEidDate(e.target.value)} />
                </label>
                <span className={styles.hint}>{t('eidCut')}</span>
              </div>
            ) : null}
            <span id="co-slots" className={styles.label}>{t('slotsLabel')}</span>
            <div role="radiogroup" aria-labelledby="co-slots" className={styles.slots}>
              {slots.map((s, i) => (
                <button key={s} type="button" role="radio" aria-checked={slot === i} className="chip" onClick={() => setSlot(i)}><bdi>{s}</bdi></button>
              ))}
            </div>
          </section>

          <section aria-labelledby="co-4" className={styles.section}>
            <h2 id="co-4" className={styles.h2}>{step(4, doneAll)}<label htmlFor="co-notes">{t('coNotes')}</label></h2>
            <textarea id="co-notes" rows={3} placeholder={t('notesPh')} value={f.notes} onChange={set('notes')} />
          </section>

          <section aria-labelledby="co-5" className={styles.section}>
            <h2 id="co-5" className={styles.h2}>{step(5, doneAll)}<span>{t('coPay')}</span></h2>
            <p className={styles.cash}><Icon name="check" size={18} /><span>{t('payCash')}</span></p>
          </section>
          {/* Enter in a field submits; the visible button lives in the summary. */}
          <button type="submit" hidden />
        </form>

        <aside aria-labelledby="co-sum" className={styles.summary}>
          <h2 id="co-sum" className={styles.sumTitle}>{t('coSummary')}</h2>
          <ul className={styles.sumList}>
            {keys.map((k) => { const ln = line(k, bag[k]); return <li key={k}><span>{ln.name} × {bag[k]}</span><span className={styles.num}><bdi>{ln.price}</bdi></span></li>; })}
          </ul>
          <div className={styles.rule} />
          <Totals bag={bag} />
          {tried && invalid ? (
            <div role="alert" className={styles.sumErr}><Icon name="alert" size={18} /><span>{Object.keys(errs).length ? t('errSummary') : t('cantPlace')}</span></div>
          ) : null}
          {failed ? <div role="alert" className={styles.sumErr}><Icon name="alert" size={18} /><span>{t('errSend')}</span></div> : null}
          <button type="button" className={`btn btn-primary ${styles.place}`} onClick={submit} aria-disabled={sending || undefined}>{sending ? t('placing') : t('placeOrder')}</button>
        </aside>
      </div>
    </div>
  );
}
