import Link from 'next/link';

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
    <aside className="w-72 border-r border-white/10">
      <div className="p-8">
        <h2 className="font-bold text-xl">MyPortfolio</h2>
      </div>

      <nav className="space-y-1 px-4">
        {menus.map((menu) => (
          <Link
            key={menu.href}
            href={menu.href}
            className="block rounded-xl px-4 py-3 hover:bg-white/10 transition"
          >
            {menu.title}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
