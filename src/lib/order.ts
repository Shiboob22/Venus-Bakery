export type Fulfil = 'delivery' | 'pickup';
export type Form = { name: string; phone: string; area: string; street: string; flat: string };
export type FieldErr = 'errName' | 'errPhone' | 'errPhoneFmt' | 'errArea' | 'errStreet' | 'errFlat';

/** Message key per invalid field (empty object = valid). Egyptian mobile: 11 digits starting 01, with or without the +20 / 0020 country code. */
export function checkoutErrors(f: Form, fulfil: Fulfil): Partial<Record<keyof Form, FieldErr>> {
  const e: Partial<Record<keyof Form, FieldErr>> = {};
  const digits = f.phone.replace(/\D/g, '').replace(/^(00)?20(?=1\d{9}$)/, '0');
  if (!f.name.trim()) e.name = 'errName';
  if (!digits) e.phone = 'errPhone';
  else if (!/^01\d{9}$/.test(digits)) e.phone = 'errPhoneFmt';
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
