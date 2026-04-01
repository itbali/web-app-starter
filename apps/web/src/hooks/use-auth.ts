'use client';

import { useEffect } from 'react';
import { getAuthClient } from '@/lib/auth-client';
import { useAuthStore } from '@/stores/use-auth-store';

export function useAuth() {
  const { data: session, isPending } = getAuthClient().useSession();
  const { user, isAuthenticated, login, logout, setLoading } = useAuthStore();

  useEffect(() => {
    if (isPending) {
      setLoading(true);
      return;
    }

    if (session?.user) {
      login({
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
      });
    } else {
      logout();
    }
  }, [session, isPending, login, logout, setLoading]);

  return {
    user,
    isAuthenticated,
    isLoading: isPending,
  };
}
