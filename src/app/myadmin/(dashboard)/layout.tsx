import type { ReactNode } from 'react';
import { AdminLayout } from '@/components/layout';
import { LogoutButton } from '@/features/auth/components/LogoutButton';

type Props = {
  children: ReactNode;
};

export default function MyAdminLayout({ children }: Props) {
  return <AdminLayout>{children}</AdminLayout>;
}
