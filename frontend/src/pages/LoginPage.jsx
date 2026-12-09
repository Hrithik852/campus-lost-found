import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/client';

const DEMO_ACCOUNTS = [
  { label: 'Owner (hrithik)', email: 'owner@college.edu' },
  { label: 'Finder (rajeesh)', email: 'finder@college.edu' },
  { label: 'Security Admin', email: 'security@college.edu' },
];

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/browse');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDemoLogin(demoEmail) {
    setError('');
    setSubmitting(true);
    try {
      await login(demoEmail, 'password123');
      navigate('/dashboard');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto mt-12 max-w-md px-4">
      <div className="rounded-3xl border border-gray-200  bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-black">Welcome back</h1>
        <p className="mt-1 text-sm text-black">
          Sign in with your campus account or test using a seeded role.
        </p>

        {error && (
          <div className="mt-4 rounded-xl  bg-rose-50 p-3 text-xs font-medium text-black">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-black">
              Campus Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border  border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-gray-200 focus:ring-2 focus:ring-gray-300"
              placeholder="student@college.edu"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-black">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border  border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-gray-200 focus:ring-2 focus:ring-gray-300"
            />
          </div>
          <button
            disabled={submitting}
            className="w-full rounded-full bg-white py-2.5 text-sm font-semibold text-black shadow-sm transition hover:bg-white disabled:opacity-50"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 border-t  border-slate-100 pt-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-black">
            Quick Demo Login (password123)
          </p>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                disabled={submitting}
                onClick={() => handleDemoLogin(acc.email)}
                className="rounded-xl border border-gray-200 bg-white/60 px-2 py-2 text-xs font-semibold text-black transition hover:bg-white"
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-black">
          New here?{' '}
          <Link to="/register" className="font-semibold text-black hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}