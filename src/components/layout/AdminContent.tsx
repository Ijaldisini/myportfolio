import { ReactNode } from 'react';

type AdminContentProps = {
  children: ReactNode;
};

export function AdminContent({ children }: AdminContentProps) {
  return <main className="min-w-0 flex-1 overflow-x-hidden overflow-y-auto p-4 sm:p-6 lg:p-8">{children}</main>;
}
