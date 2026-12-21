export type Fulfil = 'delivery' | 'pickup';
export type Form = { name: string; phone: string; email: string; area: string; street: string; flat: string };
export type FieldErr = 'errName' | 'errPhone' | 'errPhoneFmt' | 'errEmail' | 'errEmailFmt' | 'errArea' | 'errStreet' | 'errFlat';

/** Local form of an Egyptian mobile: digits only, +20 / 0020 replaced by 0. */
export const phoneDigits = (s: string) => s.replace(/\D/g, '').replace(/^(00)?20(?=1\d{9}$)/, '0');

/** Message key per invalid field (empty object = valid). Egyptian mobile: 11 digits starting 01, with or without the +20 / 0020 country code. */
export function checkoutErrors(f: Form, fulfil: Fulfil): Partial<Record<keyof Form, FieldErr>> {
  const e: Partial<Record<keyof Form, FieldErr>> = {};
  const digits = phoneDigits(f.phone);
  if (!f.name.trim()) e.name = 'errName';
  if (!digits) e.phone = 'errPhone';
  else if (!/^01\d{9}$/.test(digits)) e.phone = 'errPhoneFmt';
  if (!f.email.trim()) e.email = 'errEmail';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = 'errEmailFmt';
  if (fulfil === 'delivery') {
    if (!f.area) e.area = 'errArea';
    if (!f.street.trim()) e.street = 'errStreet';
    if (!f.flat.trim()) e.flat = 'errFlat';
  }
  return e;
}

/** Sum of priced lines; bundles and gift boxes have no price yet and count as 0. */
export function subtotal(bag: Record<string, number>, priceOf: (key: string) => number | undefined): number {
  return Object.entries(bag).reduce((a, [k, n]) => a + (priceOf(k) ?? 0) * n, 0);
}

/** Display form of an order number. */
export const orderNo = (n: number) => `V-${n}`;

export type OrderIn = Form & {
  landmark: string; notes: string; fulfil: Fulfil; day: number; eidDate: string; slot: number;
  bag: Record<string, number>; locale: 'en' | 'ar';
};
type Catalog = { priceOf: (key: string) => number | undefined; validKey: (key: string) => boolean; zones: Record<string, string>; slots: number };

/**
 * Server-side check of an order posted by the browser (a trust boundary): every field typed and bounded,
 * the bag limited to real catalog lines, and the subtotal recomputed from catalog prices.
 */
export function parseOrder(x: unknown, c: Catalog): { order: OrderIn; sub: number } | null {
  if (!x || typeof x !== 'object') return null;
  const o = x as Record<string, unknown>;
  const str = (k: string, max: number) => (typeof o[k] === 'string' && (o[k] as string).length <= max ? (o[k] as string).trim() : null);
  const int = (k: string, lo: number, hi: number) => (Number.isInteger(o[k]) && (o[k] as number) >= lo && (o[k] as number) <= hi ? (o[k] as number) : null);
  const name = str('name', 100), phone = str('phone', 30), email = str('email', 200), area = str('area', 40), street = str('street', 200),
    flat = str('flat', 100), landmark = str('landmark', 200), notes = str('notes', 1000), eidDate = str('eidDate', 20);
  const day = int('day', 0, 2), slot = int('slot', 0, c.slots - 1);
  const fulfil = o.fulfil === 'delivery' || o.fulfil === 'pickup' ? o.fulfil : null;
  const locale = o.locale === 'en' || o.locale === 'ar' ? o.locale : null;
  if ([name, phone, email, area, street, flat, landmark, notes, eidDate, day, slot, fulfil, locale].includes(null)) return null;
  const bag = o.bag;
  if (!bag || typeof bag !== 'object' || Array.isArray(bag)) return null;
  const lines = Object.entries(bag as Record<string, unknown>);
  if (!lines.length || lines.length > 60 || lines.some(([k, n]) => !c.validKey(k) || !Number.isInteger(n) || (n as number) < 1 || (n as number) > 99)) return null;
  const order: OrderIn = {
    name: name!, phone: phoneDigits(phone!), email: email!,
    // Pickup orders keep no address, even if the form had one before switching.
    ...(fulfil === 'delivery' ? { area: area!, street: street!, flat: flat!, landmark: landmark! } : { area: '', street: '', flat: '', landmark: '' }),
    notes: notes!, fulfil: fulfil!, day: day!, eidDate: day === 2 ? eidDate! : '', slot: slot!,
    bag: bag as Record<string, number>, locale: locale!,
  };
  if (Object.keys(checkoutErrors(order, order.fulfil)).length || (order.fulfil === 'delivery' && !c.zones[order.area])) return null;
  return { order, sub: subtotal(order.bag, c.priceOf) };
}
