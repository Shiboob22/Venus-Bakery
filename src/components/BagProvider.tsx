'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Fulfil } from '@/lib/order';

/** Bag lines keyed by productId, or `bundle-*` / `gift-*`. */
export type Bag = Record<string, number>;
/** A delivery zone key from catalog.zones, or pickup. */
export type Zone = string;
export type Order = {
  /** no: the order number from the server (orders saved before the backend have none). */
  id: string; no?: number; at: string; bag: Bag; fulfil: Fulfil; area: string; day: number; eidDate: string; slot: number; sub: number;
};

type BagApi = {
  bag: Bag; count: number; qty: (key: string) => number;
  /** Adds to the bag. The first add with no zone chosen opens the zone picker instead and returns false. */
  add: (key: string, delta: number, onAdded?: () => void) => boolean;
  open: boolean; setOpen: (open: boolean) => void;
  zone: Zone | null; zoneOpen: boolean; openZone: () => void; closeZone: () => void; confirmZone: (z: Zone) => void;
  fulfil: Fulfil; setFulfil: (f: Fulfil) => void;
  orders: Order[]; place: (o: Order) => void;
  favs: Record<string, boolean>; toggleFav: (id: string) => void;
  /** True once browser storage has been read. */
  ready: boolean;
};

const KEY = 'venus-bag-v1';
const ZONE_KEY = 'venus-zone-v1';
const ORDERS_KEY = 'venus-orders-v1';
const FAVS_KEY = 'venus-favs-v1';
const BagContext = createContext<BagApi | null>(null);

function load<T>(key: string, fallback: T): T {
  try {
    const v = JSON.parse(localStorage.getItem(key) || 'null');
    return v && typeof v === typeof fallback ? v : fallback;
  } catch {
    return fallback; // corrupt or blocked storage: start fresh
  }
}
function save(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

export function BagProvider({ children }: { children: React.ReactNode }) {
  const [bag, setBag] = useState<Bag>({});
  const [open, setOpen] = useState(false);
  const [zone, setZone] = useState<Zone | null>(null);
  const [zoneOpen, setZoneOpen] = useState(false);
  const [pending, setPending] = useState<{ key: string; n: number; onAdded?: () => void } | null>(null);
  const [fulfil, setFulfil] = useState<Fulfil>('delivery');
  const [orders, setOrders] = useState<Order[]>([]);
  const [ready, setReady] = useState(false);
  const [favs, setFavs] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setBag(load<Bag>(KEY, {}));
    const z = load<string>(ZONE_KEY, '');
    if (z) { setZone(z); setFulfil(z === 'pickup' ? 'pickup' : 'delivery'); }
    const o = load<Order[]>(ORDERS_KEY, []);
    setOrders(Array.isArray(o) ? o : []);
    setFavs(load<Record<string, boolean>>(FAVS_KEY, {}));
    setReady(true);
  }, []);

  const change = useCallback((key: string, delta: number) => {
    setBag((prev) => {
      const next = { ...prev };
      const q = (next[key] || 0) + delta;
      if (q > 0) next[key] = q;
      else delete next[key];
      save(KEY, next);
      return next;
    });
    // The motion layer flies the mark to the bag.
    if (delta > 0) window.dispatchEvent(new Event('venus:add'));
  }, []);

  const add = useCallback((key: string, delta: number, onAdded?: () => void) => {
    if (delta > 0 && !zone) {
      setPending({ key, n: delta, onAdded });
      setZoneOpen(true);
      return false;
    }
    change(key, delta);
    onAdded?.();
    return true;
  }, [zone, change]);

  const confirmZone = useCallback((z: Zone) => {
    setZone(z);
    save(ZONE_KEY, z);
    setFulfil(z === 'pickup' ? 'pickup' : 'delivery');
    setZoneOpen(false);
    if (pending) { change(pending.key, pending.n); pending.onAdded?.(); }
    setPending(null);
  }, [pending, change]);

  const place = useCallback((o: Order) => {
    setOrders((prev) => { const next = [o, ...prev]; save(ORDERS_KEY, next); return next; });
    setBag({});
    save(KEY, {});
  }, []);

  const toggleFav = useCallback((id: string) => {
    setFavs((prev) => { const next = { ...prev }; if (next[id]) delete next[id]; else next[id] = true; save(FAVS_KEY, next); return next; });
  }, []);

  const api = useMemo<BagApi>(() => ({
    bag,
    count: Object.values(bag).reduce((a, b) => a + b, 0),
    qty: (key) => bag[key] || 0,
    add, open, setOpen,
    zone, zoneOpen, openZone: () => { setPending(null); setZoneOpen(true); }, closeZone: () => { setPending(null); setZoneOpen(false); }, confirmZone,
    fulfil, setFulfil,
    orders, place, ready, favs, toggleFav,
  }), [bag, add, open, zone, zoneOpen, confirmZone, fulfil, orders, place, ready, favs, toggleFav]);

  return <BagContext.Provider value={api}>{children}</BagContext.Provider>;
}

export function useBag(): BagApi {
  const ctx = useContext(BagContext);
  if (!ctx) throw new Error('useBag must be used inside <BagProvider>');
  return ctx;
}
