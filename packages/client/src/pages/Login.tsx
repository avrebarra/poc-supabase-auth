import { useState, useEffect, FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { useAuth } from "../lib/auth";

export default function Login() {
  const navigate = useNavigate();
  const { session, login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // If already authenticated (e.g. after OAuth redirect), go to dashboard
  useEffect(() => {
    if (session) navigate("/dashboard", { replace: true });
  }, [session, navigate]);

  // Email + password login via auth hook
  async function handleEmailLogin(e: FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    const { error } = await login(email, password);

    if (error) {
      setErrorMsg(error.message);
    }
    // On success, onAuthStateChange fires → AuthProvider updates session → useEffect above navigates

    setLoading(false);
  }

  // Google OAuth — keeps supabase import only for this redirect call (no state to manage)
  async function handleGoogleLogin() {
    setErrorMsg("");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) setErrorMsg(error.message);
  }

  return (
    <div className="page">
      <div className="card">
        <h1>Sign in</h1>

        <form onSubmit={handleEmailLogin}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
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
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <div className="divider">or</div>

        <button className="btn-outline" type="button" onClick={handleGoogleLogin}>
          Continue with Google
        </button>

        {errorMsg && <div className="error">{errorMsg}</div>}

        <div className="link-row">
          No account? <Link to="/signup">Sign up</Link>
        </div>
      </div>
    </div>
  );
}
