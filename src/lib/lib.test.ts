// Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isolate, money, needleAngle, searchKey, tabAfterKey } from './format.ts';
import { buildFamilies, stackFamilies, pickVariant, flavours } from './variants.ts';
import catalog from '../data/catalog.json' with { type: 'json' };

test('money formats per locale', () => {
  assert.equal(money(17.5, 'en'), 'EGP 17.50');
  assert.equal(money(40, 'ar'), '40 ج.م');
});

test('isolate wraps placeholders, deeply', () => {
  assert.deepEqual(isolate({ a: 'Call [phone]', b: ['[x]'] }), { a: 'Call \u2068[phone]\u2069', b: ['\u2068[x]\u2069'] });
});

test('needle angle clamps 0–5 kg', () => {
  assert.equal(needleAngle(0), '-150.0deg');
  assert.equal(needleAngle(0.25), '-135.0deg');
  assert.equal(needleAngle(9), '150.0deg');
});

const fams = buildFamilies(catalog.products);
const familyOf = Object.fromEntries(fams.flatMap((f) => f.variants.map((v) => [v.id, f])));

test('donuts family merges topped and stuffed', () => {
  const donuts = familyOf['donuts-nutella'];
  assert.equal(donuts, familyOf['stuffed-donuts-classic']);
  assert.ok(donuts.hasFill);
  assert.equal(flavours(donuts).length, 5); // Nutella, Lotus, Caramel, White Chocolate, Classic
  const nutella = donuts.variants.find((v) => v.id === 'donuts-nutella')!;
  assert.equal(pickVariant(donuts, nutella, { stuffed: true })?.id, 'stuffed-donuts-nutella');
  const classic = donuts.variants.find((v) => v.id === 'stuffed-donuts-classic')!;
  assert.equal(pickVariant(donuts, classic, { stuffed: false }), undefined); // no topped classic
  assert.equal(pickVariant(donuts, classic, { en: 'Lotus' })?.id, 'stuffed-donuts-lotus');
});

test('stacking keeps one card per family', () => {
  const stacked = stackFamilies(catalog.products, familyOf);
  assert.equal(stacked.filter((p) => familyOf[p.id] === familyOf['rusks-plain']).length, 1);
  assert.ok(stacked.some((p) => p.id === 'fino'));
});

import { checkoutErrors, parseOrder, subtotal } from './order.ts';

test('checkout validation', () => {
  const ok = { name: 'Mona', phone: '010 1234 5678', email: 'mona@example.com', area: 'a', street: '41 St', flat: '3' };
  assert.deepEqual(checkoutErrors(ok, 'delivery'), {});
  assert.equal(checkoutErrors({ ...ok, phone: '0101234567' }, 'delivery').phone, 'errPhoneFmt');
  assert.equal(checkoutErrors({ ...ok, phone: '+20 10 1234 5678' }, 'delivery').phone, undefined);
  assert.equal(checkoutErrors({ ...ok, phone: '00201012345678' }, 'delivery').phone, undefined);
  assert.equal(checkoutErrors({ ...ok, phone: '+20 1234' }, 'delivery').phone, 'errPhoneFmt');
  assert.equal(checkoutErrors({ ...ok, phone: ' ' }, 'delivery').phone, 'errPhone');
  assert.equal(checkoutErrors({ ...ok, email: '' }, 'delivery').email, 'errEmail');
  assert.equal(checkoutErrors({ ...ok, email: 'mona@x' }, 'delivery').email, 'errEmailFmt');
  // Pickup needs no address.
  assert.deepEqual(checkoutErrors({ ...ok, area: '', street: '', flat: '' }, 'pickup'), {});
  assert.deepEqual(Object.keys(checkoutErrors({ ...ok, area: '', street: ' ', flat: '' }, 'delivery')).sort(), ['area', 'flat', 'street']);
});

test('subtotal skips unpriced lines', () => {
  const prices: Record<string, number> = { fino: 17.5 };
  assert.equal(subtotal({ fino: 2, 'bundle-b1': 1 }, (k) => prices[k]), 35);
});

import { arcFrames, crustColor, needleFrames } from './motion.ts';

test('motion helpers', () => {
  assert.equal(crustColor(0), 'rgb(242,201,168)');
  assert.equal(crustColor(0.6), 'rgb(227,135,75)');
  assert.equal(crustColor(1), 'rgb(110,58,31)');
  const f = arcFrames({ x: 0, y: 500 }, { x: 400, y: 20 }, 34);
  assert.equal(f[0].transform, 'translate(-17px, 483px) scale(0.6)');
  assert.equal(f.at(-1)!.transform, 'translate(383px, 3px) scale(0.35)');
  assert.equal(f.at(-1)!.opacity, 0);
  const n = needleFrames(-150, -90);
  assert.equal(n[1].rotate, '-72deg'); // overshoots past -90 by 30% of the 60° swing
  assert.equal(n.at(-1)!.rotate, '-90deg');
});

test('searchKey folds Arabic spelling variants', () => {
  assert.ok(searchKey('إكلير – شوكولاتة').includes(searchKey('اكلير شوكولاته').split(' ')[0]));
  assert.equal(searchKey('أم علي'), searchKey('ام علي'));
  assert.equal(searchKey('Éclair'), 'éclair');
});

test('tabAfterKey wraps arrows, flips them in RTL and handles Home/End', () => {
  assert.equal(tabAfterKey('ArrowRight', 0, 2, false), 1);
  assert.equal(tabAfterKey('ArrowRight', 1, 2, false), 0);
  assert.equal(tabAfterKey('ArrowLeft', 0, 2, false), 1);
  assert.equal(tabAfterKey('ArrowLeft', 0, 3, true), 1);
  assert.equal(tabAfterKey('ArrowRight', 0, 3, true), 2);
  assert.equal(tabAfterKey('Home', 2, 3, false), 0);
  assert.equal(tabAfterKey('End', 0, 3, true), 2);
  assert.equal(tabAfterKey('Enter', 0, 3, false), null);
});

test('parseOrder checks posted orders and recomputes the subtotal', () => {
  const c = { priceOf: (k: string) => ({ fino: 17.5, kaiser: 10 } as Record<string, number>)[k], validKey: (k: string) => ['fino', 'kaiser', 'gift-g1'].includes(k), zones: { a: 'A' }, slots: 6 };
  const ok = {
    name: 'Mona', phone: '+20 10 1234 5678', email: 'mona@example.com', area: 'a', street: '41 St', flat: '3', landmark: '', notes: '',
    fulfil: 'delivery', day: 0, eidDate: '', slot: 2, bag: { fino: 2, 'gift-g1': 1 }, locale: 'en', sub: 1,
  };
  const r = parseOrder(ok, c)!;
  assert.equal(r.sub, 35);
  assert.equal(r.order.phone, '01012345678');
  assert.equal(parseOrder({ ...ok, bag: { cake: 1 } }, c), null);
  assert.equal(parseOrder({ ...ok, bag: { fino: 0 } }, c), null);
  assert.equal(parseOrder({ ...ok, bag: { fino: 1.5 } }, c), null);
  assert.equal(parseOrder({ ...ok, bag: {} }, c), null);
  assert.equal(parseOrder({ ...ok, slot: 6 }, c), null);
  assert.equal(parseOrder({ ...ok, area: 'zz' }, c), null);
  assert.equal(parseOrder({ ...ok, email: 'nope' }, c), null);
  assert.equal(parseOrder({ ...ok, name: 'x'.repeat(101) }, c), null);
  assert.equal(parseOrder({ ...ok, locale: 'fr' }, c), null);
  assert.equal(parseOrder('x', c), null);
  const p = parseOrder({ ...ok, fulfil: 'pickup', area: 'zz' }, c)!;
  assert.deepEqual([p.order.area, p.order.street], ['', '']);
});
