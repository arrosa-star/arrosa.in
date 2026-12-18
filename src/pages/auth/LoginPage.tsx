import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, ArrowRight } from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { apiFetch } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type { BusinessProfile, User } from '../../types';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const { setUser, setBusinessProfile } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await apiFetch<{ user: User; businessProfile: BusinessProfile | null }>(
        '/api/auth/login',
        {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        }
      );
      setUser(data.user);
      setBusinessProfile(data.businessProfile);
      showToast('Welcome back to ARROSA!', 'success');
      if (!data.businessProfile) {
        navigate('/app/onboarding');
      } else {
        navigate('/app/dashboard');
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setSubmitting(true);
    try {
      const data = await apiFetch<{ user: User; businessProfile: BusinessProfile | null }>(
        '/api/auth/demo-login',
        { method: 'POST' }
      );
      setUser(data.user);
      setBusinessProfile(data.businessProfile);
      showToast('Signed into ARROSA Demo Account', 'info');
      navigate('/app/dashboard');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F9FC] flex flex-col justify-center py-12 px-4 sm:px-6">
      <div className="max-w-md w-full mx-auto">
        <div className="text-center mb-8">
          <Link to="/" className="inline-block">
            <BrandLogo height={40} className="mx-auto" />
          </Link>
          <h1 className="mt-5 text-2xl font-bold text-[#142B50]">Sign in to your account</h1>
          <p className="mt-1.5 text-sm text-[#758092]">
            Manage your invoices, payments, and business finances
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5EAF0] p-6 sm:p-8 shadow-xs">
          {error && (
            <div className="mb-4 rounded-xl bg-[#E16F62]/10 border border-[#E16F62]/30 px-4 py-3 text-sm text-[#E16F62]">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#182230] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#758092] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@business.in"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#E5EAF0] text-sm focus:outline-none focus:border-[#142B50]"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-[#182230]">Password</label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-[#4F9B79] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#758092] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#E5EAF0] text-sm focus:outline-none focus:border-[#142B50]"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#758092] hover:text-[#182230]"
                  aria-label="Toggle password visibility"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-xl bg-[#142B50] hover:bg-[#101D35] disabled:opacity-60 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-5 pt-5 border-t border-[#E5EAF0]">
            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-xl border border-[#4F9B79]/40 bg-[#EAF5EF]/60 hover:bg-[#EAF5EF] text-[#142B50] text-sm font-semibold transition-colors cursor-pointer"
            >
              Explore Demo Workspace (demo@arrosa.in)
            </button>
            <p className="mt-2 text-[11px] text-[#758092] text-center">
              Demo data is isolated strictly to the demo account and never mixed with personal accounts.
            </p>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-[#758092]">
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="font-semibold text-[#142B50] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};
