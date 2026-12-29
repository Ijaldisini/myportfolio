'use client';

import { ReactNode, useState } from 'react';
import './admin.css';

import { AdminContent } from './AdminContent';
import { AdminHeader } from './AdminHeader';
import { AdminSidebar } from './AdminSidebar';

type AdminLayoutProps = {
  children: ReactNode;
};

export function AdminLayout({ children }: AdminLayoutProps) {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  return (
    <div className="cms-shell flex min-h-dvh text-white lg:h-dvh lg:overflow-hidden">
      <AdminSidebar
        mobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader onOpenMobileMenu={() => setIsMobileSidebarOpen(true)} />

        <AdminContent>{children}</AdminContent>
      </div>
    </div>
  );
}
