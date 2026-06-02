import { useState, useEffect, FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { useAuth } from "../lib/auth";
import Button from "../components/Button";
import Card from "../components/Card";
import FormField from "../components/FormField";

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
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-zinc-100 text-zinc-900">
      <Card>
        <h1 className="text-xl font-semibold mb-6">Sign in</h1>

        <form onSubmit={handleEmailLogin}>
          <FormField id="email" label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          <FormField
            id="password"
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />

          <Button type="submit" variant="primary" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </Button>
        </form>

        <div className="text-center text-xs text-zinc-400 my-3">or</div>

        <Button type="button" variant="outline" onClick={handleGoogleLogin}>
          Continue with Google
        </Button>

        {errorMsg && <div className="mt-3 px-3 py-2 bg-red-50 border border-red-300 rounded-md text-sm text-red-700">{errorMsg}</div>}

        <div className="text-center text-sm mt-4 text-zinc-500">
          No account?{" "}
          <Link to="/signup" className="text-indigo-500 font-medium no-underline hover:underline">
            Sign up
          </Link>
        </div>
      </Card>
    </div>
  );
}
