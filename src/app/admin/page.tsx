import catalog from '@/data/catalog.json';
import en from '../../../messages/en.json';
import { STATUSES, recentOrders, type Status } from '@/lib/db';
import { money } from '@/lib/format';
import { orderNo } from '@/lib/order';
import { authed } from './auth';
import { login, logout, updateStatus } from './actions';
import { Refresh } from './Refresh';
import s from './admin.module.css';

// Always per request: orders and the sign-in cookie change.
export const dynamic = 'force-dynamic';

const LABEL: Record<Status, string> = { new: 'New', preparing: 'Preparing', out: 'Out / ready', delivered: 'Delivered', cancelled: 'Cancelled' };
const names = Object.fromEntries(catalog.products.map((p) => [p.id, p.en]));
const zones = catalog.zones as Record<string, string>;
const time = (d: string) => new Date(d).toLocaleString('en-GB', { timeZone: 'Africa/Cairo', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

/** The store's orders page: one shared password (ADMIN_PASSWORD), newest orders first. */
export default async function AdminPage({ searchParams }: PageProps<'/admin'>) {
  if (!process.env.ADMIN_PASSWORD) return <main className={s.page}><p>Set ADMIN_PASSWORD in the Vercel project settings, then redeploy.</p></main>;
  if (!(await authed())) {
    const { e } = await searchParams;
    return (
      <main className={s.page}>
        <form action={login} className={s.login}>
          <h1>Venus orders</h1>
          <label htmlFor="pw">Password</label>
          <input id="pw" name="password" type="password" autoComplete="current-password" required autoFocus aria-invalid={e ? true : undefined} aria-describedby={e ? 'pw-err' : undefined} />
          {e ? <p id="pw-err" role="alert" className={s.err}>Wrong password.</p> : null}
          <button type="submit">Sign in</button>
        </form>
      </main>
    );
  }

  const orders = await recentOrders();
  const open = orders.filter((o) => o.status === 'new' || o.status === 'preparing' || o.status === 'out').length;
  return (
    <main className={s.page}>
      <Refresh />
      <header className={s.head}>
        <h1>Orders <span className={s.count}>{open} open</span></h1>
        <form action={logout}><button type="submit" className={s.quiet}>Sign out</button></form>
      </header>
      {!orders.length ? <p>No orders yet. New orders appear here within 30 seconds.</p> : null}
      <ul className={s.list}>
        {orders.map((o) => (
          <li key={o.no} className={s.card} data-status={o.status}>
            <div className={s.top}>
              <strong className={s.no}>{orderNo(o.no)}</strong>
              <span className={s.badge}>{LABEL[o.status]}</span>
              <span className={s.muted}>{time(o.created_at)}</span>
            </div>
            <p className={s.who}><strong><bdi>{o.name}</bdi></strong> · <a href={`tel:${o.phone}`}>{o.phone}</a> · <a href={`mailto:${o.email}`}>{o.email}</a></p>
            <p>
              <strong>{o.fulfil === 'delivery' ? 'Delivery' : 'Pickup'}</strong>
              {o.fulfil === 'delivery' ? <> to {zones[o.area] ?? o.area}: <bdi>{o.street}</bdi>, <bdi>{o.flat}</bdi>{o.landmark ? <> (<bdi>{o.landmark}</bdi>)</> : null}</> : null}
              {' · '}{o.day === 2 ? `Eid ${o.eidDate || ''}` : en.days[o.day]}, {catalog.slots[o.slot]}
            </p>
            <ul className={s.items}>
              {Object.entries(o.bag).map(([k, n]) => <li key={k}>{n} × {names[k] ?? (k.startsWith('gift-') ? 'Gift box' : 'Bundle')}</li>)}
            </ul>
            {o.notes ? <p className={s.notes}>Note: <bdi>{o.notes}</bdi></p> : null}
            <p><strong>{money(o.sub, 'en')}</strong> · cash{o.fulfil === 'delivery' ? ' + delivery fee' : ''}</p>
            <form action={updateStatus} className={s.actions} aria-label={`Status of ${orderNo(o.no)}`}>
              <input type="hidden" name="no" value={o.no} />
              {STATUSES.map((st) => (
                <button key={st} type="submit" name="status" value={st} aria-pressed={o.status === st}>{LABEL[st]}</button>
              ))}
            </form>
          </li>
        ))}
      </ul>
    </main>
  );
}
