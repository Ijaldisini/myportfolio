'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';

import { LogoutButton } from '@/features/auth/components/LogoutButton';

const menus = [
  { title: 'Dashboard', href: '/myadmin/dashboard' },
  { title: 'Hero', href: '/myadmin/hero' },
  { title: 'About', href: '/myadmin/about' },
  { title: 'Experience', href: '/myadmin/experience' },
  { title: 'Projects', href: '/myadmin/projects' },
  { title: 'Certificates', href: '/myadmin/certificates' },
  { title: 'Skills', href: '/myadmin/skills' },
  { title: 'Contact', href: '/myadmin/contact' },
  { title: 'Settings', href: '/myadmin/settings' },
];

type AdminSidebarProps = {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
};

export function AdminSidebar({ mobileOpen = false, onCloseMobile }: AdminSidebarProps) {
  const pathname = usePathname();

  const navContent = (
    <div className="flex h-full flex-col bg-slate-950">
      <div className="flex items-center justify-between px-6 py-6 lg:px-8 lg:py-8">
        <Link href="/myadmin/dashboard" onClick={onCloseMobile} className="text-xl font-bold text-white">
          MyPortfolio
        </Link>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 lg:hidden"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <nav aria-label="Admin navigation" className="flex-1 space-y-1 overflow-y-auto px-4 pb-4">
        {menus.map((menu) => {
          const isActive = pathname === menu.href || pathname.startsWith(`${menu.href}/`);
          return (
            <Link
              key={menu.href}
              href={menu.href}
              aria-current={isActive ? 'page' : undefined}
              onClick={onCloseMobile}
              className={`block rounded-xl border px-4 py-3 text-sm font-medium transition ${
                isActive
                  ? 'border-violet-400/30 bg-violet-500/15 text-violet-200'
                  : 'border-transparent text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {menu.title}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <LogoutButton />
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden h-screen w-64 shrink-0 border-r border-white/10 lg:block xl:w-72">
        {navContent}
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-slate-950/80 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        >
          <aside
            aria-label="Mobile admin sidebar"
            className="h-full w-72 max-w-[85vw] border-r border-white/10 bg-slate-950 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
