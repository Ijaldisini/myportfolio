'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X, LayoutDashboard, Image, User, Briefcase, Folder, Award, Code, Mail, Settings } from 'lucide-react';

import { useEffect, useRef } from 'react';

const icons = [LayoutDashboard, Image, User, Briefcase, Folder, Award, Code, Mail, Settings];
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

  const drawer = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = drawer.current;
    if (!mobileOpen || !dialog) return;
    dialog.showModal();
    const desktop = window.matchMedia('(min-width: 64rem)');
    const close = () => dialog.close();
    desktop.addEventListener('change', close);
    return () => {
      desktop.removeEventListener('change', close);
      dialog.close();
    };
  }, [mobileOpen]);

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-6 py-6 lg:px-8 lg:py-8">
        <Link href="/myadmin/dashboard" onClick={onCloseMobile} className="text-xl font-bold text-white">
          Raditya Fahrizal - Portfolio&apos;s
        </Link>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 lg:hidden"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <nav aria-label="Admin navigation" className="flex-1 space-y-1 overflow-y-auto px-4 pb-4">
        {menus.map((menu, index) => {
          const Icon = icons[index];
          const isActive = pathname === menu.href || pathname.startsWith(`${menu.href}/`);
          return (
            <Link
              key={menu.href}
              href={menu.href}
              aria-current={isActive ? 'page' : undefined}
              onClick={onCloseMobile}
              className="cms-link flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium"
            >
              <Icon size={18} aria-hidden />
              {menu.title}
            </Link>
          );
        })}
      </nav>

    </div>
  );

  return (
    <>
      <aside className="cms-panel m-5 mr-0 hidden w-60 shrink-0 lg:block xl:w-64">
        {navContent}
      </aside>
      <dialog ref={drawer} id="cms-menu" aria-label="Mobile admin sidebar"
        className="cms-panel m-3 h-[calc(100dvh-1.5rem)] w-72 max-w-[85vw] text-white backdrop:bg-black/60"
        onClose={onCloseMobile} onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}>
        {navContent}
      </dialog>
    </>
  );
}
