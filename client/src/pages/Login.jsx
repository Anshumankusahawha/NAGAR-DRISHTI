import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn, Sparkles } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import DemoBanner from '../components/common/DemoBanner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/common/ToastProvider';
import { DEMO_ACCOUNTS } from '../utils/constants';

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.name}`);
      const redirectTo =
        location.state?.from ||
        (user.role === 'admin'
          ? '/admin'
          : user.role === 'officer'
          ? '/officer'
          : '/dashboard');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const quickFill = (acct) => {
    setEmail(acct.email);
    setPassword(acct.password);
    setError('');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <DemoBanner />
      <Navbar />
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm lg:col-span-7">
          <h1 className="font-display text-2xl font-bold text-navy-900">
            Sign in to NAGAR DRISHTI
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Access your Citizen, Municipal Officer, or Admin workspace.
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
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
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-civic-500 focus:ring-2 focus:ring-civic-100"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-civic-600 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-civic-500 focus:ring-2 focus:ring-civic-100"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-civic-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-civic-700 disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" />
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            New citizen?{' '}
            <Link to="/register" className="font-semibold text-civic-600 hover:underline">
              Create a citizen account
            </Link>
          </p>
        </div>

        {/* Demo Quick Login Box */}
        <div className="rounded-2xl border border-navy-800 bg-navy-900 p-6 text-white lg:col-span-5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-navy-800 px-3 py-1 text-xs font-semibold text-amber-300">
            <Sparkles className="h-3.5 w-3.5" /> Hackathon Demo Credentials
          </div>
          <h2 className="mt-3 font-display text-lg font-bold">
            One-Click Demo Account Fill
          </h2>
          <p className="mt-1 text-xs text-slate-300">
            Click any role below to fill synthetic demo credentials (password:{' '}
            <code className="rounded bg-navy-800 px-1.5 py-0.5 text-sky-300">Demo@1234</code>).
          </p>

          <div className="mt-5 space-y-2.5">
            {DEMO_ACCOUNTS.map((acct) => (
              <button
                key={acct.email}
                type="button"
                onClick={() => quickFill(acct)}
                className="w-full rounded-xl border border-navy-700 bg-navy-800/80 p-3 text-left transition hover:border-sky-400 hover:bg-navy-800"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-sky-300">{acct.role}</span>
                  <span className="text-[11px] text-slate-400">Click to fill</span>
                </div>
                <p className="mt-1 font-mono text-xs text-white">{acct.email}</p>
                <p className="text-[11px] text-slate-400">{acct.note}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
