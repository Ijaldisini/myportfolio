import { ReactNode } from 'react';

import { AdminHeader } from './AdminHeader';
import { AdminSidebar } from './AdminSidebar';
import { AdminContent } from './AdminContent';

type AdminLayoutProps = {
  children: ReactNode;
};

export function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <div className="flex h-screen bg-slate-950 text-white">
      <AdminSidebar />

      <div className="flex flex-1 flex-col">
        <AdminHeader />

        <AdminContent>{children}</AdminContent>
      </div>
    </div>
  );
}
