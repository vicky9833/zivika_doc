'use client';

import { usePathname } from 'next/navigation';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { BottomNav } from './BottomNav';

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const isFullScreen =
    pathname.startsWith('/consultation') || pathname.startsWith('/review');

  if (isFullScreen) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop sidebar — visible md+ */}
      <Sidebar />

      {/* Mobile header — visible below md */}
      <Header />

      {/* Main content area */}
      <main
        className={[
          'pt-[64px] pb-safe-nav px-4',
          'md:ml-[260px] md:pt-6 md:pb-6 md:px-8',
          'min-h-screen',
        ].join(' ')}
      >
        <div className="page-enter">
          {children}
        </div>
      </main>

      {/* Mobile bottom nav — visible below md */}
      <BottomNav />
    </div>
  );
}

