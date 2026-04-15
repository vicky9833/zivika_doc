import type { Metadata } from 'next';
import './globals.css';
import { AppShell } from '@/components/layout/AppShell';

export const metadata: Metadata = {
  title: "Zivika Scribe — India's Intelligent Health OS",
  description:
    'The intelligent clinical documentation platform for Indian doctors',
  icons: {
    icon: '/logo.png',
  },
  manifest: '/manifest.json',
  other: {
    'theme-color': '#0D9488',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full font-sans antialiased bg-background">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
