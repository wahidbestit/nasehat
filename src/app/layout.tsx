import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
});

export const metadata: Metadata = {
  title: 'SISTEM SKPI — Politeknik PGRI Banten',
  description: 'Sistem Informasi Surat Keterangan Pendamping Ijazah (SKPI) Resmi Politeknik PGRI Banten',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body
        className={`min-h-screen flex flex-col bg-slate-50 font-sans ${jakarta.variable}`}
      >
        {children}
      </body>
    </html>
  );
}
