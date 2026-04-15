'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutList, Users, Mic, BarChart3, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

const leftItems = [
  { label: 'Queue', href: '/queue', icon: LayoutList },
  { label: 'Patients', href: '/patients', icon: Users },
];
const rightItems = [
  { label: 'Analytics', href: '/analytics', icon: BarChart3 },
  { label: 'Settings', href: '/settings', icon: Settings },
];

export function BottomNav() {
  const pathname = usePathname();
  const isScribeActive =
    pathname === '/scribe' || pathname.startsWith('/scribe/') ||
    pathname.startsWith('/consultation/');

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 bg-surface border-t border-border z-40 md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="flex items-end justify-around h-16 px-2">
        {/* Left tabs */}
        {leftItems.map(({ label, href, icon: Icon }) => {
          const isActive = pathname === href || (href !== '/' && pathname.startsWith(`${href}/`));
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'touch-target flex flex-col items-center justify-center gap-1 min-w-[56px] h-full transition-colors duration-150',
                isActive ? 'text-primary' : 'text-muted'
              )}
            >
              <div className={cn('flex items-center justify-center rounded-full w-10 h-10 transition-colors duration-150', isActive ? 'bg-primary-light' : '')}>
                <Icon size={22} strokeWidth={isActive ? 2 : 1.75} />
              </div>
              <span className={cn('text-[11px] leading-none', isActive ? 'font-medium text-primary' : 'text-muted')}>
                {label}
              </span>
            </Link>
          );
        })}

        {/* Center Scribe — raised action button */}
        <Link
          href="/scribe"
          className="flex flex-col items-center justify-end gap-0.5 min-w-[72px] pb-1 -mt-5"
        >
          <div
            className={cn(
              'w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-all duration-150',
              isScribeActive
                ? 'bg-primary-dark ring-4 ring-white pulse-scribe'
                : 'bg-primary ring-4 ring-white/70'
            )}
          >
            <Mic size={26} strokeWidth={2} className="text-white" />
          </div>
          <span className={cn('text-[11px] leading-none font-medium', isScribeActive ? 'text-primary-dark' : 'text-primary')}>
            Scribe
          </span>
        </Link>

        {/* Right tabs */}
        {rightItems.map(({ label, href, icon: Icon }) => {
          const isActive = pathname === href || (href !== '/' && pathname.startsWith(`${href}/`));
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'touch-target flex flex-col items-center justify-center gap-1 min-w-[56px] h-full transition-colors duration-150',
                isActive ? 'text-primary' : 'text-muted'
              )}
            >
              <div className={cn('flex items-center justify-center rounded-full w-10 h-10 transition-colors duration-150', isActive ? 'bg-primary-light' : '')}>
                <Icon size={22} strokeWidth={isActive ? 2 : 1.75} />
              </div>
              <span className={cn('text-[11px] leading-none', isActive ? 'font-medium text-primary' : 'text-muted')}>
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
