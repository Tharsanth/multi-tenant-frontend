'use client';

import { useState, useEffect } from 'react';
import { useSuperAdmin } from '@/context/SuperAdminContext';
import Link from 'next/link';

export default function SuperAdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { login, verifyOtp, isOtpSent, pendingEmail, resetOtpState } = useSuperAdmin();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-purple-900 to-indigo-900">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-purple-400 border-t-transparent"></div>
      </div>
    );
  }

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await verifyOtp(pendingEmail || email, otp);
    } catch (err: any) {
      setError(err.message || 'OTP verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleBackToLogin = () => {
    resetOtpState();
    setOtp('');
    setError('');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-purple-900 to-indigo-900 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <div>
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-purple-600">
            <svg className="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-white">
            Super Admin Portal
          </h2>
          <p className="mt-2 text-center text-sm text-purple-200">
            {isOtpSent ? 'Enter the OTP sent to your email' : 'Sign in to manage tenants'}
          </p>
        </div>

        {!isOtpSent ? (
          // Login Form
          <form className="mt-8 space-y-6" onSubmit={handleLoginSubmit}>
            {error && (
              <div className="rounded-md bg-red-500/20 border border-red-500/50 p-4">
                <p className="text-sm text-red-200">{error}</p>
              </div>
            )}
            <div className="space-y-4">
              <div>
                <label htmlFor="email-address" className="block text-sm font-medium text-purple-200 mb-1">
                  Email address
                </label>
                <input
                  id="email-address"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full rounded-lg border-0 bg-white/10 py-3 px-4 text-white placeholder:text-purple-300 focus:ring-2 focus:ring-purple-500 sm:text-sm"
                  placeholder="superadmin@example.com"
                />
              </div>
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-purple-200 mb-1">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full rounded-lg border-0 bg-white/10 py-3 px-4 text-white placeholder:text-purple-300 focus:ring-2 focus:ring-purple-500 sm:text-sm"
                  placeholder="Enter your password"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="group relative flex w-full justify-center rounded-lg bg-purple-600 px-3 py-3 text-sm font-semibold text-white hover:bg-purple-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? 'Sending OTP...' : 'Send OTP'}
              </button>
            </div>
          </form>
        ) : (
          // OTP Verification Form
          <form className="mt-8 space-y-6" onSubmit={handleOtpSubmit}>
            {error && (
              <div className="rounded-md bg-red-500/20 border border-red-500/50 p-4">
                <p className="text-sm text-red-200">{error}</p>
              </div>
            )}

            <div className="rounded-md bg-green-500/20 border border-green-500/50 p-4">
              <p className="text-sm text-green-200">
                OTP sent to <span className="font-medium">{pendingEmail}</span>
              </p>
            </div>

            <div>
              <label htmlFor="otp" className="block text-sm font-medium text-purple-200 mb-1">
                Enter OTP
              </label>
              <input
                id="otp"
                name="otp"
                type="text"
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="block w-full rounded-lg border-0 bg-white/10 py-3 px-4 text-white text-center text-2xl tracking-widest placeholder:text-purple-300 focus:ring-2 focus:ring-purple-500"
                placeholder="------"
                maxLength={6}
              />
            </div>

            <div className="space-y-3">
              <button
                type="submit"
                disabled={loading}
                className="group relative flex w-full justify-center rounded-lg bg-purple-600 px-3 py-3 text-sm font-semibold text-white hover:bg-purple-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? 'Verifying...' : 'Verify OTP'}
              </button>
              <button
                type="button"
                onClick={handleBackToLogin}
                className="flex w-full justify-center rounded-lg border border-purple-400 px-3 py-3 text-sm font-semibold text-purple-200 hover:bg-white/10 transition-colors"
              >
                Back to Login
              </button>
            </div>
          </form>
        )}

        <div className="text-center">
          <Link href="/login" className="text-sm text-purple-300 hover:text-white transition-colors">
            Go to User Login
          </Link>
        </div>
      </div>
    </div>
  );
}
