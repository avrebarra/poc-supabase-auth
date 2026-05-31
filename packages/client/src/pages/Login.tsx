import { useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { setToken } from '../auth';

const API_URL = import.meta.env.VITE_API_URL as string;

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Email + password login via backend
  async function handleEmailLogin(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? 'Login failed');
        return;
      }

      setToken(data.access_token);
      navigate('/dashboard');
    } catch {
      setError('Network error — is the server running?');
    } finally {
      setLoading(false);
    }
  }

  // Google OAuth via Supabase JS SDK (client-side redirect flow)
  async function handleGoogleLogin() {
    setError('');
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/dashboard` },
    });
    if (error) setError(error.message);
  }

  // After OAuth redirect, Supabase stores the session; pick up the token
  // and persist it so our PrivateRoute guard can find it
  supabase.auth.onAuthStateChange((_event, session) => {
    if (session?.access_token) {
      setToken(session.access_token);
      navigate('/dashboard');
    }
  });

  return (
    <div className="page">
      <div className="card">
        <h1>Sign in</h1>

        <form onSubmit={handleEmailLogin}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>

          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div className="divider">or</div>

        <button className="btn-outline" type="button" onClick={handleGoogleLogin}>
          Continue with Google
        </button>

        {error && <div className="error">{error}</div>}

        <div className="link-row">
          No account? <Link to="/signup">Sign up</Link>
        </div>
      </div>
    </div>
  );
}
