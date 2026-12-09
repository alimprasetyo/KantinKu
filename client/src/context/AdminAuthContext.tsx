import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  adminLoginApi,
  adminLogoutApi,
  fetchAdminMeApi,
} from '../services/api';
import type { AdminUser } from '../types';

interface AdminAuthContextType {
  admin: AdminUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(
  undefined
);

const ADMIN_TOKEN_STORAGE_KEY = 'kantinku_admin_token_v1';

export function AdminAuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [token, setToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem(ADMIN_TOKEN_STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(() => Boolean(token));

  const clearSession = useCallback(() => {
    setToken(null);
    setAdmin(null);
    try {
      localStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
    } catch {
      // Abaikan error localStorage
    }
  }, []);

  // Verifikasi token tersimpan saat aplikasi dimuat
  useEffect(() => {
    if (!token) {
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    fetchAdminMeApi(token)
      .then((verifiedAdmin) => {
        if (!cancelled) {
          setAdmin(verifiedAdmin);
        }
      })
      .catch(() => {
        if (!cancelled) {
          clearSession();
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token, clearSession]);

  const login = async (email: string, password: string): Promise<void> => {
    const result = await adminLoginApi({
      email: email.trim(),
      password,
    });
    try {
      localStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, result.token);
    } catch {
      // Abaikan error localStorage
    }
    setToken(result.token);
    setAdmin(result.admin);
  };

  const logout = async (): Promise<void> => {
    if (token) {
      try {
        await adminLogoutApi(token);
      } catch {
        // Tetap bersihkan sesi lokal meskipun request logout gagal
      }
    }
    clearSession();
  };

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        token,
        isAuthenticated: Boolean(admin && token),
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth harus digunakan di dalam AdminAuthProvider');
  }
  return ctx;
}
