'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/Button';

export function LogoutButton() {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutFailed, setLogoutFailed] = useState(false);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    setLogoutFailed(false);
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (!response.ok) {
        setLogoutFailed(true);
        return;
      }
      router.push('/myadmin/login');
      router.refresh();
    } catch {
      setLogoutFailed(true);
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <>
      <Button variant="danger" className="w-full" disabled={loggingOut} onClick={() => void handleLogout()}>
        {loggingOut ? 'Logging out...' : 'Logout'}
      </Button>
      {logoutFailed && <p role="alert">Logout failed. Please try again.</p>}
    </>
  );
}
