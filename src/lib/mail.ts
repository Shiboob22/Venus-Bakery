import nodemailer from 'nodemailer';
import catalog from '@/data/catalog.json';
import en from '../../messages/en.json';
import ar from '../../messages/ar.json';
import { orderNo, type OrderIn } from './order';
import { money } from './format';

const M = { en, ar };
const names = Object.fromEntries(catalog.products.map((p) => [p.id, p])) as Record<string, { en: string; ar: string }>;

/** Plain-text order summary in the order's language (plain text, so nothing the customer typed can inject markup). */
export function orderText(o: OrderIn, no: number, sub: number, locale: 'en' | 'ar' = o.locale): string {
  const t = M[locale];
  const line = (k: string) => names[k]?.[locale] ?? (k.startsWith('gift-') ? t.giftLine : t.bundleLine);
  const when = `${o.day === 2 ? o.eidDate || t.eidDate : t.days[o.day]}${locale === 'ar' ? '، ' : ', '}${catalog.slots[o.slot]}`;
  const where = o.fulfil === 'delivery'
    ? `${t.cfDelivery} ${(catalog.zones as Record<string, string>)[o.area] ?? o.area}: ${o.street}, ${o.flat}${o.landmark ? `, ${o.landmark}` : ''}`
    : t.cfPickup;
  return [
    `${t.cfNumber}: ${orderNo(no)}`,
    `${o.name} · ${o.phone} · ${o.email}`,
    where,
    when,
    '',
    ...Object.entries(o.bag).map(([k, n]) => `${line(k)} × ${n}`),
    '',
    `${t.total}: ${sub ? money(sub, locale) : t.price}`,
    t.payCash,
    ...(o.notes ? ['', `${t.coNotes}: ${o.notes}`] : []),
  ].join('\n');
}

/**
 * Sends the customer's confirmation and the bakery's alert through Gmail.
 * shortcut: Gmail SMTP with an app password (about 500 emails a day) because there is no domain yet; move to Resend once there is one.
 */
export async function sendOrderMails(o: OrderIn, no: number, sub: number) {
  const user = process.env.GMAIL_USER, pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) { console.warn('GMAIL_USER / GMAIL_APP_PASSWORD not set: order emails skipped'); return; }
  const mail = nodemailer.createTransport({ service: 'gmail', auth: { user, pass } });
  const from = `Venus Bakery <${user}>`;
  const t = M[o.locale];
  const results = await Promise.allSettled([
    mail.sendMail({ from, to: o.email, subject: `${t.mailSubject} ${orderNo(no)}`, text: `${t.mailHello} ${o.name},\n\n${t.mailIntro}\n\n${orderText(o, no, sub)}\n\n${t.mailBye}` }),
    mail.sendMail({ from, to: process.env.BAKERY_EMAIL || user, replyTo: o.email, subject: `New order ${orderNo(no)} · ${o.fulfil}`, text: orderText(o, no, sub, 'en') }),
  ]);
  results.forEach((r) => r.status === 'rejected' && console.error('order email failed', no, r.reason));
}
