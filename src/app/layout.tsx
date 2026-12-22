import type { Metadata, Viewport } from 'next';
import { DM_Mono, Host_Grotesk } from 'next/font/google';
import './globals.css';

const host = Host_Grotesk({ subsets: ['latin'], variable: '--font-host' });
const dmMono = DM_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-dm-mono' });

export const metadata: Metadata = {
  title: 'TimeTracker · Conti lleva la cuenta',
  description:
    'TimeTracker registra en qué trabaja tu despacho contable en Windows, reconoce de qué cliente es y te dice cuánto deja cada uno.',
};

export const viewport: Viewport = {
  themeColor: '#121214',
  colorScheme: 'dark',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="es-MX" className={`${host.variable} ${dmMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
