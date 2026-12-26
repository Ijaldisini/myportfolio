'use client';

import { Menu } from 'lucide-react';

type AdminHeaderProps = {
  onOpenMobileMenu?: () => void;
};

export function AdminHeader({ onOpenMobileMenu }: AdminHeaderProps) {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-white/10 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        {onOpenMobileMenu && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-200 transition hover:bg-white/10 lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
        <h1 className="text-lg font-semibold text-white sm:text-xl">MyPortfolio CMS</h1>
      </div>

      <div className="text-xs font-medium text-slate-400 sm:text-sm">Administrator</div>
    </header>
  );
}
