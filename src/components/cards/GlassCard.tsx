import type { ReactNode } from 'react';

import { GlassPanel } from '@/components/glass';

type GlassCardProps = {
  title?: string;
  children: ReactNode;
  className?: string;
};

export function GlassCard({ title, children, className }: GlassCardProps) {
  return (
    <GlassPanel className={`p-6 ${className || ''}`}>
      {title && <h2 className="mb-6 text-xl font-semibold">{title}</h2>}

      {children}
    </GlassPanel>
  );
}
