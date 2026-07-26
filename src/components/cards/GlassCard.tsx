import type { ReactNode } from 'react';

import { GlassPanel } from '@/components/glass';

type GlassCardProps = {
  title?: string;
  children: ReactNode;
};

export function GlassCard({ title, children }: GlassCardProps) {
  return (
    <GlassPanel className="p-6">
      {title && <h2 className="mb-6 text-xl font-semibold">{title}</h2>}

      {children}
    </GlassPanel>
  );
}
