import type { ReactNode } from 'react';

import { AdminLayout } from '@/components/layout';

type Props = {
  children: ReactNode;
};

export default function MyAdminLayout({ children }: Props) {
  return <AdminLayout>{children}</AdminLayout>;
}
