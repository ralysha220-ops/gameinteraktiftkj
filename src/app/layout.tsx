import type { Metadata } from 'next';
import './globals.css';
import { AppNavbar } from '@/components/layout/AppNavbar';

export const metadata: Metadata = {
  title: 'NETWORK DETECTIVE — The Digital City Adventure',
  description:
    'Game edukasi petualangan jaringan komputer & Intelligent Learning Analytics untuk siswa SMK TJKT.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="city-grid-bg min-h-screen antialiased">
        <AppNavbar />
        <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
