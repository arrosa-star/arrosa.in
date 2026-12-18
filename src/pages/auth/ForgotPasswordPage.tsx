import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { apiFetch } from '../../lib/api';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ message: string; resetToken?: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiFetch<{ message: string; resetToken?: string }>(
        '/api/auth/forgot-password',
        {
          method: 'POST',
          body: JSON.stringify({ email }),
        }
      );
      setResult(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F9FC] flex flex-col justify-center py-12 px-4 sm:px-6">
      <div className="max-w-md w-full mx-auto">
        <div className="text-center mb-8">
          <Link to="/" className="inline-block">
            <BrandLogo height={40} className="mx-auto" />
          </Link>
          <h1 className="mt-5 text-2xl font-bold text-[#142B50]">Reset your password</h1>
          <p className="mt-1.5 text-sm text-[#758092]">
            Enter your account email to generate a password reset link
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5EAF0] p-6 sm:p-8 shadow-xs">
          {error && (
            <div className="mb-4 rounded-xl bg-[#E16F62]/10 border border-[#E16F62]/30 px-4 py-3 text-sm text-[#E16F62]">
              {error}
            </div>
          )}

          {result ? (
            <div className="space-y-4 text-center">
              <CheckCircle2 className="w-10 h-10 text-[#4F9B79] mx-auto" />
              <p className="text-sm text-[#182230]">{result.message}</p>
              {result.resetToken && (
                <div className="p-3 rounded-xl bg-[#EAF5EF] border border-[#4F9B79]/30 text-xs">
                  <p className="text-[#142B50] font-semibold mb-1.5">Reset Link Ready</p>
                  <Link
                    to={`/reset-password?token=${encodeURIComponent(result.resetToken)}`}
                    className="inline-block px-4 py-2 rounded-lg bg-[#142B50] text-white font-semibold"
                  >
                    Proceed to Reset Password
                  </Link>
                </div>
              )}
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#142B50] hover:underline"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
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
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-xl bg-[#142B50] hover:bg-[#101D35] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
              <div className="text-center pt-2">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#758092] hover:text-[#142B50]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
