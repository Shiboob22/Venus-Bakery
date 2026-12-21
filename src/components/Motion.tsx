'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { categories, productById } from '@/data/catalog';
import { arcFrames, crustColor } from '@/lib/motion';
import styles from './Motion.module.css';

/**
 * The motion layer, ported from the prototype: page doors, scroll reveals, nav ink, scroll-linked
 * effects (progress bar, parallax, strip "rise", sepia fade, heading ink sweep, story year reel),
 * fly-to-bag, number ticks and the press "knead". Everything is skipped under prefers-reduced-motion,
 * and nothing is hidden before this script runs, so the page works without it.
 */

type Pair = { ar: string; en: string };
export type DoorNames = Record<'home' | 'menu' | 'previous' | 'favs' | 'checkout' | 'order' | 'ramadan' | 'story' | 'visit' | 'account' | 'more', Pair>;

const O = 'cubic-bezier(.2,.7,.2,1)';
const W = 'cubic-bezier(.65,0,.25,1)';
const CLOSE = 420, HOLD = 1200, OPEN = 850;
const DOOR_KEY = 'venus-door-v1';

export const motionOn = () => typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Doors state shared with pages: work that should wait until the doors have opened (celebration, reveals).
let doorsBusy = false;
const queue: (() => void)[] = [];
export function whenDoorsOpen(fn: () => void) {
  if (doorsBusy) queue.push(fn);
  else fn();
}
function doorsOpened() {
  doorsBusy = false;
  queue.splice(0).forEach((fn) => fn());
}

let navImpl: ((href: string) => void) | null = null;
/** Navigate through the doors when motion is on (used for programmatic navigation). */
export function navigate(router: { push: (href: string) => void }, href: string) {
  if (navImpl) navImpl(href);
  else router.push(href);
}

function split(url: URL) {
  const ar = /^\/ar(\/|$)/.test(url.pathname);
  return { locale: ar ? 'ar' : 'en', path: (ar ? url.pathname.slice(3) : url.pathname) || '/' } as const;
}

function destName(names: DoorNames, url: URL): Pair {
  const { path } = split(url);
  const seg = path.split('/').filter(Boolean);
  const catName = (id?: string) => categories.find((c) => c.id === id);
  if (seg[0] === 'menu') {
    if (seg[1]) return catName(productById[seg[1]]?.cat) ?? names.menu;
    const tab = url.searchParams.get('tab');
    if (tab === 'previous' || tab === 'favs') return names[tab];
    return catName(url.searchParams.get('cat') ?? undefined) ?? names.menu;
  }
  return names[(seg[0] as keyof DoorNames) ?? 'home'] ?? names.home;
}

// --- scroll reveals ---------------------------------------------------------

const LEAF = /^(H1|H2|H3|H4|P|ARTICLE|A|BUTTON|LABEL|INPUT|SELECT|TEXTAREA|TABLE|DL|LI|IMG|BLOCKQUOTE|FIGURE|NAV|OL|UL)$/;
type VEl = HTMLElement & { _vA?: Animation & { _show?: boolean }; _vOn?: boolean; _vSilent?: boolean };
const isPhoto = (el: Element) => el.tagName === 'IMG' || el.getAttribute('role') === 'img';

function blocks(root: Element): HTMLElement[] {
  const out: HTMLElement[] = [];
  const walk = (el: Element, d: number) => {
    for (const c of Array.from(el.children) as HTMLElement[]) {
      if (c.hasAttribute('data-noreveal')) continue;
      const cs = getComputedStyle(c);
      if (cs.display === 'none') continue;
      if (cs.display === 'contents') { walk(c, d); continue; }
      if (cs.position === 'absolute' || cs.position === 'fixed') continue;
      const img = Array.from(c.children).some(isPhoto);
      if (img || LEAF.test(c.tagName) || !c.children.length || d >= 4 || cs.position === 'sticky') out.push(c);
      else walk(c, d + 1);
    }
  };
  walk(root, 0);
  return out;
}

function vHide(el: VEl) {
  el._vA?.cancel();
  el._vA = el.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 1, fill: 'forwards' });
}

function vShow(el: VEl, delay: number) {
  el._vA?.cancel();
  const im = isPhoto(el) ? el : (Array.from(el.children).find(isPhoto) as HTMLElement | undefined);
  if (im) {
    el._vA = el.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 950, delay, easing: W, fill: 'backwards' });
    im.animate([{ scale: 1.14 }, { scale: 1 }], { duration: 1300, delay, easing: O, fill: 'backwards' });
  } else {
    el._vA = el.animate([{ opacity: 0, translate: '0 22px' }, { opacity: 1, translate: '0 0' }], { duration: 700, delay, easing: O, fill: 'backwards' });
    el.querySelectorAll('img, [role=img]').forEach((x) => x.animate([{ scale: 1.1 }, { scale: 1 }], { duration: 1100, delay, easing: O, fill: 'backwards' }));
  }
  el._vA._show = true;
}

function reflowGrid() {
  const H = innerHeight;
  Array.from(document.querySelectorAll<VEl>('main article'))
    .filter((a) => { const r = a.getBoundingClientRect(); return r.bottom > 0 && r.top < H; })
    .forEach((a, i) => {
      a._vA?.cancel();
      a._vOn = true;
      a._vA = a.animate([{ opacity: 0, translate: '0 16px', scale: 0.97 }, { opacity: 1, translate: '0 0', scale: 1 }], { duration: 460, delay: Math.min(i, 12) * 40, easing: O, fill: 'backwards' });
    });
}

// --- scroll-linked effects ---------------------------------------------------

type SEl = HTMLElement & { _s0?: Record<string, string>; _sx?: Record<string, string | undefined>; _ink?: string; _gl?: boolean; _y?: string };
const touched = new Set<SEl>();
function sxSet(el: SEl, k: string, v: string) {
  const o = el._s0 || (el._s0 = {}), c = el._sx || (el._sx = {});
  if (c[k] === v) return;
  if (!(k in o)) o[k] = el.style.getPropertyValue(k);
  el.style.setProperty(k, v);
  c[k] = v;
  touched.add(el);
}
function sxUnset(el: SEl, k: string) {
  if (!el._s0 || !(k in el._s0) || el._sx?.[k] === undefined) return;
  el.style.setProperty(k, el._s0[k]);
  el._sx[k] = undefined;
}

const cl = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const eo = (t: number) => 1 - Math.pow(1 - t, 3);

function scrub() {
  const S = scrollY, H = innerHeight || 1, maxS = Math.max(0, document.documentElement.scrollHeight - H);
  const rtl = document.documentElement.dir === 'rtl', en = document.documentElement.lang === 'en';
  const header = Array.from(document.querySelectorAll('header')).find((h) => h.offsetParent !== null || getComputedStyle(h).position === 'sticky');
  const hH = header ? header.offsetHeight : 0;
  const docY = (y: number) => y + S;
  // 0 when y sits at a·H from the viewport top, 1 at b·H; clamped so the page end still completes.
  const span = (y: number, a: number, b: number) => {
    let s0 = y - a * H, s1 = y - b * H;
    if (s1 > maxS) { const d = s1 - maxS; s0 -= d; s1 -= d; }
    if (s1 <= 0) return 1;
    return cl((S - s0) / (s1 - s0));
  };
  for (const el of touched) if (!el.isConnected) touched.delete(el);

  const p = maxS > 4 ? cl(S / maxS) : 0;
  document.querySelectorAll<SEl>('[data-progress]').forEach((b) => {
    sxSet(b, 'transform', `scaleX(${p.toFixed(4)})`);
    sxSet(b, 'transform-origin', rtl ? '100% 50%' : '0% 50%');
    sxSet(b, 'background', crustColor(p));
    if (p > 0.995 && !b._gl) {
      b._gl = true;
      b.animate([{ boxShadow: '0 0 0 0 rgba(227,135,75,0)', scale: '1 1' }, { boxShadow: '0 0 14px 3px rgba(227,135,75,.8)', scale: '1 1.7', offset: 0.3 }, { boxShadow: '0 0 0 0 rgba(227,135,75,0)', scale: '1 1' }], { duration: 1100, easing: 'ease-out' });
    } else if (p < 0.97) b._gl = false;
  });

  document.querySelectorAll<HTMLElement>('[data-px]').forEach((c) => {
    const im = Array.from(c.children).find(isPhoto) as SEl | undefined;
    if (!im) return;
    const r = c.getBoundingClientRect();
    const pc = Math.max(-1, Math.min(1, (r.top + r.height / 2 - H / 2) / ((H + r.height) / 2)));
    sxSet(im, 'transform', `translate3d(0,${(-pc * c.offsetHeight * 0.055).toFixed(1)}px,0) scale(1.12)`);
  });

  // Product strips: each card's photo box rises out of the "dough" as the strip scrolls in.
  document.querySelectorAll<HTMLElement>('[data-proof]').forEach((strip) => {
    const p0 = span(docY(strip.getBoundingClientRect().top), 1, 0.45);
    strip.querySelectorAll('article').forEach((a, i) => {
      const box = Array.from(a.children).find((k) => k.querySelector(':scope > img, :scope > [role=img]')) as SEl | undefined;
      if (!box) return;
      const t = cl(p0 * 1.3 - Math.min(i, 6) * 0.05), e = eo(t), puff = Math.sin(Math.PI * t);
      sxSet(box, 'transform-origin', '50% 100%');
      sxSet(box, 'transform', t >= 1 ? 'none' : `scale(${(0.94 + 0.06 * e + 0.015 * puff).toFixed(4)},${(0.84 + 0.16 * e + 0.035 * puff).toFixed(4)})`);
    });
  });

  // Archive photos: sepia fades to colour as they reach the middle of the screen.
  document.querySelectorAll<SEl>('[data-sepia]').forEach((im) => {
    const r = im.getBoundingClientRect(), t = span(docY(r.top + r.height / 2), 1, 0.35);
    sxSet(im, 'filter', t >= 1 ? 'none' : `sepia(${(0.9 * (1 - t)).toFixed(3)}) saturate(${(0.7 + 0.3 * t).toFixed(3)}) contrast(${(0.92 + 0.08 * t).toFixed(3)})`);
  });

  // Section headings fill with ink in reading direction; English headings also gain weight.
  document.querySelectorAll<SEl>('main h2').forEach((h) => {
    if (!h._ink) h._ink = getComputedStyle(h).color;
    const r = h.getBoundingClientRect(), t = span(docY(r.top + r.height / 2), 0.9, 0.55), e = eo(t);
    if (t >= 1) { ['background-image', '-webkit-background-clip', 'background-clip', 'color', 'font-weight'].forEach((k) => sxUnset(h, k)); return; }
    const a = (e * 130 - 30).toFixed(1), b = (e * 130).toFixed(1), C = h._ink;
    sxSet(h, 'background-image', `linear-gradient(${rtl ? 'to left' : 'to right'}, ${C} ${a}%, color-mix(in srgb, ${C} 28%, transparent) ${b}%)`);
    sxSet(h, '-webkit-background-clip', 'text');
    sxSet(h, 'background-clip', 'text');
    sxSet(h, 'color', 'transparent');
    if (en) sxSet(h, 'font-weight', String(Math.round((400 + 300 * e) / 10) * 10));
    else sxUnset(h, 'font-weight');
  });

  // Our story: the sticky year pill rolls to the chapter being read.
  const box = document.querySelector<SEl>('[data-years]');
  if (box) {
    const line = H * 0.55;
    let y: string | null = null;
    document.querySelectorAll('[data-chapter]').forEach((s) => { if (y === null || s.getBoundingClientRect().top < line) y = s.getAttribute('data-chapter'); });
    if (y && box._y !== y) {
      box._y = y;
      const yy: string = y;
      box.querySelectorAll<HTMLElement>('[data-reel] > span').forEach((col, i) => { const c = yy[i] || '0'; col.style.translate = `0 ${-(c === 'x' ? 10 : +c || 0)}em`; });
    }
  }
}

// --- component ---------------------------------------------------------------

export function Motion({ names }: { names: DoorNames }) {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const [door, setDoor] = useState<{ pri: string; sec: string; priLang: string; secLang: string; closed?: boolean } | null>(null);
  const doorRef = useRef<HTMLDivElement>(null);
  const flyRef = useRef<HTMLImageElement>(null);
  const ioRef = useRef<IntersectionObserver | null>(null);
  const seen = useRef(new WeakSet<Element>());
  const arrived = useRef<() => void>(() => {});
  const prev = useRef({ pathname, search });

  // Observe every not-yet-seen block in main and footer; `reset` starts a fresh observer (new page).
  const reveal = (reset: boolean) => {
    if (!motionOn() || !window.IntersectionObserver) return;
    if (reset || !ioRef.current) {
      ioRef.current?.disconnect();
      seen.current = new WeakSet();
      const io = new IntersectionObserver((es) => {
        if (io !== ioRef.current) return;
        const show: [VEl, DOMRectReadOnly][] = [];
        es.forEach((en) => {
          const el = en.target as VEl;
          if (!el.isConnected) return;
          if (en.isIntersecting) {
            if (el._vSilent) { el._vSilent = false; el._vOn = true; return; }
            if (!el._vOn) show.push([el, en.boundingClientRect]);
          } else {
            const a = el._vA, rb = en.rootBounds, r = en.boundingClientRect;
            if (a && a._show && a.playState !== 'finished') return;
            if (rb && r.bottom > rb.top - 40 && r.top < rb.bottom + 40) { if (el._vOn === undefined) el._vOn = true; return; }
            if (el._vOn !== false) { vHide(el); el._vOn = false; }
          }
        });
        const rtl = document.documentElement.dir === 'rtl';
        show.sort((a, b) => Math.round(a[1].top / 24) - Math.round(b[1].top / 24) || (rtl ? b[1].left - a[1].left : a[1].left - b[1].left));
        show.forEach(([el], i) => { el._vOn = true; vShow(el, 80 + Math.min(i, 10) * 70); });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
      ioRef.current = io;
    }
    const io = ioRef.current;
    ['main', 'body > footer, footer'].forEach((sel) => {
      const root = document.querySelector(sel);
      if (root) blocks(root).forEach((el) => { if (!seen.current.has(el)) { seen.current.add(el); io.observe(el); } });
    });
  };

  const placeInk = () => {
    const ink = document.querySelector<HTMLElement & { _on?: boolean; _key?: string }>('[data-ink]');
    if (!ink || !motionOn()) return;
    const a = ink.parentElement?.querySelector<HTMLElement>('a[aria-current="page"]');
    if (!a) { if (ink._on) { ink.style.transition = 'opacity 250ms ease'; ink.style.opacity = '0'; ink._on = false; } return; }
    const x = a.offsetLeft, w = a.offsetWidth, key = `${x}:${w}`;
    if (ink._on && ink._key === key) return;
    if (!ink._on) { ink.style.transition = 'none'; ink.style.width = '0px'; ink.style.transform = `translateX(${x + w / 2}px)`; ink.style.opacity = '1'; void ink.offsetWidth; }
    ink.style.transition = `transform 560ms ${W}, width 560ms ${W}, opacity 200ms ease`;
    ink.style.width = `${w}px`;
    ink.style.transform = `translateX(${x}px)`;
    ink._on = true;
    ink._key = key;
  };

  // Open the doors (after a navigation has landed, or on arrival from a language switch).
  const openDoors = () => {
    const ov = doorRef.current;
    const L = ov?.querySelector('[data-door="l"]'), R = ov?.querySelector('[data-door="r"]');
    if (!L || !R) { setDoor(null); doorsOpened(); return; }
    [[L, -1], [R, 1]].forEach(([d, k]) => (d as Element).animate([{ transform: 'none' }, { transform: `translateX(${(k as number) * 100}%)` }], { duration: OPEN, easing: W, fill: 'forwards' }));
    doorsOpened();
    reveal(true);
    setTimeout(placeInk, 180);
    setTimeout(() => setDoor(null), OPEN + 20);
  };

  // Mount: flags, global listeners, scroll scrub.
  useEffect(() => {
    if (!motionOn()) return;
    document.documentElement.setAttribute('data-motion', '');

    // Arriving from a language switch: the old tree is gone, so show closed doors and open them.
    try {
      const saved = sessionStorage.getItem(DOOR_KEY);
      if (saved) {
        sessionStorage.removeItem(DOOR_KEY);
        doorsBusy = true;
        setDoor({ ...JSON.parse(saved), closed: true });
        setTimeout(openDoors, 250);
      }
    } catch {}

    let lastTap: Element | null = null;
    let kneaded: (HTMLElement & { _kA?: Animation }) | null = null;
    const SQ = '1.07 0.86';
    const knead = (el: HTMLElement & { _kA?: Animation }, mode: 'down' | 'up' | 'full') => {
      el._kA?.cancel();
      if (mode === 'down') { kneaded = el; el._kA = el.animate([{ scale: '1 1' }, { scale: SQ }], { duration: 160, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'forwards' }); return; }
      kneaded = null;
      const full = mode === 'full';
      el._kA = el.animate([{ scale: full ? '1 1' : SQ }, ...(full ? [{ scale: SQ, offset: 0.2 }] : []), { scale: '0.95 1.07', offset: full ? 0.45 : 0.3 }, { scale: '1.03 0.97', offset: full ? 0.7 : 0.6 }, { scale: '1 1' }], { duration: full ? 700 : 560, easing: 'ease-out' });
    };
    const onDown = (e: PointerEvent) => {
      // A tap in a dialog (the zone picker) keeps the button that opened it as the fly-to-bag start.
      if (!(e.target as Element).closest?.('dialog')) lastTap = e.target as Element;
      const k = (e.target as Element).closest?.<HTMLElement>('[data-knead]');
      if (k && e.button === 0) knead(k, 'down');
    };
    const onUp = () => { if (kneaded) knead(kneaded, 'up'); };

    const onClick = (e: MouseEvent) => {
      const target = e.target as Element;
      // Keyboard activation of a kneadable button gets the whole squash.
      const k = e.detail === 0 && target.closest?.<HTMLElement>('[data-knead]');
      if (k) knead(k, 'full');
      const tab = target.closest?.('[data-tab]');
      tab?.querySelector('[data-tabicon]')?.animate([{ scale: 1 }, { scale: 0.78, offset: 0.3 }, { scale: 1.14, offset: 0.65 }, { scale: 1 }], { duration: 460, easing: 'ease-out' });

      // Doors on in-site links that change the page (query-only changes stay instant).
      const a = target.closest?.<HTMLAnchorElement>('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      const from = split(new URL(location.href)), to = split(url);
      if (from.path === to.path && from.locale === to.locale) return;
      e.preventDefault();
      go(url);
    };

    let queued: URL | null = null;
    const go = (url: URL) => {
      if (doorsBusy) {
        // Run the last link pressed meanwhile once the doors have fully opened.
        if (!queued) whenDoorsOpen(() => setTimeout(() => {
          const u = queued!, here = split(new URL(location.href)), to = split(u);
          queued = null;
          if (here.path !== to.path || here.locale !== to.locale) go(u);
        }, OPEN + 40));
        queued = url;
        return;
      }
      doorsBusy = true;
      const to = split(url);
      const n = destName(names, url);
      const other = to.locale === 'ar' ? 'en' : 'ar';
      const d = { pri: n[to.locale], sec: n[other], priLang: to.locale, secLang: other };
      setDoor(d);
      const href = url.pathname + url.search;
      const langSwitch = to.locale !== split(new URL(location.href)).locale;
      requestAnimationFrame(() => {
        const ov = doorRef.current;
        const L = ov?.querySelector('[data-door="l"]'), R = ov?.querySelector('[data-door="r"]');
        if (!L || !R) { doorsOpened(); setDoor(null); router.push(href); return; }
        [[L, -1], [R, 1]].forEach(([el, k]) => (el as Element).animate([{ transform: `translateX(${(k as number) * 100}%)` }, { transform: 'none' }], { duration: CLOSE, easing: W, fill: 'forwards' }));
        ov!.querySelectorAll<HTMLElement>('[data-dc]').forEach((el) => el.animate([{ opacity: 0, translate: '0 14px' }, { opacity: 1, translate: '0 0' }], { duration: 420, delay: CLOSE + 20 + +el.dataset.dc! * 90, easing: O, fill: 'both' }));
        setTimeout(() => {
          // A language switch remounts the whole page tree; the new one opens the doors.
          if (langSwitch) { try { sessionStorage.setItem(DOOR_KEY, JSON.stringify(d)); } catch {} }
          const landed = new Promise<void>((res) => { arrived.current = res; });
          const held = new Promise((res) => setTimeout(res, HOLD - CLOSE - 10));
          const timeout = new Promise((res) => setTimeout(res, 4000));
          router.push(href, { scroll: !langSwitch });
          Promise.race([Promise.all([landed, held]), timeout]).then(openDoors);
        }, CLOSE + 10);
      });
    };
    navImpl = (href) => go(new URL(href, location.href));

    // Fly the Venus mark from the tapped button to the bag, then bump the bag.
    const onAdd = () => {
      const fl = flyRef.current, src = lastTap;
      if (!fl || !src || !src.isConnected || document.querySelector('dialog[open][aria-labelledby="bag-title"]')) return;
      const tgt = Array.from(document.querySelectorAll<HTMLElement>('[data-bagtarget]')).find((x) => x.getClientRects().length && x.offsetParent !== null);
      if (!tgt) return;
      const P = (el: Element) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
      const anim = fl.animate(arcFrames(P(src.closest('button') || src), P(tgt), 34), { duration: 760, easing: 'cubic-bezier(.45,0,.35,1)' });
      anim.onfinish = () => {
        tgt.querySelector('svg')?.animate([{ rotate: '0deg' }, { rotate: '-12deg', offset: 0.25 }, { rotate: '9deg', offset: 0.55 }, { rotate: '0deg' }], { duration: 480, easing: 'ease-out' });
        tgt.querySelectorAll('[data-badge]').forEach((x) => x.animate([{ scale: 1 }, { scale: 1.5, offset: 0.35 }, { scale: 0.9, offset: 0.7 }, { scale: 1 }], { duration: 460, easing: 'ease-out' }));
      };
    };

    // Number ticks: quantities and badges roll up or down when they change.
    const mo = new MutationObserver((ms) => {
      if (doorsBusy) return;
      const done = new Set<Element>();
      ms.forEach((m) => {
        const n = m.target.nodeType === 3 ? m.target.parentElement : (m.target as Element);
        const el = n?.closest?.('[aria-live="polite"], [data-badge]') as (HTMLElement & { _tv?: number }) | null;
        if (!el || done.has(el)) return;
        done.add(el);
        const v = parseFloat(el.textContent || '');
        const o = el._tv !== undefined ? el._tv : m.type === 'characterData' ? parseFloat(m.oldValue || '') : NaN;
        el._tv = v;
        if (isNaN(v) || isNaN(o) || v === o) return;
        el.animate([{ translate: `0 ${v > o ? '.6em' : '-.6em'}`, opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 280, easing: O });
      });
    });
    mo.observe(document.body, { subtree: true, characterData: true, characterDataOldValue: true, childList: true });

    // New content (search results, storage-backed pages) joins the reveal observer.
    let rt = 0;
    const mainMo = new MutationObserver(() => { clearTimeout(rt); rt = window.setTimeout(() => !doorsBusy && reveal(false), 150); });
    const main = document.querySelector('main');
    if (main) mainMo.observe(main, { childList: true, subtree: true });

    let raf = 0;
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; scrub(); }); };
    const onResize = () => { onScroll(); placeInk(); };

    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('pointerup', onUp, true);
    document.addEventListener('pointercancel', onUp, true);
    document.addEventListener('click', onClick, true);
    window.addEventListener('venus:add', onAdd);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    document.fonts?.ready.then(onResize);
    if (!doorsBusy) reveal(true);
    onScroll();
    placeInk();

    return () => {
      navImpl = null;
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('pointerup', onUp, true);
      document.removeEventListener('pointercancel', onUp, true);
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('venus:add', onAdd);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      mo.disconnect();
      mainMo.disconnect();
      ioRef.current?.disconnect();
      ioRef.current = null;
    };
    // Mount once; `names` is static per locale and the layout remounts on a language switch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Route changes: let a pending door finish, otherwise reveal the new page; query changes reflow the grid.
  useEffect(() => {
    const p = prev.current;
    prev.current = { pathname, search };
    if (p.pathname === pathname && p.search === search) return;
    if (!motionOn()) return;
    if (p.pathname !== pathname) {
      if (doorsBusy) arrived.current();
      else { reveal(true); placeInk(); }
    } else if (pathname.endsWith('/menu')) {
      reflowGrid();
    }
    requestAnimationFrame(scrub);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, search]);

  return (
    <>
      <img ref={flyRef} src="/brand/venus-mark-crust.svg" alt="" aria-hidden className={styles.fly} />
      {door ? (
        <div ref={doorRef} role="presentation" className={`${styles.doors} ${door.closed ? styles.closed : ''}`}>
          {(['l', 'r'] as const).map((side) => (
            <div key={side} data-door={side} className={`${styles.door} ${styles[side]}`}>
              <div className={styles.doorInner}>
                <img data-dc="0" src="/brand/venus-mark-flour-on-crust.svg" alt="" className={styles.mark} />
                <span data-dc="1" lang={door.priLang} className={`${styles.pri} ${styles[door.priLang]}`}>{door.pri}</span>
                <span data-dc="2" lang={door.secLang} className={`${styles.sec} ${styles[door.secLang]}`}>{door.sec}</span>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </>
  );
}
