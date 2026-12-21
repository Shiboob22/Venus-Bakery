import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Venus orders', robots: { index: false, follow: false } };

/** Separate root layout: the store's orders page has no site header, intro or language routing. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: '#F5EEE3', color: '#2B1D14', fontFamily: 'system-ui, sans-serif' }}>{children}</body>
    </html>
  );
}
