import Link from 'next/link';

import { LogoutButton } from '@/features/auth/components/LogoutButton';

const menus = [
  {
    title: 'Dashboard',
    href: '/myadmin/dashboard',
  },
  {
    title: 'Hero',
    href: '/myadmin/hero',
  },
  {
    title: 'About',
    href: '/myadmin/about',
  },
  {
    title: 'Experience',
    href: '/myadmin/experience',
  },
  {
    title: 'Projects',
    href: '/myadmin/projects',
  },
  {
    title: 'Certificates',
    href: '/myadmin/certificates',
  },
  {
    title: 'Skills',
    href: '/myadmin/skills',
  },
  {
    title: 'Contact',
    href: '/myadmin/contact',
  },
  {
    title: 'Settings',
    href: '/myadmin/settings',
  },
];

export function AdminSidebar() {
  return (
    <aside className="flex h-screen w-72 flex-col border-r border-white/10">
      <div className="p-8">
        <h2 className="text-xl font-bold">MyPortfolio</h2>
      </div>

      <nav className="flex-1 space-y-1 px-4">
        {menus.map((menu) => (
          <Link
            key={menu.href}
            href={menu.href}
            className="block rounded-xl px-4 py-3 transition hover:bg-white/10"
          >
            {menu.title}
          </Link>
        ))}
      </nav>

      <div className="border-t border-white/10 p-4">
        <LogoutButton />
      </div>
    </aside>
  );
}
