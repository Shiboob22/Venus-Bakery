import { neon } from '@neondatabase/serverless';
import type { OrderIn } from './order';

// Server only: DATABASE_URL comes from the Neon integration on Vercel.
const sql = neon(process.env.DATABASE_URL ?? 'postgres://missing');

export const STATUSES = ['new', 'preparing', 'out', 'delivered', 'cancelled'] as const;
export type Status = (typeof STATUSES)[number];
export type OrderRow = OrderIn & { no: number; created_at: string; status: Status; sub: number };

// shortcut: the schema is created on first use, no migration tool; move to migrations when it starts changing.
let ready: Promise<unknown> | null = null;
const schema = () => (ready ??= (async () => {
  await sql`create sequence if not exists orders_no_seq start 1001`;
  await sql`create table if not exists orders (
    no integer primary key default nextval('orders_no_seq'),
    created_at timestamptz not null default now(),
    status text not null default 'new',
    locale text not null, name text not null, phone text not null, email text not null,
    fulfil text not null, area text not null, street text not null, flat text not null, landmark text not null,
    notes text not null, day integer not null, eid_date text not null, slot integer not null,
    bag jsonb not null, sub numeric not null
  )`;
})().catch((e) => { ready = null; throw e; }));

/** Saves an order and returns its number. */
export async function insertOrder(o: OrderIn, sub: number): Promise<number> {
  await schema();
  const [r] = await sql`insert into orders (locale, name, phone, email, fulfil, area, street, flat, landmark, notes, day, eid_date, slot, bag, sub)
    values (${o.locale}, ${o.name}, ${o.phone}, ${o.email}, ${o.fulfil}, ${o.area}, ${o.street}, ${o.flat}, ${o.landmark}, ${o.notes},
      ${o.day}, ${o.eidDate}, ${o.slot}, ${JSON.stringify(o.bag)}, ${sub})
    returning no`;
  return r.no as number;
}

export async function recentOrders(): Promise<OrderRow[]> {
  await schema();
  const rows = await sql`select *, eid_date as "eidDate", sub::float as sub from orders order by no desc limit 200`;
  return rows as OrderRow[];
}

export async function setStatus(no: number, status: Status) {
  await schema();
  await sql`update orders set status = ${status} where no = ${no}`;
}
