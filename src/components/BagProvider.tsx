'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

/** Bag lines keyed by productId, `productId:size` for kilo items, or `bundle-*` / `gift-*`. */
export type Bag = Record<string, number>;

type BagApi = {
  bag: Bag; count: number; qty: (key: string) => number; add: (key: string, delta: number) => void;
  /** Whether the bag drawer is open. */
  open: boolean; setOpen: (open: boolean) => void;
};

const KEY = 'venus-bag-v1';
const BagContext = createContext<BagApi | null>(null);

export function BagProvider({ children }: { children: React.ReactNode }) {
  const [bag, setBag] = useState<Bag>({});
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
      if (saved && typeof saved === 'object') setBag(saved);
    } catch {
      // Ignore a corrupt or blocked store; the bag starts empty.
    }
  }, []);

  const add = useCallback((key: string, delta: number) => {
    setBag((prev) => {
      const next = { ...prev };
      const q = (next[key] || 0) + delta;
      if (q > 0) next[key] = q;
      else delete next[key];
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  const api = useMemo<BagApi>(() => ({
    bag,
    count: Object.values(bag).reduce((a, b) => a + b, 0),
    qty: (key) => bag[key] || 0,
    add,
    open,
    setOpen,
  }), [bag, add, open]);

  return <BagContext.Provider value={api}>{children}</BagContext.Provider>;
}

export function useBag(): BagApi {
  const ctx = useContext(BagContext);
  if (!ctx) throw new Error('useBag must be used inside <BagProvider>');
  return ctx;
}
