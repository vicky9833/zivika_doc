'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutList, Users, Mic, BarChart3, Settings, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { useDoctorStore } from '@/stores/useDoctorStore';

const navItems = [
  { label: 'Queue', href: '/queue', icon: LayoutList, core: false },
  { label: 'Patients', href: '/patients', icon: Users, core: false },
  { label: 'Scribe', href: '/scribe', icon: Mic, core: true },
  { label: 'Analytics', href: '/analytics', icon: BarChart3, core: false },
  { label: 'Settings', href: '/settings', icon: Settings, core: false },
];

function LogoImage() {
  const [error, setError] = useState(false);

  if (error) {
    return (
      <div className="w-11 h-11 rounded-lg bg-primary flex items-center justify-center shrink-0">
        <span className="text-white font-bold text-xl select-none">Z</span>
      </div>
    );
  }

  return (
    <div className="relative h-11 w-11 shrink-0">
      <Image
        src="/logo.png"
        alt="Zivika Scribe Logo"
        fill
        sizes="44px"
        className="object-contain"
        priority
        onError={() => setError(true)}
      />
    </div>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const doctorName = useDoctorStore((s) => s.doctorName);
  const speciality = useDoctorStore((s) => s.speciality);
  const clinicLogo = useDoctorStore((s) => s.clinicLogo);
  const firstLetter = doctorName ? doctorName.replace(/^Dr\.\s*/i, '')[0]?.toUpperCase() ?? 'D' : 'D';

  return (
    <aside className="hidden md:flex fixed inset-y-0 left-0 w-[260px] bg-surface border-r border-border flex-col z-40">
      {/* ── Brand Header ─────────────────────────────── */}
      <div className="px-5 pt-5">
        <div className="flex items-center gap-3">
          <LogoImage />
          <div className="flex flex-col leading-tight min-w-0">
            <span className="text-lg font-bold text-primary">Zivika Scribe</span>
            <span className="text-[11px] text-muted font-normal leading-tight whitespace-nowrap">
              India&apos;s Intelligent Health OS
            </span>
          </div>
        </div>
        <div className="h-px bg-border mt-4" />
      </div>

      {/* ── Navigation ───────────────────────────────── */}
      <nav className="flex-1 px-3 pt-4 overflow-y-auto">
        <p className="text-[10px] text-muted uppercase tracking-widest font-medium mb-2 pl-3">
          Menu
        </p>
        <ul className="space-y-0.5">
          {navItems.map(({ label, href, icon: Icon, core }) => {
            const isActive =
              pathname === href || (href !== '/' && pathname.startsWith(`${href}/`));
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={cn(
                    'flex items-center gap-3 rounded-lg text-sm transition-colors duration-150',
                    isActive
                      ? 'bg-primary-light text-primary font-medium border-l-[3px] border-l-primary pl-[9px] pr-3 py-[10px]'
                      : 'text-subtle hover:bg-slate-50 hover:text-secondary px-3 py-[10px]'
                  )}
                >
                  <Icon
                    size={core ? 22 : 20}
                    strokeWidth={1.75}
                    className="shrink-0"
                  />
                  <span>{label}</span>
                  {core && (
                    <span className="ml-auto text-[8px] font-bold tracking-widest text-primary bg-primary-light px-1.5 py-0.5 rounded-full">
                      CORE
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* ── Doctor Profile (bottom) ───────────────────── */}
      <div className="px-4 py-4 border-t border-border">
        <Link href="/settings" className="flex items-center gap-3 rounded-lg p-1 -mx-1 hover:bg-slate-50 transition-colors duration-150 group">
          <div className="w-10 h-10 rounded-full bg-primary-light flex items-center justify-center shrink-0 overflow-hidden ring-2 ring-primary/20">
            {clinicLogo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={clinicLogo}
                alt={doctorName}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-primary font-semibold text-sm select-none">
                {firstLetter}
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-secondary truncate">{doctorName}</p>
            <p className="text-xs text-muted truncate">{speciality}</p>
          </div>
          <ChevronRight size={14} strokeWidth={2} className="text-muted shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-150" />
        </Link>
      </div>
    </aside>
  );
}
