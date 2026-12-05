import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, ArrowLeft, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../services/api';

export default function AdminLoginPage() {
  const { admin, loading, login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!loading && admin) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [admin, loading, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login({ username, password });
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to sign in. Please verify your credentials.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-temple-cream/60 flex flex-col justify-center px-4 py-12">
      <div className="max-w-md w-full mx-auto space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-temple-grey hover:text-temple-saffron transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Temple Website</span>
        </Link>

        <div className="devotional-card p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-temple-cream border border-temple-border flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6 text-temple-saffron" />
            </div>
            <h1 className="text-2xl font-bold text-temple-brown">Temple Admin Portal</h1>
            <p className="text-sm text-temple-grey">
              Hare Krishna Temple Tirunelveli — Authorized Administration
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-temple-brown mb-1.5">
                Username or Email
              </label>
              <input
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-temple-border bg-temple-bg text-temple-brown focus:outline-none focus:ring-2 focus:ring-temple-saffron/40 focus:border-temple-saffron"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-temple-brown mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-temple-border bg-temple-bg text-temple-brown focus:outline-none focus:ring-2 focus:ring-temple-saffron/40 focus:border-temple-saffron"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-temple-saffron text-white font-semibold text-sm hover:bg-temple-saffron-dark disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
