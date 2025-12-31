'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { superAdminApi, isSuperAdminAuthenticated, getSuperAdminEmail, SuperAdminUser } from '@/lib/api';

interface SuperAdminContextType {
  user: SuperAdminUser | null;
  isLoading: boolean;
  isOtpSent: boolean;
  pendingEmail: string | null;
  login: (email: string, password: string) => Promise<void>;
  verifyOtp: (email: string, otp: string) => Promise<void>;
  logout: () => void;
  resetOtpState: () => void;
}

const SuperAdminContext = createContext<SuperAdminContextType | undefined>(undefined);

export function SuperAdminProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SuperAdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    // Check if super admin is authenticated on mount
    const checkAuth = async () => {
      if (isSuperAdminAuthenticated()) {
        const email = getSuperAdminEmail();
        if (email) {
          try {
            // Fetch user details
            const response = await superAdminApi.getMe();
            if (response.data.success && response.data.data) {
              setUser(response.data.data as SuperAdminUser);
            }
          } catch {
            // Token invalid, clear and redirect
            superAdminApi.logout();
          }
        }
      }
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const response = await superAdminApi.login({ email, password });
      if (response.data.success) {
        setIsOtpSent(true);
        setPendingEmail(email);
      } else {
        throw new Error(response.data.message || 'Login failed');
      }
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Login failed');
    }
  };

  const verifyOtp = async (email: string, otp: string) => {
    try {
      const response = await superAdminApi.verifyOtp({ email, otp });
      if (response.data.success && response.data.data) {
        setUser(response.data.data as SuperAdminUser);
        setIsOtpSent(false);
        setPendingEmail(null);
        router.push('/sp-admin/dashboard');
      } else {
        throw new Error(response.data.message || 'OTP verification failed');
      }
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'OTP verification failed');
    }
  };

  const logout = () => {
    superAdminApi.logout();
    setUser(null);
    setIsOtpSent(false);
    setPendingEmail(null);
    router.push('/sp-admin/login');
  };

  const resetOtpState = () => {
    setIsOtpSent(false);
    setPendingEmail(null);
  };

  return (
    <SuperAdminContext.Provider value={{
      user,
      isLoading,
      isOtpSent,
      pendingEmail,
      login,
      verifyOtp,
      logout,
      resetOtpState
    }}>
      {children}
    </SuperAdminContext.Provider>
  );
}

export function useSuperAdmin() {
  const context = useContext(SuperAdminContext);
  if (context === undefined) {
    throw new Error('useSuperAdmin must be used within a SuperAdminProvider');
  }
  return context;
}
