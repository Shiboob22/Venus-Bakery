import { after } from 'next/server';
import catalog from '@/data/catalog.json';
import { priceOf, productById } from '@/data/catalog';
import { parseOrder } from '@/lib/order';
import { insertOrder } from '@/lib/db';
import { sendOrderMails } from '@/lib/mail';

const extras = new Set([...catalog.bundles.map((b) => `bundle-${b}`), ...catalog.gifts.map((g) => `gift-${g}`)]);
const validKey = (k: string) => (!!productById[k] && !productById[k].soldOut) || extras.has(k);

/** Places an order: checks it, saves it in Neon, then emails the customer and the bakery after responding. */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = parseOrder(body, { priceOf, validKey, zones: catalog.zones, slots: catalog.slots.length });
  if (!parsed) return Response.json({ error: 'invalid' }, { status: 400 });
  try {
    const no = await insertOrder(parsed.order, parsed.sub);
    // Best effort: the order is already saved and shows on /admin even if an email fails.
    after(() => sendOrderMails(parsed.order, no, parsed.sub));
    return Response.json({ no, sub: parsed.sub });
  } catch (e) {
    console.error('order insert failed', e);
    return Response.json({ error: 'server' }, { status: 500 });
  }
}
