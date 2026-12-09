import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/client';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(form);
      navigate('/browse');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto mt-12 max-w-md px-4">
      <div className="rounded-3xl border border-gray-200  bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-black">Create Account</h1>
        <p className="mt-1 text-sm text-black">
          Your phone number stays masked until a claim is approved.
        </p>

        {error && (
          <div className="mt-4 rounded-xl  bg-rose-50 p-3 text-xs font-medium text-black">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {[
            { key: 'name', label: 'Full Name', type: 'text', placeholder: 'hrithik Nair' },
            { key: 'email', label: 'Campus Email', type: 'email', placeholder: 'hrithik@college.edu' },
            { key: 'phone', label: 'Phone Number', type: 'tel', placeholder: '9876543210' },
            { key: 'password', label: 'Password', type: 'password', placeholder: 'Min 6 characters' },
          ].map((field) => (
            <div key={field.key}>
              <label className="block text-xs font-semibold text-black">
                {field.label}
              </label>
              <input
                type={field.type}
                required
                placeholder={field.placeholder}
                value={form[field.key]}
                onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                className="mt-1 w-full rounded-xl border  border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-gray-200 focus:ring-2 focus:ring-gray-300"
              />
            </div>
          ))}

          <button
            disabled={submitting}
            className="w-full rounded-full bg-white py-2.5 text-sm font-semibold text-black shadow-sm transition hover:bg-white disabled:opacity-50"
          >
            {submitting ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-black">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-black hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}