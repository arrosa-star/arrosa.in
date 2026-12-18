import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, User as UserIcon, ArrowRight } from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { apiFetch } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type { BusinessProfile, User } from '../../types';

export const SignUpPage: React.FC = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const { setUser, setBusinessProfile } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!acceptedTerms) {
      setError('Please accept the Terms & Conditions and Privacy Policy to create an account.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiFetch<{ user: User; businessProfile: BusinessProfile | null }>(
        '/api/auth/register',
        {
          method: 'POST',
          body: JSON.stringify({
            full_name: fullName,
            email,
            password,
            accepted_terms: acceptedTerms,
          }),
        }
      );
      setUser(data.user);
      setBusinessProfile(data.businessProfile);
      showToast('Account created! Let us set up your business profile.', 'success');
      navigate('/app/onboarding');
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
          <h1 className="mt-5 text-2xl font-bold text-[#142B50]">Create your ARROSA account</h1>
          <p className="mt-1.5 text-sm text-[#758092]">
            Start invoicing, tracking payments, and managing expenses in minutes
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5EAF0] p-6 sm:p-8 shadow-xs">
          {error && (
            <div className="mb-4 rounded-xl bg-[#E16F62]/10 border border-[#E16F62]/30 px-4 py-3 text-sm text-[#E16F62]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#182230] mb-1.5">Full Name</label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-[#758092] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Priya Sharma"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#E5EAF0] text-sm focus:outline-none focus:border-[#142B50]"
                />
              </div>
            </div>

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
                  placeholder="priya@studio.in"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#E5EAF0] text-sm focus:outline-none focus:border-[#142B50]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#182230] mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#758092] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#E5EAF0] text-sm focus:outline-none focus:border-[#142B50]"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#758092]"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#182230] mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#758092] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#E5EAF0] text-sm focus:outline-none focus:border-[#142B50]"
                />
              </div>
            </div>

            <div className="rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] p-3.5 space-y-2">
              <label className="flex items-start gap-2.5 text-xs text-[#182230] leading-relaxed cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-[#E5EAF0] text-[#142B50] focus:ring-[#142B50] shrink-0 cursor-pointer"
                />
                <span>
                  I have read and agree to the{' '}
                  <Link
                    to="/terms"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#142B50] underline hover:text-[#4F9B79]"
                  >
                    Terms &amp; Conditions
                  </Link>{' '}
                  and{' '}
                  <Link
                    to="/privacy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#142B50] underline hover:text-[#4F9B79]"
                  >
                    Privacy Policy
                  </Link>
                  , and acknowledge the{' '}
                  <Link
                    to="/disclaimer"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#142B50] underline hover:text-[#4F9B79]"
                  >
                    Disclaimer
                  </Link>
                  .
                </span>
              </label>
              <p className="text-[11px] text-[#758092] pl-6 leading-snug">
                Accepting these policies is strictly for creating and operating your ARROSA account
                and does not opt you into optional marketing or non-essential tracking.
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-xl bg-[#142B50] hover:bg-[#101D35] disabled:opacity-60 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitting ? 'Creating account...' : 'Create Account'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-[#758092]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#142B50] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};
