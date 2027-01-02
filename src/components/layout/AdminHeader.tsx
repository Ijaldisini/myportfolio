'use client';

import { Menu } from 'lucide-react';
import Link from 'next/link';
import { LogoutButton } from '@/features/auth/components/LogoutButton';

type AdminHeaderProps = {
  onOpenMobileMenu?: () => void;
};

export function AdminHeader({ onOpenMobileMenu }: AdminHeaderProps) {
  return (
    <header className="cms-panel mx-4 mt-4 flex h-16 shrink-0 items-center justify-between gap-2 lg:mx-8 lg:mt-5 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        {onOpenMobileMenu && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            aria-haspopup="dialog"
            aria-controls="cms-menu"
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-200 transition hover:bg-white/10 lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
        <span className="hidden font-semibold sm:block">Raditya Fahrizal - Portfolio&apos;s</span>
      </div>

      <div className="flex items-center gap-3 text-xs sm:text-sm">
        <span className="hidden text-slate-300 md:block">Administrator</span>
        <Link href="/" className="flex min-h-11 items-center text-[var(--portfolio-accent)]">Portfolio</Link>
        <div><LogoutButton /></div>
      </div>
    </header>
  );
}
