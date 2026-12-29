import type { ReactNode } from 'react';
import { AdminLayout } from '@/components/layout';
import { verifyAdmin } from '@/lib/auth/admin';
import { redirect } from 'next/navigation';

type Props = {
  children: ReactNode;
};

export default async function MyAdminLayout({ children }: Props) {
  const { session, response } = await verifyAdmin();
  if (!session) redirect(response?.status === 401 ? '/myadmin/login' : '/');
  return <AdminLayout>{children}</AdminLayout>;
}
