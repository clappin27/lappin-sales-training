import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = { title: 'Sales Training', robots: { index: false, follow: false } };
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="top">
          <Link href="/" className="brand">Sales Training</Link>
          <nav><Link href="/calls">Calls</Link><Link href="/insights">What we learned</Link></nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
