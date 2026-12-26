'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/Button';

export function LogoutButton() {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
      });
    } finally {
      router.push('/myadmin/login');
      router.refresh();
      setLoggingOut(false);
    }
  }

  return (
    <Button variant="danger" className="w-full" disabled={loggingOut} onClick={() => void handleLogout()}>
      {loggingOut ? 'Logging out...' : 'Logout'}
    </Button>
  );
}
