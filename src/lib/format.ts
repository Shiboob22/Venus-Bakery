import type { Locale } from '@/i18n/routing';

const FSI = '\u2068';
const PDI = '\u2069';

/** Wrap every [bracketed placeholder] in Unicode isolates so it reads correctly inside RTL text. */
export function isolate<T>(value: T): T {
  if (typeof value === 'string') return value.replace(/\[[^\]]*\]/g, (m) => FSI + m + PDI) as T;
  if (Array.isArray(value)) return value.map(isolate) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, isolate(v)])) as T;
  }
  return value;
}

export function money(n: number, locale: Locale): string {
  const v = Number.isInteger(n) ? String(n) : n.toFixed(2);
  return locale === 'ar' ? `${v} ج.م` : `EGP ${v}`;
}

/** Scale-dial needle angle: 0–5 kg maps to -150°…150°. */
/** Search key: lowercase, with Arabic alef/hamza, taa marbuta and alef maqsura forms folded and diacritics and tatweel removed. */
export function searchKey(s: string): string {
  return s.toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
}

export function needleAngle(kg: number): string {
  return `${(-150 + (Math.min(5, Math.max(0, kg)) / 5) * 300).toFixed(1)}deg`;
}
