'use client';

import Image from 'next/image';
import { Bell } from 'lucide-react';
import { useState } from 'react';

function LogoImage() {
  const [error, setError] = useState(false);

  if (error) {
    return (
      <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center shrink-0">
        <span className="text-white font-bold text-sm select-none">Z</span>
      </div>
    );
  }

  return (
    <div className="relative h-9 w-9 shrink-0">
      <Image
        src="/logo.png"
        alt="Zivika Scribe Logo"
        fill
        sizes="36px"
        className="object-contain"
        priority
        onError={() => setError(true)}
      />
    </div>
  );
}

export function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 h-14 bg-surface border-b border-border z-40 flex items-center justify-between px-4 md:hidden">
      {/* Left: Logo + Brand */}
      <div className="flex items-center gap-2">
        <LogoImage />
        <span className="text-base font-semibold text-primary leading-none">
          Zivika Scribe
        </span>
      </div>

      {/* Right: Notifications (placeholder, V1) */}
      <button
        className="touch-target flex items-center justify-center text-muted hover:text-subtle transition-colors duration-150 rounded-lg"
        aria-label="Notifications"
        type="button"
      >
        <Bell size={22} strokeWidth={1.75} />
      </button>
    </header>
  );
}
