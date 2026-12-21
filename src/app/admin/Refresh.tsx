'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/** Reloads the order list every 30 seconds while the tab is visible, so a tablet in the store stays current. */
export function Refresh() {
  const router = useRouter();
  useEffect(() => {
    const id = setInterval(() => { if (!document.hidden) router.refresh(); }, 30_000);
    return () => clearInterval(id);
  }, [router]);
  return null;
}
