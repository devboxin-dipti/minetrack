import { FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import { ROUTES } from '../constants/routes';
import { hi } from '../i18n/hi';

export function LoginPage() {
  const nav = useNavigate();
  useEffect(() => {
    if (localStorage.getItem('authToken')) {
      nav(ROUTES.DASHBOARD, { replace: true });
    }
  }, [nav]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await authService.login(email, password);
      nav(ROUTES.DASHBOARD, { replace: true });
    } catch {
      setError('अमान्य ईमेल या पासवर्ड');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 px-4">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm bg-white rounded-xl shadow-lg p-8 space-y-4"
      >
        <h1 className="text-xl font-semibold text-slate-800 text-center">{hi.appTitle}</h1>
        <p className="text-sm text-slate-600 text-center">{hi.login}</p>
        {error && <p className="text-sm text-red-600 text-center">{error}</p>}
        <div>
          <label className="block text-sm text-slate-700 mb-1">{hi.email}</label>
          <input
            type="email"
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="username"
          />
        </div>
        <div>
          <label className="block text-sm text-slate-700 mb-1">{hi.password}</label>
          <input
            type="password"
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2 rounded-lg disabled:opacity-50"
        >
          {loading ? '…' : hi.login}
        </button>
      </form>
    </div>
  );
}
