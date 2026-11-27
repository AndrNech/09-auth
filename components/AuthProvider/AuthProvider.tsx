'use client';

import { ReactNode, useEffect, useState } from 'react';
import { checkSession, getMe } from '@/lib/api/clientApi';
import { useAuthStore } from '@/lib/store/authStore';

interface AuthProviderProps {
  children: ReactNode;
}

export default function AuthProvider({ children }: AuthProviderProps) {
  const setUser = useAuthStore((state) => state.setUser);
  const clearIsAuthenticated = useAuthStore((state) => state.clearIsAuthenticated);

  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const verifyAuth = async () => {
      try {
        const session = await checkSession();

        const isValidSession =
          typeof session === 'boolean'
            ? session
            : Boolean(session?.isAuthenticated ?? true);

        if (!isValidSession) {
          if (isMounted) clearIsAuthenticated();
          return;
        }

        const user = await getMe();
        if (isMounted) {
          setUser(user);
        }
      } catch {
        if (isMounted) {
          clearIsAuthenticated();
        }
      } finally {
        if (isMounted) {
          setIsChecking(false);
        }
      }
    };


    verifyAuth();

    return () => {
      isMounted = false;
    };
  }, [setUser, clearIsAuthenticated]);

  if (isChecking) {
    return null;
  }

  return <>{children}</>;
}
