'use client';

import './Intro.css';
import { useEffect, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname } from '@/i18n/navigation';
import { INTRO_MARK } from './intro';
import { motionOn } from './Motion';

const FLY = 4300, D = 850, E = 'cubic-bezier(.65,0,.25,1)';

/** Words of an element grouped into its rendered lines. */
function lineTexts(el: Element): string[] {
  const lines: { top: number; words: string[] }[] = [];
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const text = n.textContent ?? '';
    for (const m of text.matchAll(/\S+/g)) {
      const r = document.createRange();
      r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
      const b = r.getBoundingClientRect();
      if (!b.width) continue;
      const ln = lines[lines.length - 1];
      if (ln && Math.abs(b.top - ln.top) < b.height / 2) ln.words.push(m[0]);
      else lines.push({ top: b.top, words: [m[0]] });
    }
  }
  return lines.map((l) => l.words.join(' '));
}

/**
 * The welcome intro, on the first Home visit of a session: the loaf slides out of the oven, the slogan wipes in,
 * then the mark flies into the header logo and the slogan and "since" line fly into the hero. Any key or tap skips it.
 */
export function Intro() {
  const t = useTranslations();
  const locale = useLocale();
  const home = usePathname() === '/';
  const [done, setDone] = useState(false);
  const [lines, setLines] = useState(() => (locale === 'ar' ? [t('introSlogan')] : t('introSlogan').split(/(?<=,)\s/)));
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement, ov = root.current;
    if (!ov || !html.hasAttribute('data-intro')) return;
    const anims: Animation[] = [], timers: number[] = [];
    const A = (el: Element, kf: Keyframe[], o: KeyframeAnimationOptions) => anims.push(el.animate(kf, { fill: 'forwards', ...o }));
    const hidden = () => [...document.querySelectorAll<HTMLElement>('[data-intro-hide]')];
    const end = () => {
      removeEventListener('pointerdown', skip, true);
      removeEventListener('keydown', skip, true);
      hidden().forEach((el) => (el.style.opacity = ''));
      html.removeAttribute('data-intro');
      setDone(true);
    };
    const skip = () => { anims.forEach((a) => a.cancel()); timers.forEach(clearTimeout); end(); };

    // The intro's English slogan breaks where the hero headline does, so each line lands on its twin.
    if (locale === 'en') document.fonts?.ready.then(() => {
      const hero = document.querySelector('[data-intro-hero="en"]');
      const ls = hero && lineTexts(hero);
      if (ls && ls.length) setLines(ls);
    });

    const fly = () => {
      if (!motionOn()) {
        A(ov, [{ opacity: 1 }, { opacity: 0 }], { duration: 500, easing: 'ease' });
        timers.push(window.setTimeout(end, 500));
        return;
      }
      const q = (s: string) => ov.querySelector<HTMLElement>(s)!;
      const vis = (r: DOMRect) => r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
      const text = (el: Element) => {
        const rg = document.createRange(); rg.selectNodeContents(el);
        return { box: rg.getBoundingClientRect(), first: rg.getClientRects()[0] as DOMRect | undefined };
      };

      // The mark becomes a clone that flies to the mark inside the header lockup (1210×360, mark at 890,40, 270 wide).
      const m = q('.vi-mark').getBoundingClientRect(), clone = q('.intro-clone');
      const s0 = m.width, x0 = m.left, y0 = m.top - 0.08 * s0;
      Object.assign(clone.style, { left: `${x0}px`, top: `${y0}px`, width: `${s0}px`, height: `${s0}px`, opacity: '1' });
      q('.intro-stage').style.opacity = '0';
      const logos = [...document.querySelectorAll<HTMLElement>('header [data-intro-hide]')];
      const hd = logos.map((el) => el.getBoundingClientRect()).find(vis);
      if (hd) {
        const k = Math.min(hd.width / 1210, hd.height / 360);
        const tx = hd.left + (hd.width - 1210 * k) / 2 + 890 * k, ty = hd.top + (hd.height - 360 * k) / 2 + 40 * k;
        A(clone, [{ transform: 'none' }, { transform: `translate(${tx - x0}px, ${ty - y0}px) scale(${(270 * k) / s0})` }], { duration: D, easing: E });
      } else A(clone, [{ opacity: 1 }, { opacity: 0 }], { duration: 500, easing: 'ease' });

      const cur = document.querySelector(`[data-intro-hero="${locale}"]`);
      const other = document.querySelector(`[data-intro-hero="${locale === 'ar' ? 'en' : 'ar'}"]`);
      const pairs: [HTMLElement, Element | null][] = [[q('.intro-slogan'), cur], [q('.intro-since'), document.querySelector('[data-intro-since]')]];
      for (const [src, dst] of pairs) {
        const a = text(src), e = src.getBoundingClientRect(), b = dst && text(dst);
        if (!b || !a.box.width || !vis(b.box)) { A(src, [{ opacity: 1 }, { opacity: 0 }], { duration: 400, easing: 'ease' }); continue; }
        const multi = b.first && b.box.height > b.first.height * 1.6;
        const s = multi ? b.first!.height / (a.first ?? a.box).height : b.box.width / a.box.width;
        const ax = a.box.left + a.box.width / 2, ay = a.box.top + a.box.height / 2;
        src.style.transformOrigin = `${ax - e.left}px ${ay - e.top}px`;
        A(src, [{ transform: 'none' }, { transform: `translate(${b.box.left + b.box.width / 2 - ax}px, ${b.box.top + b.box.height / 2 - ay}px) scale(${s})` }], { duration: D, easing: E, delay: 60 });
      }
      A(ov, [{ backgroundColor: '#F5EEE3' }, { backgroundColor: 'rgba(245,238,227,0)' }], { duration: 600, delay: 150, easing: 'ease' });

      // Landed: the real headline and since line take over; the header logo and the other language fade in.
      timers.push(window.setTimeout(() => {
        hidden().forEach((el) => (el.style.opacity = '1'));
        pairs.forEach(([src]) => (src.style.visibility = 'hidden'));
        logos.forEach((el) => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, easing: 'ease' }));
        other?.animate([{ opacity: 0, transform: 'translateY(.35em)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,.7,.2,1)' });
        timers.push(window.setTimeout(end, 450));
      }, D + 100));
    };

    // CSS keyframes started at first paint, so time the flight from navigation start too.
    timers.push(window.setTimeout(fly, Math.max(0, FLY - performance.now())));
    addEventListener('pointerdown', skip, true);
    addEventListener('keydown', skip, true);
    return () => {
      anims.forEach((a) => a.cancel()); timers.forEach(clearTimeout);
      removeEventListener('pointerdown', skip, true);
      removeEventListener('keydown', skip, true);
    };
  }, [locale]);

  if (!home || done) return null;
  return (
    <div ref={root} aria-hidden="true" className="intro" style={{ ['--n' as string]: lines.length }}>
      <div className="intro-stage">
        <div className={`vi vi--oven vi--light${locale === 'ar' ? ' vi--from-r' : ''}`} style={{ ['--vi-size' as string]: 'var(--is)' }} dangerouslySetInnerHTML={{ __html: INTRO_MARK }} />
      </div>
      <div className="intro-text">
        <span lang={locale} className="intro-slogan">
          {lines.map((l) => <span key={l}>{l}</span>)}
        </span>
        <span lang={locale} className="intro-since">{t('introSince')}</span>
      </div>
      <img src="/brand/venus-mark-crust.svg" alt="" className="intro-clone" />
    </div>
  );
}
