import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, CheckCircle2 } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import DemoBanner from '../components/common/DemoBanner';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSent(true);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <DemoBanner />
      <Navbar />
      <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-civic-50 text-civic-600">
            <KeyRound className="h-5 w-5" />
          </div>
          <h1 className="mt-4 font-display text-xl font-bold text-navy-900">
            Reset Password
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Enter your registered email address to request a password reset link.
          </p>

          {sent ? (
            <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Reset Request Simulated (Demo Mode)
              </div>
              <p className="mt-1 text-xs">
                In production, a time-limited reset token would be emailed to{' '}
                <strong>{email}</strong>. For demo accounts, please use password{' '}
                <code>Demo@1234</code> on the login page.
              </p>
              <Link
                to="/login"
                className="mt-3 inline-block text-xs font-semibold text-civic-700 hover:underline"
              >
                ← Back to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-civic-500"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-navy-900 py-2.5 text-sm font-semibold text-white hover:bg-navy-800"
              >
                Send Reset Instructions
              </button>
              <div className="text-center">
                <Link to="/login" className="text-xs font-medium text-civic-600 hover:underline">
                  Return to Sign In
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
